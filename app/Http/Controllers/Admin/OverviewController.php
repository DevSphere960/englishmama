<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BankPayment;
use App\Models\Booking;
use App\Models\ChatMessage;
use App\Models\Comment;
use App\Models\Enquiry;
use App\Models\HomeworkStudent;
use App\Models\Order;
use App\Models\User;
use App\Support\StudentDirectory;
use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The coach's home page. Everything here is read live from the database:
 * money that came in (PayPal, card and confirmed bank transfers), new students,
 * lessons and enquiries, always "this month" against "last month".
 */
class OverviewController extends Controller
{
    public function index(): Response
    {
        $now = now();
        $today = $now->copy()->startOfDay();
        $month = $now->copy()->startOfMonth();
        $prevMonth = $month->copy()->subMonthNoOverflow();
        $sixAgo = $month->copy()->subMonthsNoOverflow(5);

        /* ---------- Money in: one list of payments, whatever the source ---------- */
        $payments = Order::where('payment_status', 'completed')
            ->where('created_at', '>=', $sixAgo)
            ->get(['id', 'customer_name', 'total', 'currency', 'payment_method', 'created_at'])
            ->map(fn ($o) => [
                'who' => $o->customer_name,
                'source' => $o->payment_method === 'paypal' ? 'paypal' : 'card',
                'amount' => (float) $o->total,
                'currency' => strtoupper($o->currency ?: 'GBP'),
                'date' => $o->created_at,
            ])
            ->concat(
                BankPayment::where('status', 'confirmed')
                    ->where('paid_on', '>=', $sixAgo->toDateString())
                    ->get()
                    ->map(fn ($b) => [
                        'who' => $b->student_name,
                        'source' => 'bank',
                        'amount' => (float) $b->amount,
                        'currency' => strtoupper($b->currency ?: 'GBP'),
                        'date' => Carbon::parse($b->paid_on),
                    ]),
            );

        // The headline currency is the one that earned most (GBP when nothing has been paid yet)
        $currency = $payments->groupBy('currency')->map->sum('amount')->sortDesc()->keys()->first() ?? 'GBP';
        $inCurrency = $payments->where('currency', $currency);

        $sumIn = fn (Collection $list, CarbonInterface $from, CarbonInterface $to) => round(
            (float) $list->filter(fn ($p) => $p['date']->between($from, $to))->sum('amount'),
            2,
        );
        $monthEnd = $month->copy()->endOfMonth();
        $earned = $sumIn($inCurrency, $month, $monthEnd);
        $earnedPrev = $sumIn($inCurrency, $prevMonth, $prevMonth->copy()->endOfMonth());

        $bySource = collect(['paypal', 'card', 'bank'])->mapWithKeys(fn ($s) => [
            $s => $sumIn($inCurrency->where('source', $s), $month, $monthEnd),
        ]);

        // Other currencies earned this month are listed under the headline figure
        $others = $payments->where('currency', '!=', $currency)
            ->filter(fn ($p) => $p['date']->between($month, $monthEnd))
            ->groupBy('currency')->map(fn ($g, $c) => ['currency' => $c, 'amount' => round($g->sum('amount'), 2)])
            ->values();

        // Day by day this month, running total, so the line only ever climbs
        $running = 0.0;
        $daily = collect(range(1, $now->day))->map(function ($day) use ($inCurrency, $month, &$running) {
            $d = $month->copy()->day($day);
            $running += (float) $inCurrency->filter(fn ($p) => $p['date']->isSameDay($d))->sum('amount');

            return ['date' => $d->toDateString(), 'value' => round($running, 2)];
        })->values();

        $months = collect(range(5, 0))->map(fn ($ago) => $month->copy()->subMonthsNoOverflow($ago));
        $earnedMonthly = $months->map(fn ($m) => [
            'label' => $m->format('M'),
            'value' => $sumIn($inCurrency, $m, $m->copy()->endOfMonth()),
        ])->values();

        /* ---------- Students ---------- */
        $students = StudentDirectory::all();

        // A student is "new" in the month we first saw them: sign-up, first booking or first order
        $firstSeen = User::where('role', 'student')->get(['email', 'created_at'])
            ->map(fn ($u) => ['email' => strtolower($u->email), 'at' => $u->created_at])
            ->concat(Booking::get(['student_email', 'created_at'])->filter(fn ($b) => filled($b->student_email))
                ->map(fn ($b) => ['email' => strtolower($b->student_email), 'at' => $b->created_at]))
            ->concat(Order::get(['customer_email', 'created_at'])->filter(fn ($o) => filled($o->customer_email))
                ->map(fn ($o) => ['email' => strtolower($o->customer_email), 'at' => $o->created_at]))
            ->groupBy('email')
            ->map(fn ($g) => $g->min('at'))
            ->filter();
        $newIn = fn (CarbonInterface $from, CarbonInterface $to) => $firstSeen->filter(fn ($at) => $at->between($from, $to))->count();

        /* ---------- Lessons ---------- */
        $lessonsIn = fn (CarbonInterface $from, CarbonInterface $to) => Booking::whereBetween('booking_date', [$from->toDateString(), $to->toDateString()]);
        $bookingsMonth = $lessonsIn($month, $monthEnd)->get(['status', 'lesson_type']);
        $lessonsPrev = $lessonsIn($prevMonth, $prevMonth->copy()->endOfMonth())->where('status', '!=', 'cancelled')->count();

        $upcoming = Booking::whereDate('booking_date', '>=', $today)
            ->whereDate('booking_date', '<=', $today->copy()->addDays(7))
            ->whereIn('status', ['pending', 'confirmed'])
            ->orderBy('booking_date')->orderBy('time_slot')
            ->get();

        /* ---------- Enquiries ---------- */
        $enquiriesMonth = Enquiry::where('created_at', '>=', $month)->count();
        $enquiriesPrev = Enquiry::whereBetween('created_at', [$prevMonth, $prevMonth->copy()->endOfMonth()])->count();
        $enquiriesNew = Enquiry::where('status', 'new')->count();

        /* ---------- What needs the coach today ---------- */
        $noLink = Booking::missingLink()->whereDate('booking_date', '<=', now()->addDays(7)->toDateString())->orderBy('booking_date')->get(['id', 'booking_date']);

        $attention = [
            'links' => $noLink->count(),
            'linksFrom' => $noLink->first()?->booking_date->toDateString(),
            'bookings' => Booking::where('status', 'pending')->count(),
            'enquiries' => $enquiriesNew,
            'bankInvoices' => BankPayment::where('status', 'pending')->count(),
            'chats' => ChatMessage::where('from_coach', false)->whereNull('read_at')->distinct()->count('user_id'),
            'homework' => HomeworkStudent::where('status', 'submitted')->count(),
            'reviews' => Comment::where('is_approved', false)->count(),
        ];

        return Inertia::render('admin/Overview', [
            'monthLabel' => $month->format('F Y'),
            'currency' => $currency,
            'earnings' => [
                'month' => $earned,
                'prev' => $earnedPrev,
                'payments' => $inCurrency->filter(fn ($p) => $p['date']->between($month, $monthEnd))->count(),
                'bySource' => $bySource,
                'others' => $others,
            ],
            'earningsDaily' => $daily,
            'earningsMonthly' => $earnedMonthly,
            'students' => [
                'total' => $students->count(),
                'active' => $students->where('stage', 'active')->count(),
                'newMonth' => $newIn($month, $monthEnd),
                'newPrev' => $newIn($prevMonth, $prevMonth->copy()->endOfMonth()),
            ],
            'studentsMonthly' => $months->map(fn ($m) => [
                'label' => $m->format('M'),
                'value' => $newIn($m, $m->copy()->endOfMonth()),
            ])->values(),
            'lessons' => [
                'month' => $bookingsMonth->where('status', '!=', 'cancelled')->count(),
                'prev' => $lessonsPrev,
                'confirmed' => $bookingsMonth->where('status', 'confirmed')->count(),
                'pending' => $bookingsMonth->where('status', 'pending')->count(),
                'completed' => $bookingsMonth->where('status', 'completed')->count(),
                'cancelled' => $bookingsMonth->where('status', 'cancelled')->count(),
                'group' => $bookingsMonth->where('status', '!=', 'cancelled')->where('lesson_type', 'group')->count(),
            ],
            'enquiries' => [
                'month' => $enquiriesMonth,
                'prev' => $enquiriesPrev,
                'new' => $enquiriesNew,
            ],
            'attention' => $attention,
            'today' => $upcoming->filter(fn ($b) => $b->booking_date->isSameDay($today))->values(),
            'upcoming' => $upcoming->reject(fn ($b) => $b->booking_date->isSameDay($today))->take(6)->values(),
            'recentEnquiries' => Enquiry::latest()->take(5)->get(['id', 'name', 'topic', 'message', 'status', 'created_at']),
            'recentPayments' => $payments->sortByDesc('date')->take(6)->map(fn ($p) => [
                ...$p,
                'date' => $p['date']->toDateString(),
            ])->values(),
        ]);
    }
}
