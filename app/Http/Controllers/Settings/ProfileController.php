<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\ProfileDeleteRequest;
use App\Http\Requests\Settings\ProfileUpdateRequest;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    /**
     * Show the user's profile settings page.
     */
    public function edit(Request $request): Response
    {
        return Inertia::render('settings/Profile', [
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => $request->session()->get('status'),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $request->user()->fill($request->validated());

        if ($request->user()->isDirty('email')) {
            $request->user()->email_verified_at = null;
        }

        $request->user()->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Profile updated.')]);

        return to_route('profile.edit');
    }

    /** Upload or replace the profile photo. */
    public function photo(Request $request): RedirectResponse
    {
        $request->validate(
            ['photo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120']],
            ['photo.max' => 'The photo is too big. The limit is 5 MB.', 'photo.*' => 'Please choose a JPG, PNG or WebP photo.'],
        );

        $user = $request->user();
        $old = $user->avatar;
        $path = $request->file('photo')->store('avatars', 'public');
        abort_if($path === false, 500, 'The file could not be saved on the server. Please try again.');

        $user->update(['avatar' => '/storage/'.$path]);
        $this->deleteStoredPhoto($old);

        return back()->with('success', 'Your photo was updated.');
    }

    public function removePhoto(Request $request): RedirectResponse
    {
        $user = $request->user();
        $old = $user->avatar;
        $user->update(['avatar' => null]);
        $this->deleteStoredPhoto($old);

        return back()->with('success', 'Your photo was removed.');
    }

    /** Only files uploaded here are deleted; a Google photo is just a link. */
    private function deleteStoredPhoto(?string $avatar): void
    {
        if ($avatar && str_starts_with($avatar, '/storage/avatars/')) {
            Storage::disk('public')->delete(substr($avatar, strlen('/storage/')));
        }
    }

    /**
     * Delete the user's profile.
     */
    public function destroy(ProfileDeleteRequest $request): RedirectResponse
    {
        $user = $request->user();

        Auth::logout();

        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }
}
