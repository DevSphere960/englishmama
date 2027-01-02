<?php

use App\Models\BankPayment;
use App\Models\Booking;
use App\Models\Coupon;
use App\Models\Enquiry;
use App\Models\Order;
use App\Models\Package;
use App\Models\SignedPdf;
use App\Models\SiteSetting;
use App\Models\User;
use App\Support\Autoresponder;
use App\Support\Availability;
use App\Support\MailSettings;
use App\Support\ShopContent;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

function student(string $email = 'student@example.org'): User
{
    return User::factory()->create(['role' => 'student', 'email' => $email]);
}

function lesson(string $date, string $slot, array $extra = []): array
{
    return [
        'student_name' => 'Anna', 'student_email' => 'anna@example.org', 'booking_date' => $date,
        'time_slot' => $slot, 'lesson_type' => '1to1', 'platform' => 'zoom', ...$extra,
    ];
}

/* ---------- Calendar ---------- */

test('the coach can book any start time and length, and overlapping lessons are refused', function () {
    $coach = coach();
    $day = now()->addDays(5)->toDateString();

    $this->actingAs($coach)->post('/coach/calendar/lessons', lesson($day, '16:15 - 17:15'))->assertSessionHasNoErrors();
    expect(Booking::where('time_slot', '16:15 - 17:15')->count())->toBe(1);

    // starts inside the first lesson
    $this->actingAs($coach)->post('/coach/calendar/lessons', lesson($day, '16:45 - 17:15', ['student_email' => 'b@example.org']))
        ->assertSessionHasErrors('time_slot');
    // back to back is fine
    $this->actingAs($coach)->post('/coach/calendar/lessons', lesson($day, '17:15 - 17:45', ['student_email' => 'c@example.org']))
        ->assertSessionHasNoErrors();
    // nonsense times are refused
    $this->actingAs($coach)->post('/coach/calendar/lessons', lesson($day, '18:00 - 17:00'))->assertSessionHasErrors('time_slot');
    $this->actingAs($coach)->post('/coach/calendar/lessons', lesson($day, '03:00 - 04:00'))->assertSessionHasErrors('time_slot');
});

test('a longer lesson closes the shorter public slots it covers', function () {
    $day = now()->addDays(5);
    Booking::create(lesson($day->toDateString(), '10:00 - 11:00', ['status' => 'confirmed']));

    $open = Availability::openSlots($day);
    expect($open)->not->toContain('10:00 - 10:30')->and($open)->toContain('09:00 - 09:30');
});

test('part of a day off blocks the lesson form and the public page', function () {
    $coach = coach();
    $day = now()->addDays(6)->toDateString();
    $this->actingAs($coach)->post('/coach/calendar/time-off', ['date' => $day, 'time_slot' => '13:00 - 14:30', 'reason' => 'Lunch'])->assertSessionHasNoErrors();

    $this->actingAs($coach)->post('/coach/calendar/lessons', lesson($day, '14:00 - 14:30'))->assertSessionHasErrors('time_slot');
    expect(Availability::openSlots($day))->not->toContain('13:00 - 13:30')->and(Availability::openSlots($day))->toContain('11:30 - 12:00');
});

/* ---------- Coupons ---------- */

test('a coupon limited to one use per student refuses a second payment by the same email', function () {
    $this->actingAs(User::factory()->create(['role' => 'student']));
    Coupon::create(['code' => 'ONCE10', 'type' => 'percent', 'value' => 10, 'once_per_customer' => true, 'is_active' => true]);
    sellPackage(9003, 'Pack', 60);
    $items = [['id' => 9003, 'quantity' => 1]];

    $this->postJson('/api/coupons/check', ['code' => 'once10', 'items' => $items])->assertOk()->assertJson(['discount' => 6]);

    $this->postJson('/api/checkout/stripe', ['items' => $items, 'customer_name' => 'Ann', 'customer_email' => 'Ann@Example.org', 'coupon_code' => 'ONCE10'])->assertOk();
    $this->postJson('/api/checkout/stripe', ['items' => $items, 'customer_name' => 'Ann', 'customer_email' => 'ann@example.org', 'coupon_code' => 'ONCE10'])
        ->assertStatus(422)->assertJson(['message' => 'You have already used this code.']);
    // somebody else can still use it
    $this->postJson('/api/checkout/stripe', ['items' => $items, 'customer_name' => 'Bo', 'customer_email' => 'bo@example.org', 'coupon_code' => 'ONCE10'])->assertOk();
});

