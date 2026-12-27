<?php

namespace App\Support;

use App\Models\Booking;
use App\Models\Order;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Support\Collection;

/**
 * One row per student, merged by email from accounts, bookings and orders
 * (most students book or pay without creating an account).
 */
class StudentDirectory
{
    public const STAGES = ['lead', 'active', 'paused', 'alumni'];

    /** @return Collection<int, array<string, mixed>> */
    public static function all(): Collection
    {
        $users = User::where('role', 'student')->get()->keyBy(fn ($u) => strtolower($u->email));
        $bookings = Booking::orderBy('booking_date')->get()->groupBy(fn ($b) => strtolower($b->student_email));
        $orders = Order::latest()->get()->groupBy(fn ($o) => strtolower($o->customer_email));
        $profiles = StudentProfile::all()->keyBy(fn ($p) => strtolower($p->email));

        $emails = $users->keys()->merge($bookings->keys())->merge($orders->keys())->unique()->filter();

        return $emails
            ->map(fn ($email) => self::summarise(
                $email,
                $users->get($email),
                $bookings->get($email, collect()),
                $orders->get($email, collect()),
                $profiles->get($email),
            ))
            ->sortByDesc('last_activity')
            ->values();
    }

    /** @return array<string, mixed>|null */
    public static function find(string $email): ?array
    {
        $email = strtolower(trim($email));

        $user = User::whereRaw('LOWER(email) = ?', [$email])->first();
        $bookings = Booking::whereRaw('LOWER(student_email) = ?', [$email])->orderBy('booking_date')->get();
        $orders = Order::whereRaw('LOWER(customer_email) = ?', [$email])->latest()->get();

        if (! $user && $bookings->isEmpty() && $orders->isEmpty()) {
            return null;
        }

        $profile = StudentProfile::whereRaw('LOWER(email) = ?', [$email])->first();

        return [
            ...self::summarise($email, $user, $bookings, $orders, $profile),
            'bookings' => $bookings->sortByDesc('booking_date')->values(),
            'orders' => $orders->values(),
        ];
    }

    /**
     * @param  Collection<int, Booking>  $bookings
     * @param  Collection<int, Order>  $orders
     * @return array<string, mixed>
     */
    private static function summarise(string $email, ?User $user, Collection $bookings, Collection $orders, ?StudentProfile $profile): array
    {
        $today = now()->toDateString();
        $paid = $orders->where('payment_status', 'completed');
        $completed = $bookings->where('status', 'completed');
        $latestBooking = $bookings->last();

        $next = $bookings
            ->filter(fn ($b) => $b->booking_date->toDateString() >= $today && in_array($b->status, ['pending', 'confirmed']))
            ->first();

        $activity = collect([
            $user?->created_at,
            $bookings->max('booking_date'),
            $orders->max('created_at'),
        ])->filter()->map(fn ($d) => $d->toDateString())->max();

        // Automatic stage unless the coach set one: paid or had a lesson = active
        $autoStage = ($paid->isNotEmpty() || $completed->isNotEmpty() || $next) ? 'active' : 'lead';

        return [
            'email' => $email,
            'name' => $user->name ?? $latestBooking->student_name ?? $orders->first()->customer_name ?? $email,
            'phone' => $user->phone ?? $bookings->pluck('student_phone')->filter()->last() ?? $orders->pluck('customer_phone')->filter()->first(),
            'has_account' => (bool) $user,
            'user_id' => $user?->id,
            'email_confirmed' => (bool) $user?->hasVerifiedEmail(),
            'avatar' => $user?->avatar,
            'level' => $profile->level ?? $latestBooking?->english_level,
            'stage' => $profile->stage ?? $autoStage,
            'stage_is_auto' => ! $profile?->stage,
            'goal' => $profile?->goal,
            'tags' => $profile->tags ?? [],
            'lessons_total' => $bookings->where('status', '!=', 'cancelled')->count(),
            'lessons_completed' => $completed->count(),
            'next_lesson' => $next ? ['date' => $next->booking_date->toDateString(), 'time_slot' => $next->time_slot, 'lesson_type' => $next->lesson_type] : null,
            'orders_count' => $paid->count(),
            'total_spent' => round((float) $paid->sum('total'), 2),
            'last_activity' => $activity,
            'member_since' => $user?->created_at?->toDateString(),
        ];
    }
}
