<?php

namespace App\Http\Controllers;

use App\Models\BankPayment;
use App\Models\Booking;
use App\Models\Coupon;
use App\Models\LearningMaterial;
use App\Models\MessageRecipient;
use App\Models\Order;
use App\Models\Package;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StudentDashboardController extends Controller
{
    /**
     * A student's own space: only their bookings and orders (matched by account or email).
     */
    public function index(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        if ($user->isAdmin()) {
            return redirect('/coach');
        }

        $email = strtolower($user->email);

        $bookings = Booking::whereRaw('LOWER(student_email) = ?', [$email])
            ->orderBy('booking_date')
            ->get();

        $orders = Order::where(function ($q) use ($user, $email) {
            $q->where('user_id', $user->id)->orWhereRaw('LOWER(customer_email) = ?', [$email]);
        })
            ->latest()
            ->get();

        $today = now()->toDateString();

        return Inertia::render('StudentDashboard', [
            'student' => [
                'name' => $user->name,
                'email' => $user->email,
                'member_since' => optional($user->created_at)->toDateString(),
            ],
            'upcoming' => $bookings->filter(fn ($b) => (string) $b->booking_date >= $today && $b->status !== 'cancelled')->values(),
            'past' => $bookings->filter(fn ($b) => (string) $b->booking_date < $today || $b->status === 'cancelled')->values(),
            'orders' => $orders,
            'offers' => Coupon::offersFor($user->email)->map(fn (Coupon $c) => [
                'code' => $c->code,
                'label' => $c->label(),
                'text' => $c->offer_text,
                'min_total' => $c->min_total !== null ? (float) $c->min_total : null,
                'expires_at' => $c->expires_at?->toDateString(),
                'once' => $c->once_per_customer,
            ]),
            'bankPayments' => BankPayment::where(function ($q) use ($user, $email) {
                $q->where('user_id', $user->id)->orWhereRaw('LOWER(student_email) = ?', [$email]);
            })->latest('paid_on')->latest('id')->get(),
            'stats' => [
                'sessions' => $bookings->where('status', '!=', 'cancelled')->count(),
                'completedOrders' => $orders->where('payment_status', 'completed')->count(),
                'spent' => (float) $orders->where('payment_status', 'completed')->sum('total'),
            ],
            'freeMaterials' => LearningMaterial::where('is_active', true)
                ->where(fn ($q) => $q->where('price', 0)->orWhereNull('price'))
                ->take(4)
                ->get(['id', 'slug', 'title', 'title_pl', 'category', 'level', 'type']),
            'packages' => Package::where('is_active', true)->orderByDesc('featured')->take(3)->get(),
            'messages' => MessageRecipient::with('message:id,subject,body,created_at')
                ->whereRaw('LOWER(email) = ?', [$email])
                ->latest()->take(10)->get()
                ->map(fn ($r) => [
                    'id' => $r->id,
                    'subject' => $r->message?->subject,
                    'body' => $r->message?->body,
                    'sent_at' => $r->created_at?->toIso8601String(),
                    'read' => $r->read_at !== null,
                ]),
        ]);
    }

    /** A student marks one of their own coach messages as read. */
    public function markRead(Request $request, MessageRecipient $recipient): RedirectResponse
    {
        abort_unless(strtolower($recipient->email) === strtolower($request->user()->email), 403);

        $recipient->update(['read_at' => $recipient->read_at ?? now()]);

        return back();
    }
}
