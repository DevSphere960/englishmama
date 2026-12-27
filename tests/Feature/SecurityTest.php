<?php

use App\Http\Middleware\EnsureUserIsAdmin;
use App\Models\BankPayment;
use App\Models\Booking;
use App\Models\Comment;
use App\Models\Homework;
use App\Models\HomeworkStudent;
use App\Models\LearningMaterial;
use App\Models\Order;
use App\Models\User;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Route;

/** Every page a visitor may open without signing in. A new route must be protected or added here on purpose. */
const PUBLIC_ROUTES = [
    '/', 'home-2', 'home-3', 'about', 'services', 'booking', 'shop', 'shop/download/{slug}', 'contact',
    'category/{slug}', 'category/{slug}/videos', 'package/{slug}', 'material/{slug}', 'materials/{slug}', 'pdf/{slug}', 'worksheet/{slug}',
    'api/demo-lessons/{demoLesson}/view', 'api/booking', 'api/booking/available-slots', 'api/comments', 'api/comments/{comment}/like',
    'api/enquiries', 'api/coupons/check', 'checkout/account', 'coach', 'coach/login', 'auth/google', 'auth/google/callback',
    // these three answer "please log in" themselves, so the cart can react
    'api/checkout/paypal/create', 'api/checkout/paypal/capture', 'api/checkout/stripe',
    'up', '.well-known/passkey-endpoints',
];

test('every route is public on purpose, for guests only, or needs a login', function () {
    $open = collect(Route::getRoutes()->getRoutes())
        ->reject(fn ($r) => str_starts_with($r->uri(), '_')) // developer tools, not present on the live server
        ->reject(fn ($r) => collect($r->gatherMiddleware())->contains(fn ($m) => is_string($m) && preg_match('/^(auth|guest)(:|$)/', $m)))
        ->map(fn ($r) => $r->uri())->reject(fn ($uri) => in_array($uri, PUBLIC_ROUTES, true))->values()->all();

    expect($open)->toBe([]);
});

test('every coach route needs a coach', function () {
    $weak = collect(Route::getRoutes()->getRoutes())
        ->filter(fn ($r) => preg_match('#^(admin|coach)/#', $r->uri()) && $r->uri() !== 'coach/login')
        ->reject(fn ($r) => in_array(EnsureUserIsAdmin::class, $r->gatherMiddleware(), true) && in_array('auth', $r->gatherMiddleware(), true))
        ->map(fn ($r) => $r->uri())->values()->all();

    expect($weak)->toBe([]);
});

test('visitors and students are turned away from every coach page', function () {
    $pages = collect(Route::getRoutes()->getRoutes())
        ->filter(fn ($r) => in_array('GET', $r->methods(), true) && preg_match('#^(admin|coach)/#', $r->uri()) && ! str_contains($r->uri(), '{'))
        ->map(fn ($r) => '/'.$r->uri());
    expect($pages->count())->toBeGreaterThan(15);

    $pages->each(fn ($url) => $this->get($url)->assertRedirect('/coach'));
    $this->actingAs(User::factory()->create(['role' => 'student']));
    $pages->each(fn ($url) => expect($this->get($url)->status())->toBeIn([302, 403]));
});

test('nobody can become a coach through sign-up or their profile', function () {
    $this->post('/register', ['name' => 'Eve', 'email' => 'eve@example.com', 'password' => 'Str0ng!pass-word', 'password_confirmation' => 'Str0ng!pass-word', 'role' => 'admin']);
    $eve = User::where('email', 'eve@example.com')->firstOrFail();
    expect($eve->isAdmin())->toBeFalse();

    $this->actingAs($eve)->patch('/settings/profile', ['name' => 'Eve', 'email' => 'eve@example.com', 'role' => 'admin']);
    expect($eve->fresh()->isAdmin())->toBeFalse();
});

test('the price always comes from the shop, never from the browser', function () {
    sellPackage(9001, 'Executive VIP', 300);
    $this->actingAs(User::factory()->create(['role' => 'student']));
    $buy = fn (array $item) => $this->postJson('/api/checkout/paypal/create', ['customer_name' => 'E', 'customer_email' => 'e@example.com', 'items' => [$item]]);

    $buy(['id' => 9001, 'name' => 'x', 'price' => 0.01])->assertOk()->assertJson(['amount' => 300]);
    $buy(['id' => 9001, 'price' => 300, 'quantity' => -5])->assertStatus(422);
    $buy(['id' => 9001, 'price' => 300, 'quantity' => 0.001])->assertStatus(422);
    $buy(['id' => 424242, 'price' => 1])->assertStatus(422);
    $buy(['name' => 'No product', 'price' => 1])->assertStatus(422);
});

test('a PayPal payment settles only its own order, for its own student and the full amount', function () {
    sellPackage(9001, 'Executive VIP', 300);
    $ann = User::factory()->create(['role' => 'student']);
    $order = fn (string $no, string $paypal) => Order::create(['order_number' => $no, 'user_id' => $ann->id, 'customer_name' => 'Ann', 'customer_email' => $ann->email, 'payment_method' => 'paypal', 'paypal_order_id' => $paypal, 'items' => [], 'subtotal' => 300, 'total' => 300, 'currency' => 'GBP', 'payment_status' => 'pending']);
    $order('EM-BIG', 'REALBIG1');
    $order('EM-LOW', 'REALLOW1');
    config(['services.paypal.client_id' => 'id', 'services.paypal.secret' => 's']);
    Http::fake(['*/token' => Http::response(['access_token' => 't']), '*/capture' => Http::response(['status' => 'COMPLETED', 'purchase_units' => [['payments' => ['captures' => [['id' => 'C1', 'status' => 'COMPLETED', 'amount' => ['value' => '1.00', 'currency_code' => 'GBP']]]]]]])]);
    $pay = fn (string $no, string $paypal) => $this->postJson('/api/checkout/paypal/capture', ['order_number' => $no, 'paypal_order_id' => $paypal]);

    $pay('EM-BIG', 'REALBIG1')->assertStatus(401);
    $this->actingAs(User::factory()->create(['role' => 'student']));
    $pay('EM-BIG', 'REALBIG1')->assertNotFound();
    $this->actingAs($ann);
    $pay('EM-BIG', 'REALLOW1')->assertNotFound();
    $pay('EM-LOW', 'REALLOW1')->assertStatus(409);

    expect(Order::where('payment_status', 'completed')->count())->toBe(0);
});

