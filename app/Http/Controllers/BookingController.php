<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Support\Autoresponder;
use App\Support\Availability;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'student_name' => 'required|string|max:100',
            'student_email' => 'required|email|max:150',
            'student_phone' => 'nullable|string|max:40',
            'booking_date' => 'required|date|after_or_equal:today',
            'time_slot' => 'required|string|max:50',
            'timezone' => 'nullable|string|max:50',
            'lesson_type' => 'required|string|max:50',
            'platform' => 'required|string|in:zoom,google_meet,whatsapp',
            'english_level' => 'nullable|string|max:50',
            'notes' => 'nullable|string|max:1000',
        ]);

        // The slot must still be open (weekly availability, time off, other bookings)
        if (! in_array($validated['time_slot'], Availability::openSlots($validated['booking_date']), true)) {
            return response()->json([
                'success' => false,
                'message' => 'Sorry, that time is no longer available. Please pick another slot.',
                'errors' => ['time_slot' => ['That time is no longer available.']],
            ], 422);
        }

        $booking = Booking::create([
            ...$validated,
            'user_id' => $request->user()?->id,
            'status' => 'confirmed',
            'meeting_link' => $validated['platform'] === 'zoom'
                ? 'https://zoom.us/j/demo-'.rand(100000000, 999999999)
                : 'https://meet.google.com/eng-mama-'.strtolower(bin2hex(random_bytes(2))),
        ]);

        Autoresponder::send('booking_confirmed', $booking->student_email, Autoresponder::bookingVars($booking));
        Autoresponder::toCoach('booking_coach', Autoresponder::bookingVars($booking), $booking->student_email);

        return response()->json([
            'success' => true,
            'message' => 'Consultation booked successfully! Check your email for the meeting link.',
            'booking' => $booking,
        ]);
    }

    public function availableSlots(Request $request): JsonResponse
    {
        $date = $request->query('date', now()->format('Y-m-d'));

        try {
            $available = Availability::openSlots($date);
        } catch (\Throwable) {
            $available = [];
        }

        return response()->json([
            'date' => $date,
            'slots' => $available,
        ]);
    }
}