test('coupon limits, minimum spend and expiry are enforced', function () {
    $this->actingAs(User::factory()->create(['role' => 'student']));
    sellPackage(9003, 'Pack', 60);
    $items = [['id' => 9003, 'quantity' => 1]];
    Coupon::create(['code' => 'LIMIT1', 'type' => 'fixed', 'value' => 5, 'max_uses' => 1, 'is_active' => true]);
    Coupon::create(['code' => 'BIG', 'type' => 'fixed', 'value' => 5, 'min_total' => 100, 'is_active' => true]);
    Coupon::create(['code' => 'OLD', 'type' => 'percent', 'value' => 5, 'expires_at' => now()->subDay()->toDateString(), 'is_active' => true]);

    $this->postJson('/api/checkout/stripe', ['items' => $items, 'customer_name' => 'A', 'customer_email' => 'a@example.org', 'coupon_code' => 'LIMIT1'])->assertOk();
    expect(Coupon::where('code', 'LIMIT1')->value('used_count'))->toBe(1);
    $this->postJson('/api/coupons/check', ['code' => 'LIMIT1', 'items' => $items])->assertStatus(422);
    $this->postJson('/api/coupons/check', ['code' => 'BIG', 'items' => $items])->assertStatus(422);
    $this->postJson('/api/coupons/check', ['code' => 'OLD', 'items' => $items])->assertStatus(422);
});

test('students only see public offers they can still use', function () {
    Coupon::create(['code' => 'SHOWN', 'type' => 'percent', 'value' => 10, 'is_public' => true, 'is_active' => true, 'offer_text' => '10% off']);
    Coupon::create(['code' => 'SECRET', 'type' => 'percent', 'value' => 50, 'is_active' => true]);
    Coupon::create(['code' => 'USEDONE', 'type' => 'percent', 'value' => 10, 'is_public' => true, 'once_per_customer' => true, 'is_active' => true]);
    Order::create(['order_number' => 'EM-T1', 'customer_name' => 'S', 'customer_email' => 'student@example.org', 'payment_method' => 'stripe', 'items' => [], 'subtotal' => 10, 'total' => 9, 'coupon_code' => 'USEDONE', 'payment_status' => 'completed']);

    $this->actingAs(student())->get('/student')->assertInertia(fn ($p) => $p->where('offers', fn ($o) => collect($o)->pluck('code')->all() === ['SHOWN']));
});

/* ---------- Money pages agree ---------- */

test('overview, revenue and payment history report the same money', function () {
    Order::create(['order_number' => 'EM-A', 'customer_name' => 'P', 'customer_email' => 'p@example.org', 'payment_method' => 'paypal', 'items' => [['name' => 'X', 'price' => 50, 'quantity' => 1]], 'subtotal' => 50, 'total' => 50, 'currency' => 'GBP', 'payment_status' => 'completed']);
    Order::create(['order_number' => 'EM-B', 'customer_name' => 'Q', 'customer_email' => 'q@example.org', 'payment_method' => 'paypal', 'items' => [], 'subtotal' => 99, 'total' => 99, 'currency' => 'GBP', 'payment_status' => 'pending']);
    BankPayment::create(['student_name' => 'R', 'student_email' => 'r@example.org', 'amount' => 100, 'currency' => 'GBP', 'paid_on' => now()->toDateString(), 'uploaded_by' => 'coach', 'status' => 'confirmed']);
    BankPayment::create(['student_name' => 'S', 'student_email' => 's@example.org', 'amount' => 70, 'currency' => 'GBP', 'paid_on' => now()->toDateString(), 'uploaded_by' => 'student', 'status' => 'pending']);
    $coach = coach();

    $this->actingAs($coach)->get('/coach')->assertInertia(fn ($p) => $p->where('earnings.month', 150)->where('earnings.bySource.paypal', 50)->where('earnings.bySource.bank', 100));
    $this->actingAs($coach)->get('/coach/revenue')->assertInertia(fn ($p) => $p->where('totals.revenue', 150)->where('totals.orders', 2));
    $this->actingAs($coach)->get('/coach/payments')->assertInertia(fn ($p) => $p->where('stats.bankPending', 1));
});

