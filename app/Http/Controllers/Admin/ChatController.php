<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ChatMessage;
use App\Models\User;
use App\Support\Chat;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

/** The coach's side of the private chats with students. */
class ChatController extends Controller
{
    public function index(Request $request): Response
    {
        $students = User::where('role', 'student')->orderBy('name')->get(['id', 'name', 'email', 'avatar']);
        $last = ChatMessage::whereIn('id', ChatMessage::selectRaw('MAX(id)')->groupBy('user_id'))->get()->keyBy('user_id');
        $unread = ChatMessage::where('from_coach', false)->whereNull('read_at')
            ->selectRaw('user_id, COUNT(*) as n')->groupBy('user_id')->pluck('n', 'user_id');

        $threads = $students->filter(fn ($s) => $last->has($s->id))
            ->map(fn ($s) => [
                ...$s->only(['id', 'name', 'email', 'avatar']),
                'last' => Str::limit($last[$s->id]->body, 70),
                'lastMine' => $last[$s->id]->from_coach,
                'lastId' => $last[$s->id]->id,
                'at' => $last[$s->id]->created_at->toIso8601String(),
                'unread' => (int) ($unread[$s->id] ?? 0),
            ])->sortByDesc('lastId')->values();

        $current = $request->filled('student') ? $students->firstWhere('id', (int) $request->query('student')) : null;

        return Inertia::render('admin/Chat', [
            'threads' => $threads,
            'students' => $students->map(fn ($s) => $s->only(['id', 'name', 'email']))->values(),
            'current' => $current?->only(['id', 'name', 'email', 'avatar']),
            'messages' => $current ? Chat::thread($current, true) : [],
        ]);
    }

    public function store(Request $request, User $student): RedirectResponse
    {
        abort_if($student->isAdmin(), 404);
        $data = $request->validate(['body' => 'required|string|max:3000']);
        Chat::post($student, trim($data['body']), true);

        return back();
    }

    public function read(User $student): RedirectResponse
    {
        abort_if($student->isAdmin(), 404);
        Chat::markRead($student, true);

        return back();
    }
}
