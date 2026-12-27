<?php

use App\Models\Order;
use App\Models\User;
use Database\Seeders\EnglishMamaSeeder;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    sellPackage(9001, 'Group Speaking Club', 18);
    $this->seed(EnglishMamaSeeder::class);
    // These tests switch the app to "production"; CSRF is not what they check.
    $this->withoutMiddleware(PreventRequestForgery::class);
    // Never contact PayPal from a test
    config(['services.paypal.client_id' => null, 'services.paypal.secret' => null]);
    // Paying needs an account.
    $this->actingAs(User::factory()->create(['role' => 'student']));
});

$basket = [
    'customer_name' => 'Ewa Dąbrowska',
    'customer_email' => 'ewa@example.pl',
    'items' => [['id' => 9001, 'name' => 'Group Speaking Club', 'price' => 18.00, 'quantity' => 1]],
];

test('on a live server, simulated card payments are refused and no paid order is created', function () use ($basket) {
    app()['env'] = 'production';
    $paidBefore = Order::where('payment_status', 'completed')->count();

    $this->postJson('/api/checkout/stripe', $basket)->assertStatus(503)->assertJson(['success' => false]);

    expect(Order::where('payment_status', 'completed')->count())->toBe($paidBefore);
});

test('on a live server without PayPal keys, PayPal checkout is refused', function () use ($basket) {
    app()['env'] = 'production';
    config(['services.paypal.client_id' => null, 'services.paypal.secret' => null]);
    $paidBefore = Order::where('payment_status', 'completed')->count();

    $this->postJson('/api/checkout/paypal/create', $basket)->assertStatus(503);

    expect(Order::where('payment_status', 'completed')->count())->toBe($paidBefore);
});

test('an order cannot be marked paid with a made-up PayPal id on a live server', function () use ($basket) {
    $order = $this->postJson('/api/checkout/paypal/create', $basket)->json();

    app()['env'] = 'production';
    $this->postJson('/api/checkout/paypal/capture', [
        'order_number' => $order['order_number'],
        'paypal_order_id' => 'PAYPAL-FAKE12345678',
    ])->assertStatus(404);

    expect(Order::where('order_number', $order['order_number'])->value('payment_status'))->not->toBe('completed');
});

test('a real PayPal capture that fails leaves the order unpaid', function () use ($basket) {
    $order = $this->postJson('/api/checkout/paypal/create', $basket)->json();

    Order::where('order_number', $order['order_number'])->update(['paypal_order_id' => '5O190127TN364715T']);
    config(['services.paypal.client_id' => 'live-client-id-123', 'services.paypal.secret' => 'secret']);
    Http::fake([
        '*/v1/oauth2/token' => Http::response(['access_token' => 'token']),
        '*/capture' => Http::response(['name' => 'INSTRUMENT_DECLINED'], 422),
    ]);

    $this->postJson('/api/checkout/paypal/capture', [
        'order_number' => $order['order_number'],
        'paypal_order_id' => '5O190127TN364715T',
    ])->assertStatus(402)->assertJson(['success' => false]);

    expect(Order::where('order_number', $order['order_number'])->value('payment_status'))->toBe('failed');
});

test('a real PayPal capture that succeeds marks the order paid', function () use ($basket) {
    $order = $this->postJson('/api/checkout/paypal/create', $basket)->json();

    Order::where('order_number', $order['order_number'])->update(['paypal_order_id' => '5O190127TN364715T']);
    config(['services.paypal.client_id' => 'live-client-id-123', 'services.paypal.secret' => 'secret']);
    Http::fake([
        '*/v1/oauth2/token' => Http::response(['access_token' => 'token']),
        '*/capture' => Http::response([
            'status' => 'COMPLETED',
            'purchase_units' => [['payments' => ['captures' => [['id' => 'CAPTURE-1']]]]],
        ]),
    ]);

    $this->postJson('/api/checkout/paypal/capture', [
        'order_number' => $order['order_number'],
        'paypal_order_id' => '5O190127TN364715T',
    ])->assertOk()->assertJson(['success' => true]);

    $saved = Order::where('order_number', $order['order_number'])->first();
    expect($saved->payment_status)->toBe('completed')->and($saved->transaction_id)->toBe('CAPTURE-1');
});

test('the demo Google login is disabled on a live server', function () {
    auth()->logout();
    app()['env'] = 'production';
    config(['services.google.client_id' => null, 'services.google.client_secret' => null]);

    $this->get('/auth/google')->assertRedirect('/login');
    $this->assertGuest();
});
