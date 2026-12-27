<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Admin\PaymentHistoryController;
use App\Models\BankPayment;
use App\Models\Booking;
use App\Models\Enquiry;
use App\Models\Enrollment;
use App\Models\MessageRecipient;
use App\Models\Order;
use App\Models\Package;
use App\Support\Autoresponder;
use App\Support\Availability;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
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

    public function messages(Request $request): Response|RedirectResponse
    {
        if ($request->user()->isAdmin()) {
            return redirect('/coach');
        }

        [, $email] = $this->mine($request);

        return Inertia::render('student/Messages', [
            'messages' => MessageRecipient::with('message:id,subject,body,created_at')
                ->whereRaw('LOWER(email) = ?', [$email])->latest()->take(100)->get()
                ->map(fn ($r) => [
                    'id' => $r->id,
                    'subject' => $r->message?->subject,
                    'body' => $r->message?->body,
                    'sent_at' => $r->created_at?->toIso8601String(),
                    'read' => $r->read_at !== null,
                ]),
        ]);
    }

    /** Book a lesson without leaving the student space. */
    public function book(Request $request): Response|RedirectResponse
    {
        if ($request->user()->isAdmin()) {
            return redirect('/coach');
        }

        return Inertia::render('student/Book');
    }

    public function bookStore(Request $request): RedirectResponse
    {
        if ($request->user()->isAdmin()) {
            return redirect('/coach');
        }

        $user = $request->user();
        $data = $request->validate([
            'booking_date' => 'required|date|after_or_equal:today',
            'time_slot' => 'required|string|max:50',
            'lesson_type' => 'required|in:free_consultation,trial_lesson,1to1,conversational,business',
            'platform' => 'required|in:zoom,google_meet,whatsapp',
            'english_level' => 'nullable|string|max:50',
            'notes' => 'nullable|string|max:1000',
        ]);

        if (! in_array($data['time_slot'], Availability::openSlots($data['booking_date']), true)) {
            throw ValidationException::withMessages(['time_slot' => 'Sorry, that time was just taken. Please pick another one.']);
        }

        $booking = Booking::create([
            ...$data,
            'student_name' => $user->name,
            'student_email' => $user->email,
            'timezone' => 'UK (GMT)',
            'status' => 'confirmed',
            'meeting_link' => $data['platform'] === 'zoom'
                ? 'https://zoom.us/j/demo-'.rand(100000000, 999999999)
                : 'https://meet.google.com/eng-mama-'.strtolower(bin2hex(random_bytes(2))),
        ]);

        Autoresponder::send('booking_confirmed', $booking->student_email, Autoresponder::bookingVars($booking));
        Autoresponder::toCoach('booking_coach', Autoresponder::bookingVars($booking), $booking->student_email);

        return redirect('/student/calendar?month='.substr($data['booking_date'], 0, 7))->with('success', 'Your lesson is booked. You can see it in your calendar.');
    }

    /** All programs, with what the student already has. */
    public function packages(Request $request): Response|RedirectResponse
    {
        if ($request->user()->isAdmin()) {
            return redirect('/coach');
        }

        [$user, $email] = $this->mine($request);
        $mine = $this->enrollmentsFor($user, $email)->whereIn('status', ['active', 'paused'])->pluck('package_id');

        return Inertia::render('student/Packages', [
            'packages' => Package::where('is_active', true)->orderByDesc('featured')->orderBy('price')->get(['id', 'name', 'slug', 'description', 'features', 'price', 'currency', 'unit', 'featured', 'category'])
                ->map(fn ($p) => [...$p->toArray(), 'enrolled' => $mine->contains($p->id)]),
            'asked' => Enquiry::where('email', $user->email)->where('topic', 'like', 'Program request:%')->where('status', 'new')->pluck('topic')->all(),
        ]);
    }

    /** "I want to join this program": goes to the coach as an enquiry, no leaving the student space. */
    public function requestProgram(Request $request, Package $package): RedirectResponse
    {
        $user = $request->user();
        abort_if($user->isAdmin(), 403);

        $topic = 'Program request: '.$package->name;
        if (! Enquiry::where('email', $user->email)->where('topic', $topic)->where('status', 'new')->exists()) {
            Enquiry::create([
                'name' => $user->name,
                'email' => $user->email,
                'topic' => $topic,
                'message' => "{$user->name} would like to join the program \"{$package->name}\". Sent from the student space.",
                'channel' => 'student',
                'status' => 'new',
            ]);
        }

        return back()->with('success', 'Request sent. Your coach will get back to you soon.');
    }
}
