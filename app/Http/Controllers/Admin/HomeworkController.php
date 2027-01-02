<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Enrollment;
use App\Models\Homework;
use App\Models\HomeworkStudent;
use App\Models\Package;
use App\Models\User;
use App\Support\Autoresponder;
use App\Support\HomeworkFiles;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** The coach gives homework, reads the answers and writes feedback. */
class HomeworkController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/Homework', [
            'homework' => Homework::with(['package:id,name', 'students.student:id,name,email'])->latest('id')->take(200)->get(),
            'students' => User::where('role', 'student')->orderBy('name')->get(['id', 'name', 'email']),
            'packages' => Package::orderBy('name')->get(['id', 'name'])
                ->map(fn ($p) => [...$p->only(['id', 'name']), 'count' => $this->studentsIn($p->id)->count()]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            ...$this->rules(),
            'package_id' => 'nullable|integer|exists:packages,id',
            'student_ids' => 'array|max:500',
            'student_ids.*' => 'integer',
        ], HomeworkFiles::MESSAGES);

        $ids = ! empty($data['package_id'])
            ? $this->studentsIn((int) $data['package_id'])
            : User::where('role', 'student')->whereIn('id', $data['student_ids'] ?? [])->pluck('id');

        if ($ids->isEmpty()) {
            throw ValidationException::withMessages(['student_ids' => ! empty($data['package_id'])
                ? 'Nobody with an account is in this program yet.'
                : 'Choose at least one student.']);
        }

        $homework = new Homework(Arr::only($data, ['title', 'instructions', 'link', 'due_on', 'package_id']));
        HomeworkFiles::attach($homework, $request->file('file'));
        $homework->save();
        $homework->students()->createMany($ids->map(fn ($id) => ['user_id' => $id])->all());

        foreach (User::whereIn('id', $ids)->get() as $student) {
            Autoresponder::send('homework_new', $student->email, $this->vars($student, $homework));
        }

        return back()->with('success', 'Homework sent to '.$ids->count().' '.($ids->count() === 1 ? 'student' : 'students').'.');
    }

    public function update(Request $request, Homework $homework): RedirectResponse
    {
        $data = $request->validate($this->rules(), HomeworkFiles::MESSAGES);
        $homework->fill(Arr::only($data, ['title', 'instructions', 'link', 'due_on']));
        HomeworkFiles::attach($homework, $request->file('file'));
        $homework->save();

        return back()->with('success', 'Homework updated.');
    }

    public function destroy(Homework $homework): RedirectResponse
    {
        $files = $homework->students()->pluck('file_path')->push($homework->file_path)->filter();
        $homework->delete();
        $files->each(fn ($path) => HomeworkFiles::delete($path));

        return back()->with('success', 'Homework deleted.');
    }

    /** Feedback on one student's answer: well done, or please try again. */
    public function review(Request $request, HomeworkStudent $answer): RedirectResponse
    {
        $data = $request->validate([
            'status' => 'required|in:done,redo',
            'feedback' => 'nullable|required_if:status,redo|string|max:3000',
        ], ['feedback.required_if' => 'Tell the student what to change.']);

        if ($answer->status === 'todo') {
            return back()->with('error', 'This student has not handed anything in yet.');
        }

        $answer->update([...$data, 'reviewed_at' => now()]);
        Autoresponder::send('homework_reviewed', $answer->student->email, [
            ...$this->vars($answer->student, $answer->homework),
            'result' => $data['status'] === 'done' ? 'Well done, this one is finished.' : 'Please have another look and send it again.',
            'feedback' => $data['feedback'] ?? '',
        ]);

        return back()->with('success', 'Feedback sent to '.$answer->student->name.'.');
    }

    public function file(Homework $homework): StreamedResponse
    {
        return HomeworkFiles::download($homework);
    }

    public function answerFile(HomeworkStudent $answer): StreamedResponse
    {
        return HomeworkFiles::download($answer);
    }

    /** @return array<string, string> */
    private function rules(): array
    {
        return [
            'title' => 'required|string|max:150',
            'instructions' => 'required|string|max:5000',
            'link' => 'nullable|url:http,https|max:500',
            'due_on' => 'nullable|date',
            'file' => HomeworkFiles::RULE,
        ];
    }

    /** @return Collection<int, int> accounts of the students currently in a program */
    private function studentsIn(int $packageId): Collection
    {
        $in = Enrollment::where('package_id', $packageId)->where('status', 'active')->get(['user_id', 'student_email']);

        return User::where('role', 'student')
            ->where(fn ($q) => $q->whereIn('id', $in->pluck('user_id')->filter())->orWhereIn('email', $in->pluck('student_email')))
            ->pluck('id');
    }

    /** @return array<string, string> */
    private function vars(User $student, Homework $homework): array
    {
        return [
            'name' => $student->name, 'email' => $student->email, 'homework' => $homework->title,
            'due' => $homework->due_on ? $homework->due_on->format('l, j F Y') : 'No deadline',
        ];
    }
}
