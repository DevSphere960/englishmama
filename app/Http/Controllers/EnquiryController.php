<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Enquiry;
use App\Support\Autoresponder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EnquiryController extends Controller
{
    /** Public contact form: save the enquiry, then the page still opens email / WhatsApp. */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'email' => 'required|email|max:150',
            'phone' => 'nullable|string|max:40',
            'topic' => 'nullable|string|in:lessons,business,other',
            'message' => 'required|string|max:3000',
            'channel' => 'nullable|string|in:email,whatsapp',
        ]);

        Enquiry::create([...$validated, 'topic' => $validated['topic'] ?? 'lessons', 'channel' => $validated['channel'] ?? 'email']);

        $vars = [
            'name' => $validated['name'], 'email' => $validated['email'], 'phone' => $validated['phone'] ?? '-',
            'topic' => ucfirst($validated['topic'] ?? 'lessons'), 'message' => $validated['message'],
        ];
        Autoresponder::send('enquiry_received', $validated['email'], $vars);
        Autoresponder::toCoach('enquiry_coach', $vars, $validated['email']);

        return response()->json(['success' => true]);
    }

    /** Coach dashboard: review enquiries. */
    public function index(Request $request): Response
    {
        $status = in_array($request->query('status'), ['new', 'replied', 'closed'], true) ? $request->query('status') : null;

        $enquiries = Enquiry::when($status, fn ($q) => $q->where('status', $status))->latest()->limit(300)->get();

        // The lesson (if any) the coach booked from each enquiry, so the inbox can say so
        $lessons = Booking::whereIn('enquiry_id', $enquiries->pluck('id'))
            ->where('status', '!=', 'cancelled')->orderBy('booking_date')->get()->groupBy('enquiry_id');

        return Inertia::render('admin/Enquiries', [
            'enquiries' => $enquiries->map(fn ($e) => [
                ...$e->toArray(),
                'lesson' => ($l = $lessons->get($e->id)?->first())
                    ? ['id' => $l->id, 'date' => $l->booking_date->toDateString(), 'time_slot' => $l->time_slot, 'status' => $l->status, 'count' => $lessons->get($e->id)->count()]
                    : null,
            ]),
            'counts' => Enquiry::selectRaw('status, count(*) as n')->groupBy('status')->pluck('n', 'status'),
            'filters' => ['status' => $status],
        ]);
    }

    public function update(Request $request, Enquiry $enquiry): RedirectResponse
    {
        $enquiry->update($request->validate(['status' => 'required|in:new,replied,closed']));

        return back()->with('success', 'Enquiry updated.');
    }

    public function destroy(Enquiry $enquiry): RedirectResponse
    {
        $enquiry->delete();

        return back()->with('success', 'Enquiry deleted.');
    }
}