/* ---------- Bank invoices ---------- */

test('a student can upload an invoice, only they and the coach can open it', function () {
    Storage::fake('local');
    $a = student('a@example.org');
    $b = student('b@example.org');

    $this->actingAs($a)->post('/student/payments', [
        'amount' => 120, 'currency' => 'GBP', 'paid_on' => now()->toDateString(), 'reference' => 'REF1',
        'invoice' => UploadedFile::fake()->create('invoice.pdf', 100, 'application/pdf'),
    ])->assertSessionHasNoErrors();
    $payment = BankPayment::firstOrFail();
    expect($payment->status)->toBe('pending');

    $this->actingAs($a)->get("/student/payments/{$payment->id}/invoice")->assertOk();
    $this->actingAs($b)->get("/student/payments/{$payment->id}/invoice")->assertNotFound();
    $this->actingAs($b)->get('/coach/payments')->assertForbidden();
    $this->actingAs(coach())->get("/coach/payments/{$payment->id}/invoice")->assertOk();
    $this->actingAs(coach())->put("/coach/payments/{$payment->id}", ['status' => 'confirmed'])->assertSessionHasNoErrors();
    expect($payment->fresh()->status)->toBe('confirmed');
});

/* ---------- Packages ---------- */

test('the coach can add, hide and delete a package', function () {
    $coach = coach();
    $this->actingAs($coach)->post('/admin/packages', [
        'name' => 'Premium Course', 'category' => 'Course', 'level' => 'B1-B2', 'price' => 120, 'currency' => 'GBP', 'unit' => 'per course',
        'description' => 'Twelve weeks', 'features_text' => "Live lessons\nHomework", 'is_active' => true, 'featured' => false,
    ])->assertSessionHasNoErrors();
    $pkg = Package::where('name', 'Premium Course')->firstOrFail();
    expect($pkg->features)->toBe(['Live lessons', 'Homework']);

    $this->get('/shop')->assertInertia(fn ($p) => $p->has('packages', 1));
    $this->actingAs($coach)->put("/admin/packages/{$pkg->id}", [...$pkg->toArray(), 'features_text' => 'A', 'is_active' => false])->assertSessionHasNoErrors();
    $this->get('/shop')->assertInertia(fn ($p) => $p->has('packages', 0));
    $this->actingAs($coach)->delete("/admin/packages/{$pkg->id}")->assertSessionHasNoErrors();
    expect(Package::count())->toBe(0);
});

/* ---------- Email ---------- */

test('automatic emails can be switched off and the SMTP password is never sent to the browser', function () {
    $coach = coach();
    $this->actingAs($coach)->put('/coach/email/smtp', [
        'enabled' => false, 'host' => 'smtp.example.com', 'port' => 587, 'encryption' => 'tls', 'username' => 'u',
        'password' => 'top-secret-pass', 'from_address' => 'hello@example.org', 'from_name' => 'Mama',
    ])->assertSessionHasNoErrors();

    $this->actingAs($coach)->get('/coach/email')->assertInertia(fn ($p) => $p
        ->where('smtp.has_password', true)->missing('smtp.password'));
    expect(json_encode(SiteSetting::where('key', 'mail_smtp')->first()))->not->toContain('top-secret-pass');

    expect(Autoresponder::send('order_paid', 'x@example.org', Autoresponder::sample()))->toBeTrue();
    Autoresponder::saveTemplates(['order_paid' => ['enabled' => false, 'subject' => '', 'body' => '']]);
    expect(Autoresponder::send('order_paid', 'x@example.org', Autoresponder::sample()))->toBeFalse();
});

