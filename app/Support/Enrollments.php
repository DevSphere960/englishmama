<?php

namespace App\Support;

use App\Models\BankPayment;
use App\Models\Enrollment;
use App\Models\Order;
use App\Models\Package;
use App\Models\User;

/**
 * Turns a payment into an enrollment, so the coach and the student both see
 * "this student is in this program" without anyone typing it twice.
 */
class Enrollments
{
    /** A paid order: one enrollment for every lesson package in it (PDFs have no enrollment). */
    public static function fromOrder(Order $order): void
    {
        if ($order->payment_status !== 'completed') {
            return;
        }

        foreach ((array) $order->items as $item) {
            // Package lines carry a number as their id; PDFs start with "mat-".
            if (! is_numeric($item['id'] ?? null)) {
                continue;
            }
            $package = Package::find((int) $item['id']);
            if (! $package) {
                continue;
            }

            Enrollment::firstOrCreate(
                ['order_id' => $order->id, 'package_id' => $package->id],
                [
                    'user_id' => $order->user_id ?? User::whereRaw('LOWER(email) = ?', [strtolower($order->customer_email)])->value('id'),
                    'student_name' => $order->customer_name,
                    'student_email' => strtolower($order->customer_email),
                    'status' => 'active',
                    'source' => $order->payment_method === 'paypal' ? 'paypal' : 'stripe',
                    'started_on' => now()->toDateString(),
                ],
            );
        }
    }

    /** A confirmed bank transfer that says which program it pays for. */
    public static function fromBankPayment(BankPayment $payment): void
    {
        if ($payment->status !== 'confirmed' || ! $payment->package_id) {
            return;
        }

        Enrollment::firstOrCreate(
            ['bank_payment_id' => $payment->id, 'package_id' => $payment->package_id],
            [
                'user_id' => $payment->user_id ?? User::whereRaw('LOWER(email) = ?', [strtolower($payment->student_email)])->value('id'),
                'student_name' => $payment->student_name,
                'student_email' => strtolower($payment->student_email),
                'status' => 'active',
                'source' => 'bank',
                'started_on' => $payment->paid_on?->toDateString() ?? now()->toDateString(),
            ],
        );
    }

    /** Status changed back (for example by mistake or a refund): the program goes on hold, and returns once paid. */
    public static function followPayment(BankPayment|Order $payment, bool $wasPaid, bool $isPaid): void
    {
        if ($isPaid === $wasPaid) {
            return;
        }

        Enrollment::where($payment instanceof Order ? 'order_id' : 'bank_payment_id', $payment->id)
            ->where('status', $isPaid ? 'paused' : 'active')
            ->update(['status' => $isPaid ? 'active' : 'paused']);
    }
}
