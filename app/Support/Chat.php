<?php

namespace App\Support;

use App\Models\ChatMessage;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/** The private conversation between one student and the coach. */
class Chat
{
    /** @return Collection<int, array{id: int, mine: bool, body: string, at: string, read: bool}> the latest 100, oldest first */
    public static function thread(User $student, bool $asCoach): Collection
    {
        return ChatMessage::where('user_id', $student->id)->latest('id')->take(100)->get()->reverse()->values()
            ->map(fn (ChatMessage $m) => [
                'id' => $m->id,
                'mine' => $m->from_coach === $asCoach,
                'body' => $m->body,
                'at' => $m->created_at->toIso8601String(),
                'read' => $m->read_at !== null,
            ]);
    }

    public static function post(User $student, string $body, bool $fromCoach): ChatMessage
    {
        // One email per batch of unread messages, so a quick chat does not flood the inbox
        $alreadyWaiting = self::unread($student->id, $fromCoach) > 0;

        $message = ChatMessage::create(['user_id' => $student->id, 'from_coach' => $fromCoach, 'body' => $body]);

        if (! $alreadyWaiting) {
            $vars = ['name' => $student->name, 'email' => $student->email, 'message' => Str::limit($body, 400)];
            $fromCoach
                ? Autoresponder::send('chat_student', $student->email, $vars)
                : Autoresponder::toCoach('chat_coach', $vars, $student->email);
        }

        return $message;
    }

    /** Unread messages in one conversation, written by the coach ($fromCoach) or by the student. */
    public static function unread(int $studentId, bool $fromCoach): int
    {
        return ChatMessage::where('user_id', $studentId)->where('from_coach', $fromCoach)->whereNull('read_at')->count();
    }

    public static function markRead(User $student, bool $asCoach): void
    {
        ChatMessage::where('user_id', $student->id)->where('from_coach', ! $asCoach)->whereNull('read_at')->update(['read_at' => now()]);
    }
}
