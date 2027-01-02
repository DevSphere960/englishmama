<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;

class Coupon extends Model
{
    protected $fillable = [
        'code', 'description', 'type', 'value', 'min_total',
        'max_uses', 'once_per_customer', 'used_count', 'starts_at', 'expires_at', 'is_active',
        'is_public', 'offer_text',
    ];

    protected $casts = [
        'value' => 'decimal:2',
        'min_total' => 'decimal:2',
        'max_uses' => 'integer',
        'used_count' => 'integer',
        'starts_at' => 'date:Y-m-d',
        'expires_at' => 'date:Y-m-d',
        'is_active' => 'boolean',
        'once_per_customer' => 'boolean',
        'is_public' => 'boolean',
    ];

    public static function findByCode(?string $code): ?self
    {
        $code = strtoupper(trim((string) $code));

        return $code === '' ? null : static::where('code', $code)->first();
    }

    /** Has this person already paid with this code? (Matched by email, any letter case.) */
    public function usedBy(?string $email): bool
    {
        if (! $email) {
            return false;
        }

        return Order::where('coupon_code', $this->code)
            ->where('payment_status', 'completed')
            ->whereRaw('LOWER(customer_email) = ?', [strtolower(trim($email))])
            ->exists();
    }

    /**
     * Why this coupon can't be used on a basket of $subtotal, or null when it can.
     * Pass the customer's email to also enforce "one use per student".
     */
    public function problemFor(float $subtotal, ?string $email = null): ?string
    {
        $today = now()->toDateString();

        return match (true) {
            ! $this->is_active => 'This code is no longer active.',
            $this->starts_at && $this->starts_at->toDateString() > $today => 'This code is not active yet.',
            $this->expires_at && $this->expires_at->toDateString() < $today => 'This code has expired.',
            $this->max_uses !== null && $this->used_count >= $this->max_uses => 'This code has been fully used.',
            $this->once_per_customer && $this->usedBy($email) => 'You have already used this code.',
            $this->min_total !== null && $subtotal < (float) $this->min_total => sprintf('Spend at least £%.2f to use this code.', $this->min_total),
            default => null,
        };
    }

    /**
     * Offers a student can see on their dashboard: switched on, in date, not used up, not already used by them.
     *
     * @return Collection<int, self>
     */
    public static function offersFor(?string $email): Collection
    {
        return static::where('is_public', true)->where('is_active', true)->latest()->get()
            ->filter(fn (self $c) => $c->problemFor(PHP_FLOAT_MAX, $email) === null)
            ->values();
    }

    /** Discount in GBP, never more than the basket. */
    public function discountFor(float $subtotal): float
    {
        $discount = $this->type === 'percent'
            ? $subtotal * ((float) $this->value / 100)
            : (float) $this->value;

        return round(min($discount, $subtotal), 2);
    }

    public function label(): string
    {
        return $this->type === 'percent'
            ? rtrim(rtrim(number_format((float) $this->value, 2), '0'), '.').'% off'
            : '£'.number_format((float) $this->value, 2).' off';
    }

    /** Count one use, but only while there is still room, so a code with a limit can never go over it. */
    public static function countUse(?string $code): void
    {
        if ($code) {
            static::where('code', $code)
                ->where(fn ($q) => $q->whereNull('max_uses')->orWhereColumn('used_count', '<', 'max_uses'))
                ->increment('used_count');
        }
    }

    /** Give a use back when a paid order turns out not to be paid. */
    public static function releaseUse(?string $code): void
    {
        if ($code) {
            static::where('code', $code)->where('used_count', '>', 0)->decrement('used_count');
        }
    }
}
