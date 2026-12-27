<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MessageRecipient;
use App\Models\StudentNote;
use App\Models\StudentProfile;
use App\Support\StudentDirectory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class StudentsController extends Controller
{
    public function index(Request $request): Response
    {
        $all = StudentDirectory::all();

        return Inertia::render('admin/Students', [
            'students' => $all,
            'stageCounts' => collect(StudentDirectory::STAGES)->mapWithKeys(fn ($s) => [$s => $all->where('stage', $s)->count()]),
        ]);
    }

    public function show(string $email): Response
    {
        $student = StudentDirectory::find($email);
        abort_if($student === null, 404);

        return Inertia::render('admin/StudentShow', [
            'student' => $student,
            'notes' => StudentNote::with('author:id,name')->whereRaw('LOWER(email) = ?', [$student['email']])->latest()->get(),
            'messages' => MessageRecipient::with('message:id,subject,body,created_at')
                ->whereRaw('LOWER(email) = ?', [$student['email']])->latest()->take(20)->get(),
            'stages' => StudentDirectory::STAGES,
            'enrollments' => \App\Models\Enrollment::with('package:id,name,slug')
                ->whereRaw('LOWER(student_email) = ?', [$student['email']])->latest()->get(),
            'packages' => \App\Models\Package::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function update(Request $request, string $email): RedirectResponse
    {
        abort_if(StudentDirectory::find($email) === null, 404);

        $validated = $request->validate([
            'level' => 'nullable|string|max:50',
            'stage' => ['nullable', Rule::in(StudentDirectory::STAGES)],
            'goal' => 'nullable|string|max:1000',
            'tags' => 'nullable|array|max:12',
            'tags.*' => 'string|max:30',
        ]);

        StudentProfile::updateOrCreate(['email' => strtolower($email)], $validated);

        return back()->with('success', 'Student profile saved.');
    }

    public function storeNote(Request $request, string $email): RedirectResponse
    {
        abort_if(StudentDirectory::find($email) === null, 404);

        $validated = $request->validate(['body' => 'required|string|max:3000']);

        StudentNote::create([
            'email' => strtolower($email),
            'body' => $validated['body'],
            'author_id' => $request->user()->id,
        ]);

        return back()->with('success', 'Note added.');
    }

    public function deleteNote(StudentNote $note): RedirectResponse
    {
        $note->delete();

        return back()->with('success', 'Note deleted.');
    }
}
