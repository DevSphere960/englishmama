<?php

use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;

beforeEach(function () {
    sellPackage(9001, 'Group Speaking Club', 18);
    $this->withoutMiddleware(PreventRequestForgery::class);
});

$basket = [
    'customer_name' => 'Guest Buyer',
    'customer_email' => 'guest@example.pl',
    'items' => [['id' => 9001, 'name' => 'Group Speaking Club', 'price' => 18.00, 'quantity' => 1]],
];

test('a visitor who is not signed in cannot start a payment', function () use ($basket) {
    $before = Order::count();

    $this->postJson('/api/checkout/paypal/create', $basket)
        ->assertStatus(401)
        ->assertJson(['success' => false, 'login_required' => true]);

    $this->postJson('/api/checkout/stripe', $basket)
        ->assertStatus(401)
        ->assertJson(['login_required' => true]);

    expect(Order::count())->toBe($before);
});

test('a signed-in student can start a payment', function () use ($basket) {
    $this->actingAs(User::factory()->create(['role' => 'student']));

    $this->postJson('/api/checkout/stripe', $basket)->assertOk()->assertJson(['success' => true]);
});

test('pressing pay as a visitor sends them to sign up and remembers to come back to the cart', function () {
    $this->get('/checkout/account')->assertRedirect('/register');
    expect(session('url.intended'))->toContain('cart=open');

    $this->get('/checkout/account?mode=login')->assertRedirect('/login');
});

test('the sign up page tells a visitor their cart is saved', function () {
    $this->get('/checkout/account');

    $this->get('/register')->assertInertia(fn ($page) => $page->where('checkoutNotice', true));
});

test('someone who is already signed in goes straight back to the cart', function () {
    $this->actingAs(User::factory()->create(['role' => 'student']));

    $this->get('/checkout/account')->assertRedirect(url('/shop?cart=open'));
});

test('after signing up the student lands back on the page with the cart open', function () {
    $this->get('/checkout/account');

    $this->post('/register', [
        'name' => 'New Student',
        'email' => 'new.student@example.pl',
        'password' => 'Str0ng-Passw0rd!x',
        'password_confirmation' => 'Str0ng-Passw0rd!x',
    ])->assertRedirect(url('/shop?cart=open'));

    $this->assertAuthenticated();
});

test('a new student lands on the student dashboard even if a coach page was remembered', function () {
    $this->withSession(['url.intended' => url('/coach/calendar')])
        ->post('/register', [
            'name' => 'New Student',
            'email' => 'new-student@example.org',
            'password' => 'Str0ng!Pass#2026',
            'password_confirmation' => 'Str0ng!Pass#2026',
        ])
        ->assertRedirect('/dashboard');
});
