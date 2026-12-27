<?php

namespace App\Http\Controllers;

use App\Models\BankPayment;
use App\Models\Booking;
use App\Models\Coupon;
use App\Models\Enrollment;
use App\Models\LearningMaterial;
use App\Models\MessageRecipient;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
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

        $mine = fn ($q, string $column) => $q->where(fn ($w) => $w->where('user_id', $user->id)->orWhereRaw("LOWER({$column}) = ?", [$email]));

        $orders = $mine(Order::query(), 'customer_email')->where('payment_status', 'completed')->latest()->get();
        $ownedPdfs = $orders->flatMap(fn (Order $o) => collect($o->items ?? [])->pluck('id'))
            ->filter(fn ($id) => is_string($id) && str_starts_with($id, 'mat-'))
            ->map(fn ($id) => (int) substr($id, 4));
        $lastBank = $mine(BankPayment::query(), 'student_email')->latest('paid_on')->latest('id')->first();
        $messages = MessageRecipient::with('message:id,subject,body')->whereRaw('LOWER(email) = ?', [$email]);

        return Inertia::render('StudentDashboard', [
            'student' => ['name' => $user->name],
            'upcoming' => Booking::forStudent($user)->whereDate('booking_date', '>=', now()->toDateString())
                ->orderBy('booking_date')->orderBy('time_slot')->take(5)->get()
                ->map(fn (Booking $b) => $b->forStudentView()),
            'enrollments' => $mine(Enrollment::with('package:id,name'), 'student_email')
                ->whereIn('status', ['active', 'paused'])->latest()->take(3)->get(),
            'messages' => $messages->latest()->take(3)->get()->map(fn ($r) => [
                'id' => $r->id,
                'subject' => $r->message?->subject,
                'body' => Str::limit((string) $r->message?->body, 110),
                'sent_at' => $r->created_at?->toIso8601String(),
                'read' => $r->read_at !== null,
            ]),
            'payments' => [
                'lastOnline' => $orders->first()?->only(['total', 'currency', 'created_at']),
                'lastBank' => $lastBank?->only(['amount', 'currency', 'paid_on', 'status']),
            ],
            // PDFs the student bought first, then a few free ones
            'files' => LearningMaterial::where('is_active', true)->whereNotNull('file_url')->where('file_url', '!=', '')
                ->where(fn ($q) => $q->whereIn('id', $ownedPdfs)->orWhere('price', 0)->orWhereNull('price'))
                ->get(['id', 'slug', 'title', 'title_pl', 'level'])
                ->map(fn ($m) => [...$m->only(['id', 'slug', 'title', 'title_pl', 'level']), 'owned' => $ownedPdfs->contains($m->id)])
                ->sortByDesc('owned')->take(4)->values(),
            'offers' => Coupon::offersFor($user->email)->map(fn (Coupon $c) => [
                'code' => $c->code,
                'label' => $c->label(),
                'text' => $c->offer_text,
                'min_total' => $c->min_total !== null ? (float) $c->min_total : null,
                'expires_at' => $c->expires_at?->toDateString(),
                'once' => $c->once_per_customer,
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
