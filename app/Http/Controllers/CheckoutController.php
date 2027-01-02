<?php

namespace App\Http\Controllers;

use App\Models\Coupon;
use App\Models\Order;
use App\Support\Autoresponder;
use App\Support\Cart;
use App\Support\Enrollments;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class CheckoutController extends Controller
{
    /**
     * Get PayPal Base URL based on mode
     */
    /**
     * Simulated payments (no real PayPal/Stripe call) are only allowed while
     * developing locally or running the test suite, never on a live server.
     */
    protected function simulatedPaymentsAllowed(): bool
    {
        return app()->environment(['local', 'testing']);
    }

    protected function paymentNotConfigured(string $provider): JsonResponse
    {
        return response()->json([
            'success' => false,
            'message' => "{$provider} payments are not set up yet. Please contact us to book.",
        ], 503);
    }

    protected function getPayPalBaseUrl(): string
    {
        $mode = config('services.paypal.mode', 'sandbox');

        return $mode === 'live'
            ? 'https://api-m.paypal.com'
            : 'https://api-m.sandbox.paypal.com';
    }

    /**
     * Fetch PayPal OAuth2 Access Token
     */
    protected function getPayPalAccessToken(): ?string
    {
        $clientId = config('services.paypal.client_id');
        $secret = config('services.paypal.secret');

        if (empty($clientId) || empty($secret)) {
            return null;
        }

        try {
            $response = Http::asForm()
                ->withBasicAuth($clientId, $secret)
                ->post($this->getPayPalBaseUrl().'/v1/oauth2/token', [
                    'grant_type' => 'client_credentials',
                ]);

            if ($response->successful()) {
                return $response->json('access_token');
            }

            Log::error('PayPal token error: '.$response->body());
        } catch (\Throwable $e) {
            Log::error('PayPal token exception: '.$e->getMessage());
        }

        return null;
    }

    /**
     * Basket subtotal and a valid coupon's discount, worked out on the server.
     *
     * @param  array<int, array<string, mixed>>  $items
     * @return array{subtotal: float, discount: float, coupon: ?Coupon, error: ?string}
     */
    protected function pricing(array $items, ?string $code, ?string $email = null): array
    {
        $subtotal = round((float) collect($items)->sum(fn ($item) => (float) ($item['price'] ?? 0) * ($item['quantity'] ?? 1)), 2);

        if (trim((string) $code) === '') {
            return ['subtotal' => $subtotal, 'discount' => 0.0, 'coupon' => null, 'error' => null];
        }

        $coupon = Coupon::findByCode($code);
        $error = $coupon ? $coupon->problemFor($subtotal, $email) : 'This code is not valid.';

        return [
            'subtotal' => $subtotal,
            'discount' => $error ? 0.0 : $coupon->discountFor($subtotal),
            'coupon' => $error ? null : $coupon,
            'error' => $error,
        ];
    }

    /** Cart: check a discount code before paying. */
    public function checkCoupon(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'required|string|max:30',
            'items' => 'required|array',
            'email' => 'nullable|email',
        ]);

        // A logged-in student is recognised by their account; a guest can type their email in the cart
        $lines = Cart::lines($validated['items']);
        $p = $this->pricing($lines, $validated['code'], $request->user()->email ?? ($validated['email'] ?? null));

        if ($p['error']) {
            return response()->json(['valid' => false, 'message' => $p['error']], 422);
        }

        return response()->json([
            'valid' => true,
            'code' => $p['coupon']->code,
            'label' => $p['coupon']->label(),
            'subtotal' => $p['subtotal'],
            'discount' => $p['discount'],
            'total' => round(max($p['subtotal'] - $p['discount'], 0), 2),
        ]);
    }

    /**
     * Paying needs an account, so every order can be found in the student's
     * dashboard. The cart screen sends visitors to sign up when they see this.
     */
    private function accountRequired(Request $request): ?JsonResponse
    {
        if ($request->user()) {
            return null;
        }

        return response()->json([
            'success' => false,
            'login_required' => true,
            'message' => 'Please create a free account or log in to finish your payment.',
        ], 401);
    }

    /**
     * Create PayPal Order (API)
     */
    public function paypalCreate(Request $request): JsonResponse
    {
        if ($blocked = $this->accountRequired($request)) {
            return $blocked;
        }

        $validated = $request->validate([
            'items' => 'required|array',
            'customer_name' => 'required|string|max:100',
            'customer_email' => 'required|email|max:150',
        ]);

        $lines = Cart::lines($validated['items']);
        $p = $this->pricing($lines, $request->input('coupon_code'), $validated['customer_email']);
        if ($p['error']) {
            return response()->json(['success' => false, 'message' => $p['error']], 422);
        }
        $subtotal = $p['subtotal'];
        $discount = $p['discount'];
        $total = round($subtotal - $discount, 2);

        // Ensure minimum amount
        if ($total <= 0) {
            $total = 1.00;
        }

        $orderNumber = 'EM-'.strtoupper(Str::random(8));

        // Create pending order record in database
        $order = Order::create([
            'order_number' => $orderNumber,
            'user_id' => auth()->id(),
            'customer_name' => $validated['customer_name'],
            'customer_email' => $validated['customer_email'],
            'payment_method' => 'paypal',
            'items' => $lines,
            'subtotal' => $subtotal,
            'discount' => $discount,
            'coupon_code' => $p['coupon']?->code,
            'total' => $total,
            'currency' => 'GBP',
            'payment_status' => 'pending',
        ]);

        $token = $this->getPayPalAccessToken();

        if ($token) {
            try {
                $response = Http::withToken($token)
                    ->post($this->getPayPalBaseUrl().'/v2/checkout/orders', [
                        'intent' => 'CAPTURE',
                        'purchase_units' => [
                            [
                                'reference_id' => $orderNumber,
                                'description' => 'English Mama - Lesson Package Booking',
                                'amount' => [
                                    'currency_code' => 'GBP',
                                    'value' => number_format($total, 2, '.', ''),
                                ],
                            ],
                        ],
                        'application_context' => [
                            'brand_name' => 'English Mama',
                            'locale' => 'en-GB',
                            'landing_page' => 'BILLING',
                            'user_action' => 'PAY_NOW',
                            'return_url' => url('/'),
                            'cancel_url' => url('/'),
                        ],
                    ]);

                if ($response->successful()) {
                    $paypalOrder = $response->json();
                    $paypalOrderId = $paypalOrder['id'];
                    $order->update(['paypal_order_id' => $paypalOrderId]);
                    $approveLink = collect((array) ($paypalOrder['links'] ?? []))
                        ->firstWhere('rel', 'approve')['href'] ?? null;

                    return response()->json([
                        'success' => true,
                        'order_id' => $order->id,
                        'order_number' => $orderNumber,
                        'paypal_order_id' => $paypalOrderId,
                        'approval_url' => $approveLink,
                        'amount' => $total,
                        'currency' => 'GBP',
                    ]);
                }

                Log::error('PayPal Order create error: '.$response->body());
            } catch (\Throwable $e) {
                Log::error('PayPal Order create exception: '.$e->getMessage());
            }
        }

        // Simulated PayPal order: local development and tests only
        if (! $this->simulatedPaymentsAllowed()) {
            $order->update(['payment_status' => 'failed']);

            return $this->paymentNotConfigured('PayPal');
        }

        $paypalOrderId = 'PAYPAL-'.strtoupper(Str::random(12));
        $order->update(['paypal_order_id' => $paypalOrderId]);

        return response()->json([
            'success' => true,
            'order_id' => $order->id,
            'order_number' => $orderNumber,
            'paypal_order_id' => $paypalOrderId,
            'approval_url' => 'https://www.sandbox.paypal.com/checkoutnow?token='.$paypalOrderId,
            'amount' => $total,
            'currency' => 'GBP',
        ]);
    }

    /**
     * Capture / Confirm PayPal Order
     */
    public function paypalCapture(Request $request): JsonResponse
    {
        if ($blocked = $this->accountRequired($request)) {
            return $blocked;
        }

        $validated = $request->validate([
            'order_number' => 'required|string|max:40',
            'paypal_order_id' => 'required|string|max:64|regex:/^[A-Za-z0-9-]+$/',
        ]);

        // Only the student who started this order, and only with the payment made for it
        $order = Order::where('order_number', $validated['order_number'])
            ->where('user_id', $request->user()->id)
            ->where('paypal_order_id', $validated['paypal_order_id'])
            ->first();
        if (! $order) {
            return response()->json(['success' => false, 'message' => 'Order not found.'], 404);
        }

        if (! in_array($order->payment_status, ['pending', 'failed'], true)) {
            return $order->payment_status === 'completed'
                ? response()->json(['success' => true, 'message' => 'This order is already paid.', 'order' => $order])
                : response()->json(['success' => false, 'message' => 'This order can no longer be paid. Please contact us.'], 409);
        }

        $paypalOrderId = $validated['paypal_order_id'];
        $simulated = str_starts_with($paypalOrderId, 'PAYPAL-');
        $transactionId = null;

        if ($simulated) {
            // Simulated order ids never touch PayPal: local development and tests only
            if (! $this->simulatedPaymentsAllowed()) {
                return $this->paymentNotConfigured('PayPal');
            }
            $transactionId = $paypalOrderId;
        } else {
            // Real PayPal order: only mark the order paid after PayPal confirms the capture
            $token = $this->getPayPalAccessToken();
            if (! $token) {
                return $this->paymentNotConfigured('PayPal');
            }

            try {
                $response = Http::withToken($token)
                    ->withHeaders(['Content-Type' => 'application/json'])
                    ->post($this->getPayPalBaseUrl()."/v2/checkout/orders/{$paypalOrderId}/capture");

                $capture = $response->json('purchase_units.0.payments.captures.0') ?? [];
                $paid = $capture['amount'] ?? null;

                if ($paid && ($paid['currency_code'] !== $order->currency || abs((float) $paid['value'] - (float) $order->total) >= 0.01)) {
                    Log::critical("PayPal amount does not match order {$order->order_number}", ['paid' => $paid, 'expected' => $order->total]);

                    return response()->json([
                        'success' => false,
                        'message' => 'The amount paid does not match your order. Please contact us with your order number.',
                    ], 409);
                }

                if ($response->successful() && ($capture['status'] ?? null) === 'PENDING') {
                    // PayPal is still checking the money: the coach confirms it in Payment History
                    return response()->json([
                        'success' => false,
                        'message' => 'PayPal is still checking your payment. You will see it in your account once it is confirmed. Please do not pay again.',
                    ], 202);
                }

                if ($response->successful() && $response->json('status') === 'COMPLETED') {
                    $transactionId = $response->json('purchase_units.0.payments.captures.0.id') ?? $paypalOrderId;
                } else {
                    Log::error('PayPal capture error: '.$response->body());
                }
            } catch (\Throwable $e) {
                Log::error('PayPal capture exception: '.$e->getMessage());
            }

            if ($transactionId === null) {
                // Never undo an order that is already paid or was settled by the coach
                if ($order->payment_status === 'pending') {
                    $order->update(['payment_status' => 'failed']);
                }

                return response()->json([
                    'success' => false,
                    'message' => 'PayPal could not confirm the payment. You have not been charged.',
                ], 402);
            }
        }

        // The coach may have confirmed it while PayPal was answering: do not send receipts twice
        $order->refresh();

        if ($order->payment_status !== 'completed') {
            $order->update([
                'transaction_id' => $transactionId,
                'payment_status' => 'completed',
            ]);
            $this->countCouponUse($order);
            $this->sendReceipts($order);
            Enrollments::fromOrder($order->fresh());
        }

        return response()->json([
            'success' => true,
            'message' => 'Payment successfully completed via PayPal!',
            'order' => $order,
        ]);
    }

    /**
     * Stripe Checkout Integration
     */
    public function stripeCheckout(Request $request): JsonResponse
    {
        if ($blocked = $this->accountRequired($request)) {
            return $blocked;
        }

        // Stripe is not integrated yet: this records a simulated payment, so it
        // only runs while developing locally or in tests.
        if (! $this->simulatedPaymentsAllowed()) {
            return $this->paymentNotConfigured('Card');
        }

        $validated = $request->validate([
            'items' => 'required|array',
            'customer_name' => 'required|string|max:100',
            'customer_email' => 'required|email|max:150',
        ]);

        $lines = Cart::lines($validated['items']);
        $p = $this->pricing($lines, $request->input('coupon_code'), $validated['customer_email']);
        if ($p['error']) {
            return response()->json(['success' => false, 'message' => $p['error']], 422);
        }
        $subtotal = $p['subtotal'];
        $discount = $p['discount'];
        $total = round($subtotal - $discount, 2);

        if ($total <= 0) {
            $total = 1.00;
        }

        $orderNumber = 'EM-'.strtoupper(Str::random(8));

        $order = Order::create([
            'order_number' => $orderNumber,
            'user_id' => auth()->id(),
            'customer_name' => $validated['customer_name'],
            'customer_email' => $validated['customer_email'],
            'payment_method' => 'stripe',
            'transaction_id' => 'ch_'.Str::random(16),
            'items' => $lines,
            'subtotal' => $subtotal,
            'discount' => $discount,
            'coupon_code' => $p['coupon']?->code,
            'total' => $total,
            'currency' => 'GBP',
            'payment_status' => 'completed',
        ]);

        $this->countCouponUse($order);
        $this->sendReceipts($order);
        Enrollments::fromOrder($order);

        return response()->json([
            'success' => true,
            'message' => 'Payment processed successfully via Stripe!',
            'order' => $order,
        ]);
    }

    /** Receipt to the student, new-sale note to the coach. Never blocks the payment. */
    protected function sendReceipts(Order $order): void
    {
        $vars = Autoresponder::orderVars($order);
        Autoresponder::send('order_paid', $order->customer_email, $vars);
        Autoresponder::toCoach('order_coach', $vars, $order->customer_email);
    }

    protected function countCouponUse(Order $order): void
    {
        Coupon::countUse($order->coupon_code);
    }
}
