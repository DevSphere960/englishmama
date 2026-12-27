<?php

use App\Mail\CoachMessage;
use App\Models\BlockedSlot;
use App\Models\Booking;
use App\Models\Coupon;
use App\Models\Enquiry;
use App\Models\MessageRecipient;
use App\Models\Order;
use App\Models\SiteSetting;
use App\Models\StudentNote;
use App\Models\User;
use App\Support\Availability;
use Database\Seeders\DashboardDemoSeeder;
use Database\Seeders\EnglishMamaSeeder;
use Illuminate\Support\Facades\Mail;

function coach(): User
{
    return User::factory()->create(['role' => 'admin']);
}

function bookingFor(string $email, array $attrs = []): Booking
{
    return Booking::create([
        'student_name' => 'Alicja Majewska',
        'student_email' => $email,
        'booking_date' => now()->addDays(2)->toDateString(),
        'time_slot' => '10:00 - 10:30',
        'lesson_type' => '1to1',
        'platform' => 'zoom',
        'status' => 'confirmed',
        ...$attrs,
    ]);
}

test('every coach page renders its own component', function (string $url, string $component) {
    $this->actingAs(coach())->get($url)->assertOk()->assertInertia(fn ($p) => $p->component($component));
})->with([
    ['/coach', 'admin/Overview'],
    ['/coach/calendar', 'admin/Calendar'],
    ['/coach/calendar?view=month', 'admin/Calendar'],
    ['/coach/enquiries', 'admin/Enquiries'],
    ['/coach/bookings', 'admin/Bookings'],
    ['/coach/students', 'admin/Students'],
    ['/coach/revenue', 'admin/Revenue'],
    ['/coach/revenue?range=12m', 'admin/Revenue'],
    ['/coach/coupons', 'admin/Coupons'],
    ['/coach/messages', 'admin/Messages'],
    ['/coach/stories', 'admin/Stories'],
    ['/coach/worksheets', 'admin/Worksheets'],
    ['/coach/packages', 'admin/Packages'],
    ['/coach/reviews', 'admin/Reviews'],
    ['/coach/seo', 'admin/Seo'],
    ['/coach/settings', 'admin/Settings'],
]);

test('students get the student dashboard and cannot open coach pages', function () {
    $student = User::factory()->create(['role' => 'student']);

    $this->actingAs($student)->get('/student')->assertInertia(fn ($p) => $p->component('StudentDashboard')->has('messages'));

    // /coach itself is the coach door: students are simply sent to their own space.
    $this->actingAs($student)->get('/coach')->assertRedirect('/student');

    foreach (['/coach/calendar', '/coach/students', '/coach/revenue', '/coach/coupons', '/coach/messages', '/coach/enquiries'] as $url) {
        $this->actingAs($student)->get($url)->assertForbidden();
    }
});

test('weekly availability and time off control the public booking slots', function () {
    $day = now()->next('Monday')->toDateString();

    $this->actingAs(coach())->put('/coach/calendar/availability', [
        'weekly' => [1 => ['09:00 - 09:30', '10:00 - 10:30'], 2 => [], 3 => [], 4 => [], 5 => [], 6 => [], 7 => []],
    ])->assertRedirect();

    $this->getJson("/api/booking/available-slots?date={$day}")->assertJson(['slots' => ['09:00 - 09:30', '10:00 - 10:30']]);

    $this->actingAs(coach())->post('/coach/calendar/time-off', ['date' => $day, 'time_slot' => '09:00 - 09:30']);
    $this->getJson("/api/booking/available-slots?date={$day}")->assertJson(['slots' => ['10:00 - 10:30']]);

    // A booked or blocked slot is rejected
    $this->postJson('/api/booking', [
        'student_name' => 'Ola', 'student_email' => 'ola@example.pl', 'booking_date' => $day,
        'time_slot' => '09:00 - 09:30', 'lesson_type' => 'free_consultation', 'platform' => 'zoom',
    ])->assertStatus(422);

    // Whole day off removes everything
    $this->actingAs(coach())->post('/coach/calendar/time-off', ['date' => $day, 'reason' => 'Holiday']);
    $this->getJson("/api/booking/available-slots?date={$day}")->assertJson(['slots' => []]);
    expect(BlockedSlot::count())->toBe(2);
});

test('a time-off range blocks each day once', function () {
    $from = now()->addDays(3)->toDateString();
    $until = now()->addDays(5)->toDateString();

    $this->actingAs(coach())->post('/coach/calendar/time-off', ['date' => $from, 'until' => $until]);
    $this->actingAs(coach())->post('/coach/calendar/time-off', ['date' => $from, 'until' => $until]);

    expect(BlockedSlot::count())->toBe(3);
});

