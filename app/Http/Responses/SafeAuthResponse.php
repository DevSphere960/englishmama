<?php

namespace App\Http\Responses;

use Illuminate\Http\JsonResponse;
use Laravel\Fortify\Contracts\LoginResponse;
use Laravel\Fortify\Contracts\RegisterResponse;
use Symfony\Component\HttpFoundation\Response;

/**
 * Sends people to the right place after they log in or enroll.
 *
 * A student must never be thrown at a coach-only page that was remembered from
 * an earlier visit (that would show an error instead of their dashboard).
 */
class SafeAuthResponse implements LoginResponse, RegisterResponse
{
    public function toResponse($request): Response
    {
        if ($request->wantsJson()) {
            return new JsonResponse('', 204);
        }

        $intended = (string) $request->session()->get('url.intended', '');
        $path = (string) parse_url($intended, PHP_URL_PATH);

        if (! $request->user()?->isAdmin() && str_starts_with($path, '/coach')) {
            $request->session()->forget('url.intended');
        }

        return redirect()->intended(config('fortify.home'));
    }
}
