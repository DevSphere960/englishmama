<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Enrollment;
use App\Models\User;
use App\Support\StudentDirectory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** The coach puts a student into a program, follows their progress and writes them a note. */
class EnrollmentController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'student_email' => 'required|email|max:150',
            'package_id' => 'required|integer|exists:packages,id',
            'lessons_total' => 'nullable|integer|min:1|max:500',
            'started_on' => 'nullable|date',
            'ends_on' => 'nullable|date|after_or_equal:started_on',
            'coach_note' => 'nullable|string|max:1000',
        ]);

        $email = strtolower($data['student_email']);
        $student = StudentDirectory::find($email);
        $name = $student['name'] ?? User::whereRaw('LOWER(email) = ?', [$email])->value('name') ?? $email;

        if (Enrollment::where('student_email', $email)->where('package_id', $data['package_id'])->whereIn('status', ['active', 'paused'])->exists()) {
            return back()->with('error', 'This student is already in that program.');
        }

        Enrollment::create([
            'user_id' => User::whereRaw('LOWER(email) = ?', [$email])->value('id'),
            'student_name' => $name,
            'student_email' => $email,
            'package_id' => $data['package_id'],
            'status' => 'active',
            'source' => 'coach',
            'lessons_total' => $data['lessons_total'] ?? null,
            'started_on' => $data['started_on'] ?? now()->toDateString(),
            'ends_on' => $data['ends_on'] ?? null,
            'coach_note' => $data['coach_note'] ?? null,
        ]);

        return back()->with('success', 'Student added to the program.');
    }

    public function update(Request $request, Enrollment $enrollment): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(Enrollment::STATUSES)],
            'lessons_total' => 'nullable|integer|min:1|max:500',
            'lessons_done' => 'nullable|integer|min:0|max:500',
            'started_on' => 'nullable|date',
            'ends_on' => 'nullable|date',
            'coach_note' => 'nullable|string|max:1000',
        ]);

        $enrollment->update([
            ...$data,
            'lessons_done' => $data['lessons_done'] ?? 0,
        ]);

        return back()->with('success', 'Program updated.');
    }

    public function destroy(Enrollment $enrollment): RedirectResponse
    {
        $enrollment->delete();

        return back()->with('success', 'Student removed from the program.');
    }
}
