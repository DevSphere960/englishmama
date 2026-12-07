<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;

class GoogleAuthController extends Controller
{
    /**
     * Redirect to Google OAuth
     */
    public function redirect(Request $request): \Symfony\Component\HttpFoundation\RedirectResponse
    {
        $clientId = config('services.google.client_id');
        $clientSecret = config('services.google.client_secret');

        // If credentials are configured in .env, redirect to official Google OAuth
        if (! empty($clientId) && ! empty($clientSecret) && strlen(trim((string) $clientId)) > 10) {
            try {
                return Socialite::driver('google')->redirect();
            } catch (\Throwable $e) {
                Log::error('Google OAuth redirect error: '.$e->getMessage());

                return redirect('/login')->withErrors([
                    'email' => 'Google OAuth error: '.$e->getMessage().'. Please check your GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.',
                ]);
            }
        }

        // Demo one-click Google login when no Google keys are set: local development and tests only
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
                'avatar' => 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80',
            ]
        );

        Auth::login($demoUser, true);
        $request->session()->regenerate();

        return redirect()->intended('/dashboard')->with('status', 'Signed in with Google! (Demo Mode - add your Google Cloud credentials to .env for live Google authentication).');
    }

    /**
     * Handle Google OAuth Callback
     */
    public function callback(Request $request): RedirectResponse
    {
        try {
            $googleUser = Socialite::driver('google')->user();

            $user = User::updateOrCreate(
                ['email' => $googleUser->getEmail()],
                [
                    'name' => $googleUser->getName() ?? $googleUser->getNickname() ?? 'Learner',
                    'google_id' => $googleUser->getId(),
                    'avatar' => $googleUser->getAvatar(),
                    'password' => Hash::make(Str::random(32)),
                ]
            );

            Auth::login($user, true);
            $request->session()->regenerate();

            return redirect()->intended('/dashboard')->with('status', 'Welcome back, '.$user->name.'!');
        } catch (\Throwable $e) {
            Log::error('Google callback error: '.$e->getMessage());

            return redirect('/login')->withErrors([
                'email' => 'Google sign-in could not be completed: '.$e->getMessage(),
            ]);
        }
    }
}
