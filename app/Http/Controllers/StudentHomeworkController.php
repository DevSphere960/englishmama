<?php

namespace App\Http\Controllers;

use App\Models\HomeworkStudent;
use App\Support\Autoresponder;
use App\Support\Chat;
use App\Support\HomeworkFiles;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** The student's homework and their side of the chat. Everything belongs to the signed-in account. */
class StudentHomeworkController extends Controller
{
    public function index(Request $request): Response|RedirectResponse
    {
        if ($request->user()->isAdmin()) {
            return redirect('/coach/homework');
        }

        return Inertia::render('student/Homework', [
            'items' => HomeworkStudent::with('homework.package:id,name')->where('user_id', $request->user()->id)
                ->latest('id')->take(200)->get(),
        ]);
    }

    public function submit(Request $request, HomeworkStudent $answer): RedirectResponse
    {
        $this->own($request, $answer);
        $data = $request->validate(['answer' => 'nullable|string|max:10000', 'file' => HomeworkFiles::RULE], HomeworkFiles::MESSAGES);

        if ($answer->status === 'done') {
            return back()->with('error', 'This homework is already finished.');
        }
        if (blank($data['answer'] ?? null) && ! $request->hasFile('file') && ! $answer->file_path) {
            throw ValidationException::withMessages(['answer' => 'Write your answer or add a file first.']);
        }

        $changing = $answer->status === 'submitted';
        $answer->answer = $data['answer'] ?? null;
        HomeworkFiles::attach($answer, $request->file('file'));
        $answer->status = 'submitted';
        $answer->submitted_at = now();
        $answer->save();

        if (! $changing) {
            $user = $request->user();
            Autoresponder::toCoach('homework_coach', ['name' => $user->name, 'email' => $user->email, 'homework' => $answer->homework->title], $user->email);
        }

        return back()->with('success', 'Sent! Your coach will read it soon.');
    }

    public function file(Request $request, HomeworkStudent $answer): StreamedResponse
    {
        $this->own($request, $answer);

        return HomeworkFiles::download($answer->homework);
    }

    public function answerFile(Request $request, HomeworkStudent $answer): StreamedResponse
    {
        $this->own($request, $answer);

        return HomeworkFiles::download($answer);
    }

    public function chat(Request $request): RedirectResponse
    {
        abort_if($request->user()->isAdmin(), 403);
        $data = $request->validate(['body' => 'required|string|max:3000']);
        Chat::post($request->user(), trim($data['body']), false);

        return back();
    }

    public function chatRead(Request $request): RedirectResponse
    {
        abort_if($request->user()->isAdmin(), 403);
        Chat::markRead($request->user(), false);

        return back();
    }

    private function own(Request $request, HomeworkStudent $answer): void
    {
        abort_unless($answer->user_id === $request->user()->id, 404);
    }
}
