<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use Illuminate\Http\Request;

class BookingController extends Controller
{
    public function store(Request $request)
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

        $booking = Booking::create([
            ...$validated,
            'status' => 'confirmed',
            'meeting_link' => $validated['platform'] === 'zoom' 
                ? 'https://zoom.us/j/demo-' . rand(100000000, 999999999) 
                : 'https://meet.google.com/eng-mama-' . strtolower(bin2hex(random_bytes(2))),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Consultation booked successfully! Check your email for the meeting link.',
            'booking' => $booking,
        ]);
    }

    public function availableSlots(Request $request)
    {
        $date = $request->query('date', now()->format('Y-m-d'));
        
        $allSlots = [
            '09:00 - 09:30',
            '10:00 - 10:30',
            '11:30 - 12:00',
            '13:00 - 13:30',
            '14:00 - 14:30',
            '15:30 - 16:00',
            '17:00 - 17:30',
            '18:30 - 19:00',
            '19:30 - 20:00',
        ];

        // Fetch already booked slots for this date
        $booked = Booking::where('booking_date', $date)
            ->whereIn('status', ['confirmed', 'pending'])
            ->pluck('time_slot')
            ->toArray();

        $available = array_values(array_diff($allSlots, $booked));

        return response()->json([
            'date' => $date,
            'slots' => $available,
        ]);
    }
}