test('an enquiry is saved even when the mail server is broken', function () {
    config(['mail.default' => 'smtp', 'mail.mailers.smtp.host' => '127.0.0.1', 'mail.mailers.smtp.port' => 1]);
    MailSettings::save(['enabled' => true, 'host' => '127.0.0.1', 'port' => 1, 'encryption' => 'none', 'from_address' => 'a@example.org']);

    $this->postJson('/api/enquiries', ['name' => 'Eve', 'email' => 'eve@example.org', 'message' => 'Hello there'])->assertOk()->assertJson(['success' => true]);
    expect(Enquiry::where('email', 'eve@example.org')->count())->toBe(1);
});

test('the coach-only pages are closed to students and visitors', function () {
    $urls = ['/coach/email', '/coach/payments', '/coach/calendar', '/coach/coupons', '/coach/signature'];

    foreach ($urls as $url) {
        $this->get($url)->assertRedirect('/coach');
    }

    $this->actingAs(student());
    foreach ($urls as $url) {
        $this->get($url)->assertForbidden();
    }
});

/* ---------- Calendar extras: repeat, restore, notifications, attention ---------- */

function sentMails(): array
{
    return app('mail.manager')->mailer('array')->getSymfonyTransport()->messages()->map(fn ($m) => $m->getOriginalMessage()->getSubject())->all();
}

test('a weekly lesson is added for each week and busy weeks are skipped', function () {
    $coach = coach();
    $start = now()->addDays(3);
    // week 2 is taken
    Booking::create(lesson($start->copy()->addWeeks(2)->toDateString(), '09:00 - 10:00', ['status' => 'confirmed']));

    $this->actingAs($coach)->post('/coach/calendar/lessons', lesson($start->toDateString(), '09:00 - 10:00', ['student_email' => 'x@example.org', 'repeat_weeks' => 3]))
        ->assertSessionHasNoErrors()->assertSessionHas('success', fn ($m) => str_contains($m, '3 weekly lessons') && str_contains($m, 'Skipped'));

    expect(Booking::where('student_email', 'x@example.org')->count())->toBe(3);
});

test('moving, cancelling and restoring a lesson tells the student', function () {
    config(['mail.default' => 'array']);
    $coach = coach();
    $day = now()->addDays(4)->toDateString();
    $b = Booking::create(lesson($day, '10:00 - 11:00', ['status' => 'confirmed']));

    $this->actingAs($coach)->put("/coach/calendar/lessons/{$b->id}", lesson(now()->addDays(5)->toDateString(), '12:00 - 13:00'))->assertSessionHasNoErrors();
    $this->actingAs($coach)->put("/admin/bookings/{$b->id}", ['status' => 'cancelled'])->assertSessionHasNoErrors();
    $this->actingAs($coach)->post("/coach/calendar/lessons/{$b->id}/restore")->assertSessionHasNoErrors();

    expect($b->fresh()->status)->toBe('confirmed')
        ->and(collect(sentMails())->map(fn ($s) => explode(' ', $s)[1] ?? '')->join('|'))->toContain('lesson');
    expect(count(sentMails()))->toBe(3);
});

test('a cancelled lesson cannot be restored onto a time that has been taken', function () {
    $coach = coach();
    $day = now()->addDays(4)->toDateString();
    $a = Booking::create(lesson($day, '10:00 - 11:00', ['status' => 'cancelled']));
    Booking::create(lesson($day, '10:30 - 11:30', ['status' => 'confirmed', 'student_email' => 'other@example.org']));

    $this->actingAs($coach)->post("/coach/calendar/lessons/{$a->id}/restore")->assertSessionHasErrors('restore');
    expect($a->fresh()->status)->toBe('cancelled');
});

test('the calendar lists what needs attention and the enquiry knows its lesson', function () {
    $coach = coach();
    $enquiry = Enquiry::create(['name' => 'Eva', 'email' => 'eva@example.org', 'message' => 'Hi', 'topic' => 'lessons', 'channel' => 'email']);
    Booking::create(lesson(now()->addDays(2)->toDateString(), '15:00 - 16:00', ['status' => 'pending', 'student_email' => 'p@example.org']));
    Booking::create(lesson(now()->addDays(3)->toDateString(), '15:00 - 16:00', ['status' => 'confirmed', 'enquiry_id' => $enquiry->id, 'student_email' => 'eva@example.org']));

    $this->actingAs($coach)->get('/coach/calendar')->assertInertia(fn ($p) => $p
        ->where('attention.waitingTotal', 1)->where('attention.enquiries', 1)->has('attention.waiting', 1));
    $this->actingAs($coach)->get('/coach/enquiries')->assertInertia(fn ($p) => $p
        ->where('enquiries.0.lesson.time_slot', '15:00 - 16:00'));

    $waiting = Booking::where('status', 'pending')->first();
    $this->actingAs($coach)->put("/admin/bookings/{$waiting->id}", ['status' => 'confirmed'])->assertSessionHasNoErrors();
    expect($waiting->fresh()->status)->toBe('confirmed');
});

