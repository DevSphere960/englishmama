<?php

use App\Models\BankPayment;
use App\Models\Booking;
use App\Models\Coupon;
use App\Models\Enquiry;
use App\Models\Enrollment;
use App\Models\Message;
use App\Models\MessageRecipient;
use App\Models\Order;
use App\Models\Package;
use App\Models\User;
use App\Support\Availability;
use App\Support\Enrollments;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Mail;

function pkg(string $name = 'Conversation Plus'): Package
{
    return Package::create(['slug' => str($name)->slug(), 'name' => $name, 'description' => 'Test', 'price' => 20, 'currency' => 'GBP', 'is_active' => true]);
}

function stu(string $email = 'anna@example.com'): User
{
    return User::factory()->create(['role' => 'student', 'email' => $email, 'name' => 'Anna']);
}

function coachUser(): User
{
    return User::factory()->create(['role' => 'admin', 'email' => 'c@example.com']);
}

test('a paid package order enrolls the student and shows in My Programs', function () {
    $p = pkg();
    $u = stu();
    $order = Order::create(['order_number' => 'EM-E1', 'user_id' => $u->id, 'customer_name' => 'Anna', 'customer_email' => $u->email, 'payment_method' => 'paypal', 'items' => [['id' => $p->id, 'name' => $p->name, 'price' => 20]], 'subtotal' => 20, 'total' => 20, 'currency' => 'GBP', 'payment_status' => 'completed']);

    Enrollments::fromOrder($order);
    Enrollments::fromOrder($order); // never twice

    expect(Enrollment::count())->toBe(1);
    $this->actingAs($u)->get('/student/programs')->assertInertia(fn ($page) => $page
        ->component('student/Programs')->has('enrollments', 1)->where('enrollments.0.package.name', 'Conversation Plus'));
});

test('PDF lines and unpaid orders do not enroll anyone', function () {
    $p = pkg();
    $u = stu();
    $pdf = Order::create(['order_number' => 'EM-E2', 'customer_name' => 'A', 'customer_email' => $u->email, 'payment_method' => 'paypal', 'items' => [['id' => 'mat-3', 'name' => 'PDF']], 'subtotal' => 5, 'total' => 5, 'payment_status' => 'completed']);
    $open = Order::create(['order_number' => 'EM-E3', 'customer_name' => 'A', 'customer_email' => $u->email, 'payment_method' => 'paypal', 'items' => [['id' => $p->id, 'name' => $p->name]], 'subtotal' => 5, 'total' => 5, 'payment_status' => 'pending']);
    Enrollments::fromOrder($pdf);
    Enrollments::fromOrder($open);
    expect(Enrollment::count())->toBe(0);
});

test('confirming a bank transfer for a program enrolls the student', function () {
    $p = pkg();
    $u = stu();
    $pay = BankPayment::create(['user_id' => $u->id, 'student_name' => 'Anna', 'student_email' => $u->email, 'package_id' => $p->id, 'amount' => 20, 'currency' => 'GBP', 'paid_on' => now()->toDateString(), 'uploaded_by' => 'student', 'status' => 'pending']);

    $this->actingAs(coachUser())->put("/coach/payments/{$pay->id}", ['status' => 'confirmed'])->assertRedirect();

    expect(Enrollment::where('student_email', $u->email)->where('package_id', $p->id)->where('source', 'bank')->exists())->toBeTrue();
});

test('a student sends an invoice for a program', function () {
    $p = pkg();
    $u = stu();
    $this->actingAs($u)->post('/student/payments', [
        'package_id' => $p->id, 'amount' => 20, 'currency' => 'GBP', 'paid_on' => now()->toDateString(),
        'invoice' => UploadedFile::fake()->create('inv.pdf', 50, 'application/pdf'),
    ])->assertRedirect();
    expect(BankPayment::first()->package_id)->toBe($p->id);
    $this->actingAs($u)->get('/student/payments')->assertInertia(fn ($page) => $page->component('student/Payments')->has('bank', 1)->where('bank.0.package.name', 'Conversation Plus'));
});