test('registering with someone else\'s email shows none of their records', function () {
    $mail = 'victim@example.com';
    $booking = Booking::create(['student_name' => 'V', 'student_email' => $mail, 'booking_date' => now()->addDay(), 'time_slot' => '10:00', 'lesson_type' => '1to1', 'platform' => 'zoom', 'status' => 'confirmed']);
    Order::create(['order_number' => 'EM-V', 'customer_name' => 'V', 'customer_email' => $mail, 'payment_method' => 'paypal', 'items' => [], 'subtotal' => 5, 'total' => 5, 'currency' => 'GBP', 'payment_status' => 'completed']);
    $bank = BankPayment::forceCreate(['student_name' => 'V', 'student_email' => $mail, 'amount' => 5, 'currency' => 'GBP', 'paid_on' => now(), 'status' => 'pending', 'uploaded_by' => 'coach']);
    $thief = User::factory()->unverified()->create(['role' => 'student', 'email' => $mail]);

    $this->actingAs($thief)->get('/student')->assertInertia(fn ($p) => $p->has('upcoming', 0)->has('payments', 0)->where('emailUnconfirmed', true));
    $this->get('/student/payments')->assertInertia(fn ($p) => $p->has('orders', 0)->has('bank', 0));
    $this->get("/student/payments/{$bank->id}/invoice")->assertNotFound();

    // A lesson booked from the account itself is visible at once
    $booking->update(['user_id' => $thief->id]);
    $this->get('/student')->assertInertia(fn ($p) => $p->has('upcoming', 1));

    // After the address is confirmed, everything shows
    $this->actingAs(User::factory()->create(['role' => 'admin']))->post('/coach/students/'.urlencode($mail).'/confirm-email')->assertRedirect();
    $this->actingAs($thief->fresh())->get('/student/payments')->assertInertia(fn ($p) => $p->has('orders', 1)->has('bank', 1));
});

test('a student cannot open another student\'s homework, invoice or message', function () {
    $ann = User::factory()->create(['role' => 'student']);
    $task = Homework::forceCreate(['title' => 'T', 'instructions' => 'x']);
    $answer = HomeworkStudent::forceCreate(['homework_id' => $task->id, 'user_id' => $ann->id, 'status' => 'todo']);
    $bank = BankPayment::forceCreate(['user_id' => $ann->id, 'student_name' => 'A', 'student_email' => $ann->email, 'amount' => 5, 'currency' => 'GBP', 'paid_on' => now(), 'status' => 'pending', 'uploaded_by' => 'student']);
    $this->actingAs(User::factory()->create(['role' => 'student']));

    $this->get("/student/homework/{$answer->id}/file")->assertNotFound();
    $this->get("/student/homework/{$answer->id}/my-file")->assertNotFound();
    $this->post("/student/homework/{$answer->id}", ['answer' => 'hacked'])->assertNotFound();
    $this->get("/student/payments/{$bank->id}/invoice")->assertNotFound();
});

test('visitors never receive reviewers\' emails or the address of a paid file', function () {
    Comment::create(['name' => 'Ola', 'email' => 'ola-private@example.com', 'content' => 'Super', 'rating' => 5, 'commentable_type' => 'home', 'is_approved' => true]);
    $pdf = LearningMaterial::create(['slug' => 'paid', 'title' => 'Paid', 'category' => 'ace', 'level' => 'A1', 'type' => 'PDF', 'price' => 9, 'description' => 'd', 'file_url' => '/storage/materials/files/SECRET-FILE.pdf', 'is_active' => true]);

    $this->get('/')->assertOk()->assertSee('Super', false)->assertDontSee('ola-private', false);
    foreach (['/shop', '/material/'.$pdf->slug] as $url) {
        $this->get($url)->assertOk()->assertDontSee('SECRET-FILE', false);
    }
    $this->get('/shop/download/paid')->assertRedirect();
});

test('pages carry browser protections and private pages are not stored', function () {
    $this->get('/')->assertHeader('X-Frame-Options', 'SAMEORIGIN')->assertHeader('X-Content-Type-Options', 'nosniff');
    $page = $this->actingAs(User::factory()->create(['role' => 'student']))->get('/student');
    expect($page->headers->get('Cache-Control'))->toContain('no-store');
});

test('sign-up, password emails and bookings are limited', function () {
    foreach (range(1, 10) as $i) {
        $this->post('/forgot-password', ['email' => "nobody{$i}@example.com"]);
    }
    $this->post('/forgot-password', ['email' => 'nobody@example.com'])->assertStatus(429);

    foreach (range(1, 6) as $i) {
        $this->postJson('/api/booking', []);
    }
    $this->postJson('/api/booking', [])->assertStatus(429);
});
