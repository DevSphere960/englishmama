<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Comment;
use App\Models\Order;
use App\Support\StudentDirectory;
use Inertia\Inertia;
use Inertia\Response;

class OverviewController extends Controller
{
    public function index(): Response
    {
        $today = now()->startOfDay();
        $paid = Order::where('payment_status', 'completed');

        $revenue30 = (float) (clone $paid)->where('created_at', '>=', now()->subDays(30))->sum('total');
        $revenuePrev30 = (float) (clone $paid)->whereBetween('created_at', [now()->subDays(60), now()->subDays(30)])->sum('total');

        // Daily revenue for the last 30 days (sparkline)
        $daily = (clone $paid)->where('created_at', '>=', now()->subDays(29)->startOfDay())->get(['total', 'created_at'])
            ->groupBy(fn ($o) => $o->created_at->toDateString());
        $trend = collect(range(29, 0))->map(function ($ago) use ($daily) {
            $d = now()->subDays($ago)->toDateString();

            return ['date' => $d, 'value' => round((float) ($daily->get($d)?->sum('total') ?? 0), 2)];
        })->values();

        $upcoming = Booking::whereDate('booking_date', '>=', $today)
            ->whereDate('booking_date', '<=', $today->copy()->addDays(7))
            ->whereIn('status', ['pending', 'confirmed'])
            ->orderBy('booking_date')->orderBy('time_slot')
            ->get();

        $students = StudentDirectory::all();

        return Inertia::render('admin/Overview', [
            'kpis' => [
                'revenue30' => round($revenue30, 2),
                'revenuePrev30' => round($revenuePrev30, 2),
                'lessonsThisWeek' => Booking::whereBetween('booking_date', [now()->startOfWeek(), now()->endOfWeek()])->where('status', '!=', 'cancelled')->count(),
                'pendingBookings' => Booking::where('status', 'pending')->count(),
                'activeStudents' => $students->where('stage', 'active')->count(),
                'newLeads' => $students->where('stage', 'lead')->count(),
                'pendingReviews' => Comment::where('is_approved', false)->count(),
            ],
            'trend' => $trend,
            'today' => $upcoming->filter(fn ($b) => $b->booking_date->isSameDay($today))->values(),
            'upcoming' => $upcoming->reject(fn ($b) => $b->booking_date->isSameDay($today))->take(8)->values(),
            'recentOrders' => Order::latest()->take(5)->get(),
            'recentStudents' => $students->take(5)->values(),
        ]);
    }
}
