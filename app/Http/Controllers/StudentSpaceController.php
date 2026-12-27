<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Admin\PaymentHistoryController;
use App\Models\BankPayment;
use App\Models\Booking;
use App\Models\Enrollment;
use App\Models\Order;
use App\Models\Package;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** The student's own pages: programs, calendar and payments. Everything is read-only except the invoice upload. */
class StudentSpaceController extends Controller
{
    private function mine(Request $request): array
    {
        $user = $request->user();

        return [$user, strtolower($user->email)];
    }

    private function enrollmentsFor($user, string $email)
    {
        return Enrollment::with('package:id,name,slug,description,features,price,currency,unit')
            ->where(fn ($q) => $q->where('user_id', $user->id)->orWhereRaw('LOWER(student_email) = ?', [$email]))
            ->latest()->get();
    }

    public function programs(Request $request): Response|RedirectResponse
    {
        if ($request->user()->isAdmin()) {
            return redirect('/coach');
        }

        [$user, $email] = $this->mine($request);
        $enrollments = $this->enrollmentsFor($user, $email);
        $taken = $enrollments->whereIn('status', ['active', 'paused'])->pluck('package_id');

        return Inertia::render('student/Programs', [
            'enrollments' => $enrollments,
            'more' => Package::where('is_active', true)->whereNotIn('id', $taken)->orderByDesc('featured')->take(3)
                ->get(['id', 'name', 'slug', 'description', 'price', 'currency', 'unit']),
        ]);
    }

    public function calendar(Request $request): Response|RedirectResponse
    {
        if ($request->user()->isAdmin()) {
            return redirect('/coach');
        }

        [$user, $email] = $this->mine($request);

        $month = $request->query('month');
        $first = ($month && preg_match('/^\d{4}-\d{2}$/', $month) ? Carbon::createFromFormat('Y-m-d', $month.'-01') : now())->startOfMonth();
        $from = $first->copy()->startOfWeek(Carbon::MONDAY);
        $to = $first->copy()->endOfMonth()->endOfWeek(Carbon::SUNDAY);

        // The programs this student is part of: their group classes show up here too
        $programIds = $this->enrollmentsFor($user, $email)->whereIn('status', ['active', 'paused'])->pluck('package_id');

        $events = Booking::whereDate('booking_date', '>=', $from->toDateString())
            ->whereDate('booking_date', '<=', $to->toDateString())
            ->where('status', '!=', 'cancelled')
            ->where(function ($q) use ($email, $programIds) {
                $q->whereRaw('LOWER(student_email) = ?', [$email]);
                if ($programIds->isNotEmpty()) {
                    $q->orWhere(fn ($g) => $g->where('lesson_type', 'group')->whereIn('package_id', $programIds));
                }
            })
            ->orderBy('booking_date')->orderBy('time_slot')
            // Only what the student needs: never the coach's private notes or other people's details
            ->get(['id', 'student_name', 'booking_date', 'time_slot', 'lesson_type', 'platform', 'meeting_link', 'status', 'package_id'])
            ->map(fn ($b) => [
                'id' => $b->id,
                'title' => $b->lesson_type === 'group' ? ($b->student_name ?: 'Group class') : null,
                'date' => $b->booking_date->toDateString(),
                'time_slot' => $b->time_slot,
                'lesson_type' => $b->lesson_type,
                'platform' => $b->platform,
                'meeting_link' => $b->meeting_link,
                'status' => $b->status,
                'group' => $b->lesson_type === 'group',
            ]);

        return Inertia::render('student/Calendar', [
            'month' => $first->format('Y-m'),
            'from' => $from->toDateString(),
            'to' => $to->toDateString(),
            'events' => $events,
        ]);
    }

    public function payments(Request $request): Response|RedirectResponse
    {
        if ($request->user()->isAdmin()) {
            return redirect('/coach');
        }

        [$user, $email] = $this->mine($request);

        $orders = Order::where(fn ($q) => $q->where('user_id', $user->id)->orWhereRaw('LOWER(customer_email) = ?', [$email]))
            ->latest()->get(['id', 'order_number', 'payment_method', 'transaction_id', 'items', 'subtotal', 'discount', 'coupon_code', 'total', 'currency', 'payment_status', 'created_at']);

        $bank = BankPayment::with('package:id,name')
            ->where(fn ($q) => $q->where('user_id', $user->id)->orWhereRaw('LOWER(student_email) = ?', [$email]))
            ->latest('paid_on')->latest('id')->get();

        $completed = $orders->where('payment_status', 'completed');

        return Inertia::render('student/Payments', [
            'orders' => $orders,
            'bank' => $bank,
            'totals' => [
                'online' => $completed->groupBy('currency')->map(fn ($g) => round((float) $g->sum('total'), 2)),
                'bank' => $bank->where('status', 'confirmed')->groupBy('currency')->map(fn ($g) => round((float) $g->sum('amount'), 2)),
                'waiting' => $bank->where('status', 'pending')->count(),
            ],
            'packages' => Package::where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'currencies' => PaymentHistoryController::CURRENCIES,
        ]);
    }
}
