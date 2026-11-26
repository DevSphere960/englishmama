<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Only coach/admin accounts may manage content, prices, bookings, orders and keys.
 * Public registration creates "student" accounts, so `auth` alone is not enough.
 */
class EnsureUserIsAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        abort_unless($user && method_exists($user, 'isAdmin') && $user->isAdmin(), 403);

        return $next($request);
    }
}
