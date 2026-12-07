<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Mail\CoachMessage;
use App\Models\Message;
use App\Support\StudentDirectory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;

class MessagesController extends Controller
{
    public const AUDIENCES = [
        'one' => 'One student',
        'all' => 'All students',
        'active' => 'Active students',
        'leads' => 'Leads (not started yet)',
        'upcoming' => 'Students with an upcoming lesson',
    ];

    public function index(Request $request): Response
    {
        $students = StudentDirectory::all();

        return Inertia::render('admin/Messages', [
            'messages' => Message::withCount(['recipients', 'recipients as read_count' => fn ($q) => $q->whereNotNull('read_at')])
                ->latest()->take(50)->get(),
            'audiences' => collect(self::AUDIENCES)->map(fn ($label, $key) => [
                'id' => $key,
                'label' => $label,
                'count' => $key === 'one' ? 1 : $this->recipients($key, $students)->count(),
            ])->values(),
            'students' => $students->map(fn ($s) => ['email' => $s['email'], 'name' => $s['name']])->values(),
            'preselect' => $request->query('to'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'audience' => 'required|in:'.implode(',', array_keys(self::AUDIENCES)),
            'email' => 'required_if:audience,one|nullable|email',
            'subject' => 'required|string|max:150',
            'body' => 'required|string|max:5000',
            'send_email' => 'boolean',
        ]);

        $students = StudentDirectory::all();
        $recipients = $validated['audience'] === 'one'
            ? $students->where('email', strtolower($validated['email']))
            : $this->recipients($validated['audience'], $students);

        if ($recipients->isEmpty()) {
            return back()->withErrors(['audience' => 'No students match this audience yet.']);
        }

        $message = Message::create([
            'subject' => $validated['subject'],
            'body' => $validated['body'],
            'audience' => $validated['audience'],
            'sender_id' => $request->user()->id,
            'recipients_count' => $recipients->count(),
        ]);

        $failed = 0;
        foreach ($recipients as $s) {
            $message->recipients()->create(['email' => $s['email'], 'name' => $s['name']]);

            if ($validated['send_email'] ?? true) {
                try {
                    Mail::to($s['email'], $s['name'])->send(new CoachMessage($validated['subject'], $validated['body'], explode(' ', $s['name'])[0]));
                } catch (\Throwable $e) {
                    $failed++;
                    Log::warning('Coach message email failed', ['email' => $s['email'], 'error' => $e->getMessage()]);
                }
            }
        }

        $sent = $recipients->count();

        return back()->with('success', $failed
            ? "Saved for {$sent} students; {$failed} emails could not be sent (they will still see it in their dashboard)."
            : "Message sent to {$sent} ".($sent === 1 ? 'student' : 'students').'.');
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $students
     * @return Collection<int, array<string, mixed>>
     */
    private function recipients(string $audience, Collection $students): Collection
    {
        return $students
            ->filter(fn (array $s): bool => match ($audience) {
                'active' => $s['stage'] === 'active',
                'leads' => $s['stage'] === 'lead',
                'upcoming' => $s['next_lesson'] !== null,
                default => true,
            })
            ->values();
    }
}
