<?php

namespace App\Http\Middleware;

use App\Models\Booking;
use App\Models\Category;
use App\Models\ChatMessage;
use App\Models\Comment;
use App\Models\Enquiry;
use App\Models\HomeworkStudent;
use App\Models\MessageRecipient;
use App\Models\SiteSetting;
use App\Support\Chat;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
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
            // True while someone is signing up to finish a payment.
            'checkoutNotice' => str_contains((string) $request->session()->get('url.intended'), 'cart=open'),
            // The Google buttons show when real Google keys are set in .env (the
            // live server), and on a local computer where one click signs in a demo student.
            'googleEnabled' => app()->environment('local')
                || (strlen(trim((string) config('services.google.client_id'))) > 10
                    && filled(config('services.google.client_secret'))),
            'flash' => fn () => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
            ],
            'navCategories' => fn () => Schema::hasTable('categories')
                ? Category::where('is_active', true)
                    ->orderBy('sort_order')
                    ->orderBy('id')
                    ->get(['id', 'slug', 'name', 'name_pl', 'description', 'description_pl', 'icon'])
                : [],
            'siteSettings' => fn () => Schema::hasTable('site_settings')
                ? SiteSetting::forVisitors()
                : [],
            // Students see records saved under their email only after they confirm it is theirs
            'emailUnconfirmed' => $this->isStudent($request) && ! $request->user()->hasVerifiedEmail(),
            // Badges in the coach dashboard sidebar
            'adminCounts' => fn () => $this->adminCounts($request),
            // Numbers next to Messages and Homework in the student sidebar
            'studentUnread' => fn () => $this->isStudent($request)
                ? MessageRecipient::whereRaw('LOWER(email) = ?', [$request->user()->confirmedEmail()])->whereNull('read_at')->count()
                    + Chat::unread($request->user()->id, true)
                : 0,
            'studentHomework' => fn () => $this->isStudent($request)
                ? HomeworkStudent::where('user_id', $request->user()->id)->whereIn('status', ['todo', 'redo'])->count()
                : 0,
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    protected function isStudent(Request $request): bool
    {
        return $request->user() !== null && ! $request->user()->isAdmin() && $request->is('student', 'student/*', 'settings', 'settings/*');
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
            'unreadChats' => ChatMessage::where('from_coach', false)->whereNull('read_at')->distinct()->count('user_id'),
            'homeworkToReview' => HomeworkStudent::where('status', 'submitted')->count(),
            'newEnquiries' => Enquiry::where('status', 'new')->count(),
        ];
    }
}
