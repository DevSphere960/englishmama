<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;

class GoogleAuthController extends Controller
{
    /** Are real Google keys set in .env? */
    private function configured(): bool
    {
        return strlen(trim((string) config('services.google.client_id'))) > 10
            && filled(config('services.google.client_secret'));
    }

    public function redirect(Request $request): \Symfony\Component\HttpFoundation\RedirectResponse
    {
        if ($this->configured()) {
            try {
                return Socialite::driver('google')->redirect();
            } catch (\Throwable $e) {
                Log::error('Google OAuth redirect error: '.$e->getMessage());

                return redirect('/login')->withErrors([
                    'email' => 'Google sign-in could not start. Please check the Google keys in .env.',
                ]);
            }
        }

        // No keys: a one-click demo student, on a local computer and in tests only.
        if (! app()->environment(['local', 'testing'])) {
            return redirect('/login')->withErrors([
                'email' => 'Google sign-in is not available yet. Please log in with your email and password.',
            ]);
        }

        $demoUser = User::firstOrCreate(
            ['email' => 'google.student@englishmama.co.uk'],
            [
                'name' => 'Kasia Kowalska (Google Account)',
                'password' => Hash::make(Str::random(32)),
                'role' => 'student',
                'google_id' => 'google_demo_108234891',
            ]
        );

        Auth::login($demoUser, true);
        $request->session()->regenerate();

        return redirect()->intended('/dashboard');
    }

    public function callback(Request $request): RedirectResponse
    {
        try {
            $googleUser = Socialite::driver('google')->user();

            $email = $googleUser->getEmail();
            if (blank($email)) {
                return redirect('/login')->withErrors([
                    'email' => 'Google did not share an email address, so we could not sign you in.',
                ]);
            }

            if (($googleUser->user['email_verified'] ?? true) === false) {
                return redirect('/login')->withErrors(['email' => 'Please confirm your email with Google first.']);
            }

            $user = User::whereRaw('LOWER(email) = ?', [strtolower($email)])->first();

            if ($user?->two_factor_confirmed_at) {
                return redirect('/login')->withErrors([
                    'email' => 'This account uses two-step verification. Please log in with your password and code.',
                ]);
            }

            // Someone else may have registered this address without owning it: their password stops working
            if ($user && ! $user->hasVerifiedEmail()) {
                $user->forceFill(['password' => Hash::make(Str::random(32)), 'remember_token' => Str::random(60)])->save();
                DB::table(config('session.table', 'sessions'))->where('user_id', $user->id)->delete();
            }

            if ($user) {
                // Link Google to the existing account. Never touch the password
                // or role, so email + password login keeps working.
                $user->forceFill([
                    'google_id' => $user->google_id ?: $googleUser->getId(),
                    'avatar' => $user->avatar ?: $googleUser->getAvatar(),
                    'email_verified_at' => $user->email_verified_at ?: now(),
                ])->save();
            } else {
                $user = new User;
                $user->forceFill([
                    'name' => $googleUser->getName() ?? $googleUser->getNickname() ?? 'Learner',
                    'email' => $email,
                    'google_id' => $googleUser->getId(),
                    'avatar' => $googleUser->getAvatar(),
                    'password' => Hash::make(Str::random(32)),
                    'role' => 'student',
                    'email_verified_at' => now(),
                ])->save();
            }

            Auth::login($user, true);
            $request->session()->regenerate();

            return redirect()->intended('/dashboard');
        } catch (\Throwable $e) {
            Log::error('Google callback error: '.$e->getMessage());

            return redirect('/login')->withErrors([
                'email' => 'Google sign-in could not be completed. Please try again or use your email and password.',
            ]);
        }
    }
}