test('the revenue page shows which lesson packages sold and who bought them', function () {
    $coach = User::factory()->create(['role' => 'admin']);
    $pkg = Package::create(['slug' => 'rev-pack', 'name' => 'Revenue Pack', 'category' => '1-to-1', 'price' => 50, 'description' => 'x', 'is_active' => true]);
    Order::create([
        'order_number' => 'EM-REV-1', 'customer_name' => 'Anna Buyer', 'customer_email' => 'anna@example.pl',
        'items' => [['id' => $pkg->id, 'name' => 'Revenue Pack', 'price' => 50, 'quantity' => 2], ['id' => 'mat-9', 'name' => 'A PDF', 'price' => 4, 'quantity' => 1]],
        'subtotal' => 104, 'discount' => 0, 'total' => 104, 'currency' => 'GBP', 'payment_method' => 'paypal', 'payment_status' => 'completed',
    ]);

    $this->actingAs($coach)->get('/coach/revenue?range=12m')->assertOk()->assertInertia(fn ($p) => $p
        ->where('split.packages', 100)
        ->where('split.pdfs', 4)
        ->where('packageSales.0.units', 2)
        ->where('packageSales.0.buyers', 1)
        ->where('recentPackageBuys.0.customer_name', 'Anna Buyer')
        ->where('orders.0.kind', 'mixed'));
});

test('the coach can edit the shop page text and the shop uses it', function () {
    $coach = User::factory()->create(['role' => 'admin']);

    // before any edit the starter text is shown
    $this->get('/shop')->assertInertia(fn ($p) => $p->where('content.hero.highlight.en', 'speak with confidence'));

    $content = ShopContent::get();
    $content['hero']['highlight'] = ['en' => 'learn fearlessly', 'pl' => ''];
    $content['faq'] = [['q' => ['en' => 'Is it free?', 'pl' => ''], 'a' => ['en' => 'Yes, the first chat.', 'pl' => '']]];
    $this->actingAs($coach)->post('/admin/shop-page', $content)->assertSessionHasNoErrors();

    $this->get('/shop')->assertInertia(fn ($p) => $p
        ->where('content.hero.highlight.en', 'learn fearlessly')
        ->where('content.hero.highlight.pl', 'mówić pewnie') // empty Polish falls back to the starter text
        ->has('content.faq', 1));

    // students cannot edit it
    $this->actingAs(User::factory()->create(['role' => 'student']))->post('/admin/shop-page', $content)->assertForbidden();

    $this->actingAs($coach)->post('/admin/shop-page/reset')->assertSessionHasNoErrors();
    $this->get('/shop')->assertInertia(fn ($p) => $p->where('content.hero.highlight.en', 'speak with confidence'));
});

test('a signed PDF is listed only when its copy was really saved', function () {
    Storage::fake('local');
    $this->actingAs(User::factory()->create(['role' => 'admin']));
    $send = fn () => $this->post('/coach/sign-pdf', ['pdf' => UploadedFile::fake()->createWithContent('a.pdf', "%PDF-1.4\n%%EOF"), 'original_name' => 'a.pdf', 'pages' => 1], ['Accept' => 'application/json']);

    $id = $send()->assertOk()->json('id');
    $this->get("/coach/sign-pdf/{$id}/download")->assertOk();

    // The folder cannot be written to, as happens on a server with wrong permissions
    Storage::disk('local')->deleteDirectory('signed-pdfs');
    file_put_contents(Storage::disk('local')->path('signed-pdfs'), '');
    $send()->assertStatus(500);
    expect(SignedPdf::count())->toBe(1);
});