test('coach can add a lesson from the calendar', function () {
    $this->actingAs(coach())->post('/coach/calendar/lessons', [
        'student_name' => 'Kasia', 'student_email' => 'kasia@example.pl', 'booking_date' => now()->addDay()->toDateString(),
        'time_slot' => '13:00 - 13:30', 'lesson_type' => '1to1', 'platform' => 'google_meet',
    ])->assertRedirect()->assertSessionHas('success');

    expect(Booking::where('student_email', 'kasia@example.pl')->first()->status)->toBe('confirmed');
});

test('students list merges bookings and orders by email and the profile saves CRM data', function () {
    bookingFor('Alicja@Example.pl', ['status' => 'completed', 'booking_date' => now()->subDays(3)->toDateString()]);
    bookingFor('alicja@example.pl');
    Order::create([
        'order_number' => 'EM-TEST1', 'customer_name' => 'Alicja M', 'customer_email' => 'alicja@example.pl',
        'payment_method' => 'stripe', 'items' => [['name' => 'Pack', 'price' => 160]], 'subtotal' => 160, 'total' => 160, 'payment_status' => 'completed',
    ]);
    $coach = coach();

    $this->actingAs($coach)->get('/coach/students')->assertInertia(fn ($p) => $p
        ->has('students', 1)
        ->where('students.0.email', 'alicja@example.pl')
        ->where('students.0.lessons_completed', 1)
        ->where('students.0.total_spent', 160)
        ->where('students.0.stage', 'active'));

    $this->actingAs($coach)->put('/coach/students/'.urlencode('alicja@example.pl'), [
        'stage' => 'paused', 'level' => 'B2', 'goal' => 'Interview', 'tags' => ['IT'],
    ])->assertSessionHas('success');
    $this->actingAs($coach)->post('/coach/students/'.urlencode('alicja@example.pl').'/notes', ['body' => 'Practise past tenses']);

    $this->actingAs($coach)->get('/coach/students/'.urlencode('alicja@example.pl'))->assertInertia(fn ($p) => $p
        ->component('admin/StudentShow')
        ->where('student.stage', 'paused')
        ->where('student.tags', ['IT'])
        ->has('student.bookings', 2)
        ->has('notes', 1));

    expect(StudentNote::first()->author_id)->toBe($coach->id);
    $this->actingAs($coach)->get('/coach/students/nobody%40example.com')->assertNotFound();
});

test('revenue page buckets paid orders and exports CSV', function () {
    Order::create([
        'order_number' => 'EM-R1', 'customer_name' => 'A', 'customer_email' => 'a@example.pl', 'payment_method' => 'paypal',
        'items' => [['name' => '1-to-1', 'price' => 45, 'quantity' => 2]], 'subtotal' => 90, 'total' => 90, 'payment_status' => 'completed',
    ]);
    Order::create([
        'order_number' => 'EM-R2', 'customer_name' => 'B', 'customer_email' => 'b@example.pl', 'payment_method' => 'stripe',
        'items' => [['name' => 'PDF', 'price' => 5]], 'subtotal' => 5, 'total' => 5, 'payment_status' => 'pending',
    ]);

    $this->actingAs(coach())->get('/coach/revenue?range=30d')->assertInertia(fn ($p) => $p
        ->where('totals.revenue', 90)
        ->where('totals.orders', 1)
        ->where('topItems.0.name', '1-to-1')
        ->where('topItems.0.units', 2)
        ->has('series', 30));

    $csv = $this->actingAs(coach())->get('/coach/revenue/export?range=30d');
    $csv->assertOk()->assertHeader('content-type', 'text/csv; charset=utf-8');
    expect($csv->streamedContent())->toContain('EM-R1')->toContain('EM-R2');
});

test('coupons are created by the coach and applied at checkout', function () {
    $this->actingAs(coach())->post('/coach/coupons', ['code' => 'welcome10', 'type' => 'percent', 'value' => 10, 'is_active' => true])
        ->assertSessionHas('success');
    expect(Coupon::first()->code)->toBe('WELCOME10');

    sellPackage(9001, 'Group Speaking Club', 18);
    $items = [['id' => 9001, 'quantity' => 2]];

    $this->postJson('/api/coupons/check', ['code' => 'WELCOME10', 'items' => $items])
        ->assertOk()->assertJson(['valid' => true, 'discount' => 3.6, 'total' => 32.4]);
    $this->postJson('/api/coupons/check', ['code' => 'NOPE', 'items' => $items])->assertStatus(422);

    $this->postJson('/api/checkout/stripe', ['items' => $items, 'customer_name' => 'Ewa', 'customer_email' => 'ewa@example.pl', 'coupon_code' => 'welcome10'])
        ->assertOk();

    $order = Order::first();
    expect((float) $order->total)->toBe(32.4)
        ->and((float) $order->discount)->toBe(3.6)
        ->and($order->coupon_code)->toBe('WELCOME10')
        ->and(Coupon::first()->used_count)->toBe(1);
});

