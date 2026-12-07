<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BookingsController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->query('status');
        $when = $request->query('when', 'upcoming');
        $q = trim((string) $request->query('q', ''));
        $today = now()->toDateString();

        $bookings = Booking::query()
            ->when(in_array($status, ['pending', 'confirmed', 'completed', 'cancelled'], true), fn ($b) => $b->where('status', $status))
            ->when($when === 'upcoming', fn ($b) => $b->whereDate('booking_date', '>=', $today)->orderBy('booking_date')->orderBy('time_slot'))
            ->when($when === 'past', fn ($b) => $b->whereDate('booking_date', '<', $today)->orderByDesc('booking_date'))
            ->when($when === 'all', fn ($b) => $b->orderByDesc('booking_date'))
            ->when($q !== '', fn ($b) => $b->where(fn ($w) => $w
                ->where('student_name', 'like', "%{$q}%")
                ->orWhere('student_email', 'like', "%{$q}%")
                ->orWhere('student_phone', 'like', "%{$q}%")))
            ->limit(300)
            ->get();

        return Inertia::render('admin/Bookings', [
            'bookings' => $bookings,
            'filters' => ['status' => $status, 'when' => $when, 'q' => $q],
            'counts' => Booking::selectRaw('status, count(*) as n')->groupBy('status')->pluck('n', 'status'),
        ]);
    }
}
