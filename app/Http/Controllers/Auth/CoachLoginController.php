<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Admin\OverviewController;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

/**
 * The private door for the coaches: /coach.
 *
 * Visitors see a coach-only sign-in page (no sign-up, no social login).
 * Signed-in coaches see their dashboard, and signed-in students are sent
 * to their own space. Only coach accounts can sign in here.
 */
class CoachLoginController extends Controller
{
    public function show(Request $request): Response|RedirectResponse|\Inertia\Response
    {
        $user = $request->user();

        if ($user) {
            return $user->isAdmin()
                ? app()->call([app(OverviewController::class), 'index'])
                : redirect('/student');
        }

        return Inertia::render('CoachLogin');
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $data['email'])->first();

        // One message for every failure, so nobody can probe which emails exist.
        $fail = fn () => throw ValidationException::withMessages([
            'email' => 'These details do not match a coach account.',
        ]);

        if (! $user || ! $user->isAdmin() || ! Hash::check($data['password'], $user->password)) {
            $fail();
        }

        if ($user->two_factor_confirmed_at) {
            throw ValidationException::withMessages([
                'email' => 'This account uses two-step verification. Please log in at the main Log In page.',
            ]);
        }

        Auth::login($user, $request->boolean('remember'));
        $request->session()->regenerate();

        return redirect('/coach');
    }
}
