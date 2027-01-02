<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BankPayment;
use App\Models\BlockedSlot;
use App\Models\Booking;
use App\Models\CalendarNote;
use App\Models\Enquiry;
use App\Models\Package;
use App\Support\Autoresponder;
use App\Support\Availability;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CalendarController extends Controller
{
    public function index(Request $request): Response
    {
        $view = $request->query('view') === 'month' ? 'month' : 'week';

        try {
            $anchor = Carbon::parse($request->query('date', now()->toDateString()))->startOfDay();
        } catch (\Throwable) {
            $anchor = now()->startOfDay();
        }

        // Month view shows whole weeks (Mon–Sun) around the month
        [$from, $to] = $view === 'month'
            ? [$anchor->copy()->startOfMonth()->startOfWeek(), $anchor->copy()->endOfMonth()->endOfWeek()]
            : [$anchor->copy()->startOfWeek(), $anchor->copy()->endOfWeek()];

        // Coming from an enquiry: pre-fill the "Add a lesson" form with that person
        $fromEnquiry = $request->filled('enquiry')
            ? Enquiry::find($request->integer('enquiry'))?->only(['id', 'name', 'email', 'phone', 'topic', 'message'])
            : null;

        return Inertia::render('admin/Calendar', [
            'fromEnquiry' => $fromEnquiry,
            'view' => $view,
            'anchor' => $anchor->toDateString(),
            'from' => $from->toDateString(),
            'to' => $to->toDateString(),
            'bookings' => Booking::whereDate('booking_date', '>=', $from->toDateString())
                ->whereDate('booking_date', '<=', $to->toDateString())
                ->orderBy('booking_date')->orderBy('time_slot')->get(),
            'blocked' => BlockedSlot::whereDate('date', '>=', $from->toDateString())
                ->whereDate('date', '<=', $to->toDateString())->orderBy('date')->get(),
            'notes' => CalendarNote::whereDate('date', '>=', $from->toDateString())
                ->whereDate('date', '<=', $to->toDateString())->get(),
            'upcomingTimeOff' => BlockedSlot::whereDate('date', '>=', now()->toDateString())->orderBy('date')->take(20)->get(),
            'attention' => [
                'waiting' => Booking::where('status', 'pending')->whereDate('booking_date', '>=', now()->toDateString())
                    ->orderBy('booking_date')->orderBy('time_slot')->take(12)
                    ->get(['id', 'student_name', 'student_email', 'booking_date', 'time_slot', 'lesson_type']),
                'waitingTotal' => Booking::where('status', 'pending')->whereDate('booking_date', '>=', now()->toDateString())->count(),
                'enquiries' => Enquiry::where('status', 'new')->count(),
                'bankInvoices' => BankPayment::where('status', 'pending')->count(),
            ],
            'packages' => Package::orderBy('name')->get(['id', 'name']),
            'slots' => Availability::grid(),
            'weekly' => Availability::weekly(),
        ]);
    }

    /** Coach adds a lesson by hand (phone / WhatsApp bookings). */
    public function store(Request $request): RedirectResponse
    {
        $isGroup = $request->input('lesson_type') === 'group';

        $validated = $request->validate([
            'student_name' => ($isGroup ? 'nullable' : 'required').'|string|max:100',
            'student_email' => ($isGroup ? 'nullable' : 'required').'|email|max:150',
            'group_size' => 'nullable|integer|min:1|max:500',
            'package_id' => 'nullable|integer|exists:packages,id',
            'enquiry_id' => 'nullable|integer|exists:enquiries,id',
            'student_phone' => 'nullable|string|max:40',
            'booking_date' => 'required|date',
            'time_slot' => ['required', 'string', Availability::rule()],
            'lesson_type' => 'required|string|max:50',
            'platform' => 'required|string|in:zoom,google_meet,whatsapp',
            'english_level' => 'nullable|string|max:50',
            'meeting_link' => 'nullable|string|max:255',
            'notes' => 'nullable|string|max:1000',
            'repeat_weeks' => 'nullable|integer|min:0|max:26', // extra weekly copies of this lesson
        ]);
        $repeat = (int) ($validated['repeat_weeks'] ?? 0);
        unset($validated['repeat_weeks']);

        if ($problem = $this->slotProblem($validated['booking_date'], $validated['time_slot'], $isGroup)) {
            return back()->withErrors(['time_slot' => $problem])->withInput();
        }

        if ($isGroup && blank($validated['student_name'] ?? null)) {
            $validated['student_name'] = 'Group class';
        }

        $booking = Booking::create([
            ...$validated,
            'english_level' => $validated['english_level'] ?? 'Intermediate (B1-B2)',
            'timezone' => 'UK (GMT)',
            'status' => 'confirmed',
        ]);

        if (! empty($booking->student_email)) {
            Autoresponder::send('booking_confirmed', $booking->student_email, Autoresponder::bookingVars($booking));
        }

        // A lesson booked from an enquiry means the person has been answered
        if (! empty($validated['enquiry_id'])) {
            Enquiry::where('id', $validated['enquiry_id'])->where('status', 'new')->update(['status' => 'replied']);
        }

        // Every week at the same time: add the copies, skipping any week that is taken or marked as time off
        $added = 1;
        $skipped = [];
        for ($week = 1; $week <= $repeat; $week++) {
            $date = Carbon::parse($validated['booking_date'])->addWeeks($week)->toDateString();
            if ($this->slotProblem($date, $validated['time_slot'], $isGroup)) {
                $skipped[] = Carbon::parse($date)->format('j M');

                continue;
            }
            Booking::create([...$validated, 'booking_date' => $date, 'english_level' => $booking->english_level, 'timezone' => 'UK (GMT)', 'status' => 'confirmed']);
            $added++;
        }

        if ($repeat === 0) {
            return back()->with('success', 'Lesson added to the calendar.');
        }

        return back()->with('success', "{$added} weekly lessons added to the calendar.".($skipped ? ' Skipped (time already taken or off): '.implode(', ', $skipped).'.' : ''));
    }

    /** Bring a cancelled lesson back, if its time is still free. */
    public function restore(Booking $booking): RedirectResponse
    {
        abort_unless($booking->status === 'cancelled', 404);

        $problem = $this->slotProblem($booking->booking_date->toDateString(), $booking->time_slot, $booking->lesson_type === 'group', $booking->id);
        if ($problem) {
            return back()->withErrors(['restore' => 'This lesson could not be restored. '.$problem]);
        }

        $booking->update(['status' => 'confirmed']);
        if ($booking->student_email) {
            Autoresponder::send('booking_confirmed', $booking->student_email, Autoresponder::bookingVars($booking));
        }

        return back()->with('success', 'Lesson restored and confirmed.');
    }

    /** Why a lesson can't go in this slot (already taken, or marked as time off), or null if it is free. */
    private function slotProblem(string $date, string $slot, bool $isGroup, ?int $ignoreId = null): ?string
    {
        $blocked = BlockedSlot::whereDate('date', $date)->get()
            ->contains(fn ($b) => $b->time_slot === null || Availability::overlaps($b->time_slot, $slot));
        if ($blocked) {
            return 'This time is marked as time off. Remove the time off first, or pick another time.';
        }

        if ($isGroup) {
            return null; // group classes may share a time
        }

        $taken = Booking::when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
            ->whereDate('booking_date', $date)
            ->where('status', '!=', 'cancelled')
            ->pluck('time_slot')
            ->contains(fn ($t) => Availability::overlaps($t, $slot));

        return $taken ? 'Another lesson is already booked at that time. Pick a different time.' : null;
    }

    /** Coach edits every detail of an existing lesson. */
    public function update(Request $request, Booking $booking): RedirectResponse
    {
        $isGroup = $request->input('lesson_type') === 'group';

        $validated = $request->validate([
            'student_name' => ($isGroup ? 'nullable' : 'required').'|string|max:100',
            'student_email' => ($isGroup ? 'nullable' : 'required').'|email|max:150',
            'student_phone' => 'nullable|string|max:40',
            'group_size' => 'nullable|integer|min:1|max:500',
            'package_id' => 'nullable|integer|exists:packages,id',
            'booking_date' => 'required|date',
            'time_slot' => ['required', 'string', Availability::rule()],
            'lesson_type' => 'required|string|max:50',
            'platform' => 'required|string|in:zoom,google_meet,whatsapp',
            'english_level' => 'nullable|string|max:50',
            'meeting_link' => 'nullable|string|max:255',
            'notes' => 'nullable|string|max:1000',
        ]);

        if ($problem = $this->slotProblem($validated['booking_date'], $validated['time_slot'], $isGroup, $booking->id)) {
            return back()->withErrors(['time_slot' => $problem]);
        }

        if ($isGroup) {
            $validated['student_name'] = filled($validated['student_name'] ?? null) ? $validated['student_name'] : 'Group class';
        } else {
            $validated['group_size'] = null;
            $validated['package_id'] = null;
        }
        $validated['english_level'] = $validated['english_level'] ?? $booking->english_level;

        $oldWhen = $booking->booking_date->format('l, j F Y').', '.$booking->time_slot;
        $moved = $booking->booking_date->toDateString() !== Carbon::parse($validated['booking_date'])->toDateString()
            || $booking->time_slot !== $validated['time_slot'];

        $oldLink = $booking->meeting_link;
        $booking->update($validated);

        if (! $moved && Autoresponder::lessonLink($booking, $oldLink)) {
            return back()->with('success', 'Lesson updated. The student was sent the meeting link.');
        }

        if ($moved && $booking->status !== 'cancelled' && $booking->student_email) {
            Autoresponder::send('booking_changed', $booking->student_email, Autoresponder::bookingVars($booking->fresh(), $oldWhen));
        }

        return back()->with('success', $moved && $booking->student_email ? 'Lesson updated. The student was told about the new time.' : 'Lesson updated.');
    }

    public function updateWeekly(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'weekly' => 'required|array',
            'weekly.*' => 'array',
            'weekly.*.*' => ['string', Rule::in(Availability::grid())],
        ]);

        Availability::saveWeekly($validated['weekly']);

        return back()->with('success', 'Weekly availability saved.');
    }

    public function block(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'until' => 'nullable|date|after_or_equal:date',
            'time_slot' => ['nullable', 'string', Availability::rule()],
            'reason' => 'nullable|string|max:120',
        ]);

        // A date range blocks whole days; a single slot only applies to one day
        $start = Carbon::parse($validated['date']);
        $end = empty($validated['time_slot']) && ! empty($validated['until']) ? Carbon::parse($validated['until']) : $start->copy();

        $slot = $validated['time_slot'] ?? null;

        for ($d = $start->copy(); $d->lte($end) && $start->diffInDays($d) < 92; $d->addDay()) {
            $exists = BlockedSlot::whereDate('date', $d->toDateString())
                ->where(fn ($q) => $slot === null ? $q->whereNull('time_slot') : $q->where('time_slot', $slot))
                ->exists();

            if (! $exists) {
                BlockedSlot::create(['date' => $d->toDateString(), 'time_slot' => $slot, 'reason' => $validated['reason'] ?? null]);
            }
        }

        return back()->with('success', 'Time off saved. Students can no longer book it.');
    }

    /** Pin (or clear) a note on a whole day (no time_slot) or on a single slot. */
    public function saveNote(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'date' => 'required|date',
            'time_slot' => ['nullable', 'string', Availability::rule()],
            'body' => 'nullable|string|max:1000',
        ]);

        $date = Carbon::parse($validated['date'])->toDateString();
        $slot = $validated['time_slot'] ?? null;
        $body = trim((string) ($validated['body'] ?? ''));

        $query = CalendarNote::whereDate('date', $date)
            ->where(fn ($q) => $slot === null ? $q->whereNull('time_slot') : $q->where('time_slot', $slot));

        if ($body === '') {
            $query->delete();
        } elseif ($note = $query->first()) {
            $note->update(['body' => $body]);
        } else {
            CalendarNote::create(['date' => $date, 'time_slot' => $slot, 'body' => $body]);
        }

        return back();
    }

    public function updateBlock(Request $request, BlockedSlot $blocked): RedirectResponse
    {
        $validated = $request->validate(['reason' => 'nullable|string|max:120']);

        $blocked->update(['reason' => $validated['reason'] ?: null]);

        return back();
    }

    public function unblock(BlockedSlot $blocked): RedirectResponse
    {
        $blocked->delete();

        return back()->with('success', 'Time off removed.');
    }
}
