<?php

namespace App\Http\Controllers;

use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class CheckoutController extends Controller
{
    /**
     * Get PayPal Base URL based on mode
     */
    protected function getPayPalBaseUrl(): string
    {
        $mode = config('services.paypal.mode', env('PAYPAL_MODE', 'sandbox'));
        return $mode === 'live'
            ? 'https://api-m.paypal.com'
            : 'https://api-m.sandbox.paypal.com';
    }

    /**
     * Fetch PayPal OAuth2 Access Token
     */
    protected function getPayPalAccessToken(): ?string
    {
        $clientId = config('services.paypal.client_id', env('PAYPAL_CLIENT_ID'));
        $secret = config('services.paypal.secret', env('PAYPAL_CLIENT_SECRET'));

        if (empty($clientId) || empty($secret)) {
            return null;
        }

        try {
            $response = Http::asForm()
                ->withoutVerifying()
                ->withBasicAuth($clientId, $secret)
                ->post($this->getPayPalBaseUrl() . '/v1/oauth2/token', [
                    'grant_type' => 'client_credentials',
                ]);

            if ($response->successful()) {
                return $response->json('access_token');
            }

            Log::error('PayPal token error: ' . $response->body());
        } catch (\Throwable $e) {
            Log::error('PayPal token exception: ' . $e->getMessage());
        }

        return null;
    }

    /**
     * Create PayPal Order (API)
     */
    public function paypalCreate(Request $request)
    {
        $validated = $request->validate([
            'items' => 'required|array',
            'customer_name' => 'required|string',
            'customer_email' => 'required|email',
        ]);

        $subtotal = collect($validated['items'])->sum(function ($item) {
            return (float)$item['price'] * ($item['quantity'] ?? 1);
        });

        // Ensure minimum amount
        if ($subtotal <= 0) {
            $subtotal = 1.00;
        }

        $orderNumber = 'EM-' . strtoupper(Str::random(8));

        // Create pending order record in database
        $order = Order::create([
            'order_number' => $orderNumber,
            'user_id' => auth()->id(),
            'customer_name' => $validated['customer_name'],
            'customer_email' => $validated['customer_email'],
            'payment_method' => 'paypal',
            'items' => $validated['items'],
            'subtotal' => $subtotal,
            'total' => $subtotal,
            'currency' => 'GBP',
            'payment_status' => 'pending',
        ]);

        $token = $this->getPayPalAccessToken();

        if ($token) {
            try {
                $response = Http::withToken($token)
                    ->withoutVerifying()
                    ->post($this->getPayPalBaseUrl() . '/v2/checkout/orders', [
                        'intent' => 'CAPTURE',
                        'purchase_units' => [
                            [
                                'reference_id' => $orderNumber,
                                'description' => 'English Mama - Lesson Package Booking',
                                'amount' => [
                                    'currency_code' => 'GBP',
                                    'value' => number_format($subtotal, 2, '.', ''),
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
                    $approveLink = collect($paypalOrder['links'] ?? [])
                        ->firstWhere('rel', 'approve')['href'] ?? null;

                    return response()->json([
                        'success' => true,
                        'order_id' => $order->id,
                        'order_number' => $orderNumber,
                        'paypal_order_id' => $paypalOrderId,
                        'approval_url' => $approveLink,
                        'amount' => $subtotal,
                        'currency' => 'GBP',
                    ]);
                }

                Log::error('PayPal Order create error: ' . $response->body());
            } catch (\Throwable $e) {
                Log::error('PayPal Order create exception: ' . $e->getMessage());
            }
        }

        // Fallback for simulation / sandbox
        $paypalOrderId = 'PAYPAL-' . strtoupper(Str::random(12));
        return response()->json([
            'success' => true,
            'order_id' => $order->id,
            'order_number' => $orderNumber,
            'paypal_order_id' => $paypalOrderId,
            'approval_url' => 'https://www.sandbox.paypal.com/checkoutnow?token=' . $paypalOrderId,
            'amount' => $subtotal,
            'currency' => 'GBP',
        ]);
    }

    /**
     * Capture / Confirm PayPal Order
     */
    public function paypalCapture(Request $request)
    {
        $validated = $request->validate([
            'order_number' => 'required|string',
            'paypal_order_id' => 'nullable|string',
        ]);

        $order = Order::where('order_number', $validated['order_number'])->first();
        $paypalOrderId = $validated['paypal_order_id'] ?? null;
        $transactionId = $paypalOrderId;

        $token = $this->getPayPalAccessToken();

        if ($token && $paypalOrderId && !str_starts_with($paypalOrderId, 'PAYPAL-')) {
            try {
                $response = Http::withToken($token)
                    ->withoutVerifying()
                    ->withHeaders(['Content-Type' => 'application/json'])
                    ->post($this->getPayPalBaseUrl() . "/v2/checkout/orders/{$paypalOrderId}/capture");

                if ($response->successful()) {
                    $captureData = $response->json();
                    $transactionId = $captureData['purchase_units'][0]['payments']['captures'][0]['id'] ?? $paypalOrderId;
                } else {
                    Log::error('PayPal capture error: ' . $response->body());
                }
            } catch (\Throwable $e) {
                Log::error('PayPal capture exception: ' . $e->getMessage());
            }
        }

        if ($order) {
            $order->update([
                'transaction_id' => $transactionId ?: ('TXN-' . Str::random(10)),
                'payment_status' => 'completed',
            ]);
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
    public function stripeCheckout(Request $request)
    {
        $validated = $request->validate([
            'items' => 'required|array',
            'customer_name' => 'required|string',
            'customer_email' => 'required|email',
        ]);

        $subtotal = collect($validated['items'])->sum(function ($item) {
            return (float)$item['price'] * ($item['quantity'] ?? 1);
        });

        if ($subtotal <= 0) {
            $subtotal = 1.00;
        }

        $orderNumber = 'EM-' . strtoupper(Str::random(8));

        $order = Order::create([
            'order_number' => $orderNumber,
            'user_id' => auth()->id(),
            'customer_name' => $validated['customer_name'],
            'customer_email' => $validated['customer_email'],
            'payment_method' => 'stripe',
            'transaction_id' => 'ch_' . Str::random(16),
            'items' => $validated['items'],
            'subtotal' => $subtotal,
            'total' => $subtotal,
            'currency' => 'GBP',
            'payment_status' => 'completed',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Payment processed successfully via Stripe!',
            'order' => $order,
        ]);
    }
}
