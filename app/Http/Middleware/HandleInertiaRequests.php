<?php

namespace App\Http\Middleware;

use App\Models\Booking;
use App\Models\Comment;
use App\Models\Enquiry;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
            ],
            'flash' => fn () => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
            ],
            // Badges in the coach dashboard sidebar
            'adminCounts' => fn () => $this->adminCounts($request),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    /** @return array<string, int>|null */
    protected function adminCounts(Request $request): ?array
    {
        $user = $request->user();

        if (! $user || ! $user->isAdmin() || ! ($request->routeIs('coach.home') || $request->routeIs('admin.*'))) {
            return null;
        }

        return [
            'pendingBookings' => Booking::where('status', 'pending')->count(),
            'pendingReviews' => Comment::where('is_approved', false)->count(),
            'newEnquiries' => Enquiry::where('status', 'new')->count(),
        ];
    }
}