test('the coach can enroll a student by hand and update progress', function () {
    $p = pkg();
    $u = stu();
    $c = coachUser();
    $this->actingAs($c)->post('/admin/enrollments', ['student_email' => $u->email, 'package_id' => $p->id, 'lessons_total' => 10])->assertSessionHas('success');
    $e = Enrollment::first();
    expect($e->source)->toBe('coach')->and($e->user_id)->toBe($u->id);

    // twice is refused
    $this->actingAs($c)->post('/admin/enrollments', ['student_email' => $u->email, 'package_id' => $p->id])->assertSessionHas('error');

    $this->actingAs($c)->put("/admin/enrollments/{$e->id}", ['status' => 'active', 'lessons_total' => 10, 'lessons_done' => 4, 'coach_note' => 'Great work'])->assertRedirect();
    $this->actingAs($u)->get('/student/programs')->assertInertia(fn ($page) => $page->where('enrollments.0.lessons_done', 4)->where('enrollments.0.coach_note', 'Great work'));

    $this->actingAs($u)->post('/admin/enrollments', ['student_email' => $u->email, 'package_id' => $p->id])->assertForbidden();
});

test('the student calendar shows own lessons and group classes of their programs only', function () {
    $p = pkg('Group Program');
    $other = pkg('Other Program');
    $u = stu();
    Enrollment::create(['user_id' => $u->id, 'student_name' => 'Anna', 'student_email' => $u->email, 'package_id' => $p->id, 'status' => 'active', 'source' => 'coach']);
    $date = now()->startOfMonth()->addDays(10)->toDateString();

    $mk = fn (array $o) => Booking::create(array_merge(['student_name' => 'X', 'booking_date' => $date, 'time_slot' => '10:00 - 11:00', 'timezone' => 'UK', 'lesson_type' => '1to1', 'platform' => 'zoom', 'english_level' => 'B1', 'status' => 'confirmed', 'notes' => 'PRIVATE NOTE'], $o));
    $mk(['student_name' => 'Anna', 'student_email' => $u->email]);                                         // mine
    $mk(['student_name' => 'Tuesday Group', 'lesson_type' => 'group', 'package_id' => $p->id, 'time_slot' => '12:00 - 13:00']);   // my program
    $mk(['student_name' => 'Other Group', 'lesson_type' => 'group', 'package_id' => $other->id, 'time_slot' => '14:00 - 15:00']); // not mine
    $mk(['student_name' => 'Bob', 'student_email' => 'bob@example.com', 'time_slot' => '16:00 - 17:00']);  // someone else
    $mk(['student_name' => 'Anna', 'student_email' => $u->email, 'status' => 'cancelled', 'time_slot' => '18:00 - 19:00']);

    $res = $this->actingAs($u)->get('/student/calendar')->assertInertia(fn ($page) => $page
        ->component('student/Calendar')->has('events', 2));

    expect(json_encode($res->viewData('page')))->not->toContain('PRIVATE NOTE')->not->toContain('Bob')->not->toContain('Other Group');

    // The overview follows the same rule
    $this->travelTo(now()->startOfMonth());
    $home = $this->actingAs($u)->get('/student')->assertInertia(fn ($page) => $page->has('upcoming', 2)->has('enrollments', 1));
    expect(json_encode($home->viewData('page')))->not->toContain('PRIVATE NOTE')->not->toContain('Bob')->not->toContain('Other Group');
});

test('the coach can attach a group class to a program', function () {
    $p = pkg();
    $this->actingAs(coachUser())->post('/coach/calendar/lessons', [
        'student_name' => 'Monday Group', 'lesson_type' => 'group', 'package_id' => $p->id, 'booking_date' => now()->addDays(3)->toDateString(),
        'time_slot' => '10:00 - 11:00', 'platform' => 'zoom',
    ])->assertRedirect();
    expect(Booking::first()->package_id)->toBe($p->id);
});

test('coaches are sent away from the student pages', function () {
    $coach = coachUser();
    foreach (['/student/programs', '/student/calendar', '/student/payments'] as $url) {
        $this->actingAs($coach)->get($url)->assertRedirect('/coach');
    }
    $this->get('/student/programs')->assertRedirect();
});