test('expired, used-up and minimum-basket coupons are refused', function () {
    $this->actingAs(User::factory()->create(['role' => 'student']));
    Coupon::create(['code' => 'OLD', 'type' => 'fixed', 'value' => 5, 'expires_at' => now()->subDay()->toDateString()]);
    Coupon::create(['code' => 'ONCE', 'type' => 'fixed', 'value' => 5, 'max_uses' => 1, 'used_count' => 1]);
    Coupon::create(['code' => 'BIG', 'type' => 'fixed', 'value' => 50, 'min_total' => 100]);
    sellPackage(9002, 'Pack', 20);
    $items = [['id' => 9002]];

    foreach (['OLD', 'ONCE', 'BIG'] as $code) {
        $this->postJson('/api/coupons/check', ['code' => $code, 'items' => $items])->assertStatus(422);
    }

    // Checkout with a bad code is refused rather than silently charging full price
    $this->postJson('/api/checkout/stripe', ['items' => $items, 'customer_name' => 'A', 'customer_email' => 'a@example.pl', 'coupon_code' => 'OLD'])
        ->assertStatus(422);
});

test('messages reach students by email and in their dashboard', function () {
    Mail::fake();
    bookingFor('alicja@example.pl');
    bookingFor('tomasz@example.pl', ['student_name' => 'Tomasz', 'time_slot' => '11:30 - 12:00']);
    $student = User::factory()->create(['role' => 'student', 'email' => 'alicja@example.pl']);

    $this->actingAs(coach())->post('/coach/messages', [
        'audience' => 'all', 'subject' => 'Holiday break', 'body' => 'No lessons next week.', 'send_email' => true,
    ])->assertSessionHas('success');

    Mail::assertSent(CoachMessage::class, 2);

    $this->actingAs($student)->get('/student')->assertInertia(fn ($p) => $p
        ->has('messages', 1)
        ->where('messages.0.subject', 'Holiday break')
        ->where('messages.0.read', false));

    $mine = MessageRecipient::where('email', 'alicja@example.pl')->first();
    $theirs = MessageRecipient::where('email', 'tomasz@example.pl')->first();

    $this->actingAs($student)->post("/student/messages/{$mine->id}/read")->assertRedirect();
    $this->actingAs($student)->post("/student/messages/{$theirs->id}/read")->assertForbidden();
    expect($mine->fresh()->read_at)->not->toBeNull();
});

test('contact enquiries are saved and managed by the coach', function () {
    $this->postJson('/api/enquiries', ['name' => 'Natalia', 'email' => 'natalia@example.pl', 'topic' => 'lessons', 'message' => 'Evening slots?', 'channel' => 'whatsapp'])
        ->assertOk();

    $enquiry = Enquiry::first();
    expect($enquiry->status)->toBe('new');

    $this->actingAs(coach())->get('/coach/enquiries')->assertInertia(fn ($p) => $p->has('enquiries', 1)->where('counts.new', 1));
    $this->actingAs(coach())->put("/coach/enquiries/{$enquiry->id}", ['status' => 'replied']);
    expect($enquiry->fresh()->status)->toBe('replied');
});

test('settings only accept the known keys', function () {
    $this->actingAs(coach())->post('/admin/settings', ['settings' => ['meta_pixel_id' => '123', 'weekly_slots' => 'hack']]);

    expect(SiteSetting::get('meta_pixel_id'))->toBe('123')
        ->and(SiteSetting::get('weekly_slots'))->toBeNull()
        ->and(Availability::weekly()[1])->toBe(Availability::SLOTS);
});

test('the demo seeder fills the dashboard', function () {
    $this->seed(EnglishMamaSeeder::class);
    $this->seed(DashboardDemoSeeder::class);

    expect(Booking::count())->toBeGreaterThan(40)->and(Order::count())->toBeGreaterThan(40);
    $this->actingAs(User::where('role', 'admin')->first())->get('/coach/revenue?range=12m')->assertOk();
});

test('coach and student dashboards live at different URLs', function () {
    $coach = coach();
    $student = User::factory()->create(['role' => 'student']);

    // /dashboard sends each person to their own dashboard
    $this->actingAs($coach)->get('/dashboard')->assertRedirect('/coach');
    $this->actingAs($student)->get('/dashboard')->assertRedirect('/student');

    // A coach opening the student URL goes back to the studio
    $this->actingAs($coach)->get('/student')->assertRedirect('/coach');

    // Dashboard pages paint the full page background (no white strip on scroll)
    $this->actingAs($student)->get('/student')->assertSee('is-dash', false);
    $this->actingAs($coach)->get('/coach')->assertSee('is-dash', false);
    $this->get('/')->assertDontSee('is-dash', false);
});