test('the student reads messages, books a lesson and asks to join a program inside the student space', function () {
    Mail::fake();
    $u = stu('mia@example.com');
    $m = Message::create(['subject' => 'Hello', 'body' => 'Welcome!', 'audience' => 'all']);
    $r = MessageRecipient::create(['message_id' => $m->id, 'email' => $u->email, 'name' => 'Mia']);

    $this->actingAs($u)->get('/student/messages')->assertInertia(fn ($p) => $p->component('student/Messages')->has('messages', 1)->where('studentUnread', 1));
    $this->actingAs($u)->post("/student/messages/{$r->id}/read")->assertRedirect();
    $this->actingAs($u)->get('/student/messages')->assertInertia(fn ($p) => $p->where('studentUnread', 0));

    // booking uses the signed-in student's own name and email
    $date = now()->addDays(3)->toDateString();
    $slot = Availability::openSlots($date)[0] ?? null;
    expect($slot)->not->toBeNull();
    $this->actingAs($u)->post('/student/book', ['booking_date' => $date, 'time_slot' => $slot, 'lesson_type' => '1to1', 'platform' => 'zoom'])
        ->assertRedirect()->assertSessionHas('success');
    expect(Booking::where('student_email', 'mia@example.com')->where('student_name', 'Anna')->count())->toBe(1);
    $this->actingAs($u)->post('/student/book', ['booking_date' => $date, 'time_slot' => $slot, 'lesson_type' => '1to1', 'platform' => 'zoom'])
        ->assertSessionHasErrors('time_slot'); // already taken now

    $p = pkg('Join Me');
    $this->actingAs($u)->post("/student/packages/{$p->id}/request")->assertSessionHas('success');
    $this->actingAs($u)->post("/student/packages/{$p->id}/request"); // twice makes one enquiry
    expect(Enquiry::where('topic', 'Program request: Join Me')->count())->toBe(1);
    $this->actingAs($u)->get('/student/packages')->assertInertia(fn ($pg) => $pg->component('student/Packages')->where('packages.0.name', 'Join Me'));
    $this->actingAs($u)->get('/student/book')->assertOk();
});

test('the student dashboard shows the invoice status the coach sets', function () {
    $p = pkg();
    $u = stu();
    $c = coachUser();
    $pay = BankPayment::create(['user_id' => $u->id, 'student_name' => 'Anna', 'student_email' => $u->email, 'package_id' => $p->id, 'amount' => 20, 'currency' => 'GBP', 'paid_on' => now()->toDateString(), 'uploaded_by' => 'student', 'status' => 'pending']);
    $enrolled = fn () => Enrollment::where('bank_payment_id', $pay->id)->value('status');

    foreach ([['confirmed', 'active'], ['rejected', 'paused'], ['confirmed', 'active']] as [$status, $program]) {
        $this->actingAs($c)->put("/coach/payments/{$pay->id}", ['status' => $status])->assertSessionHas('success');
        expect($enrolled())->toBe($program);
        $this->actingAs($u)->get('/student')->assertInertia(fn ($page) => $page->has('payments', 1)
            ->where('payments.0.status', $status === 'confirmed' ? 'received' : 'missing')->where('payments.0.title', 'Conversation Plus'));
    }

    // Only the coach can change it
    $this->actingAs($u)->put("/coach/payments/{$pay->id}", ['status' => 'confirmed'])->assertForbidden();
});

test('the coach confirms a PayPal payment and the student sees it', function () {
    Mail::fake();
    $p = pkg();
    $u = stu();
    $c = coachUser();
    $coupon = Coupon::create(['code' => 'HELLO', 'type' => 'percent', 'value' => 10, 'is_active' => true]);
    $order = Order::create(['order_number' => 'EM-PP1', 'user_id' => $u->id, 'customer_name' => 'Anna', 'customer_email' => $u->email, 'payment_method' => 'paypal', 'items' => [['id' => $p->id, 'name' => $p->name, 'price' => 20]], 'subtotal' => 20, 'total' => 18, 'coupon_code' => 'HELLO', 'currency' => 'GBP', 'payment_status' => 'pending']);
    $url = "/coach/payments/orders/{$order->id}";

    foreach ([['completed', 'received', 'active', 1], ['refunded', 'refunded', 'paused', 0], ['completed', 'received', 'active', 1], ['completed', 'received', 'active', 1], ['failed', 'missing', 'paused', 0]] as [$status, $seen, $program, $uses]) {
        $this->actingAs($c)->put($url, ['status' => $status])->assertSessionHas('success');
        $this->actingAs($u)->get('/student')->assertInertia(fn ($page) => $page->where('payments.0.status', $seen)->where('payments.0.kind', 'paypal'));
        expect(Enrollment::where('order_id', $order->id)->pluck('status')->all())->toBe([$program])
            ->and((int) $coupon->refresh()->used_count)->toBe($uses);
    }

    $this->actingAs($c)->put($url, ['status' => 'nonsense'])->assertSessionHasErrors('status');
    $this->actingAs($u)->put($url, ['status' => 'completed'])->assertForbidden();
    $card = Order::create(['order_number' => 'EM-CC1', 'customer_name' => 'A', 'customer_email' => $u->email, 'payment_method' => 'stripe', 'items' => [], 'subtotal' => 1, 'total' => 1, 'payment_status' => 'pending']);
    $this->actingAs($c)->put("/coach/payments/orders/{$card->id}", ['status' => 'completed'])->assertNotFound();
});
