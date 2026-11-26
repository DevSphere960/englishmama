<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Comment;
use App\Models\LearningMaterial;
use App\Models\Order;
use App\Models\Package;
use App\Models\SeoMeta; 
use App\Models\SiteSetting;
use App\Models\Story;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class AdminDashboardController extends Controller
{
    public function index()
    {
        $user = auth()->user();

        // Students get their own dashboard; only coach/admin accounts see the management panel
        if (! $user->isAdmin()) {
            return app(StudentDashboardController::class)->index(request());
        }

        $stats = [
            'totalBookings' => Booking::count(),
            'pendingBookings' => Booking::where('status', 'pending')->count(),
            'totalOrders' => Order::where('payment_status', 'completed')->count(),
            'revenueGbp' => (float) Order::where('payment_status', 'completed')->sum('total'),
            'totalStories' => Story::count(),
            'totalComments' => Comment::count(),
        ];

        $stories = Story::orderBy('sort_order', 'asc')->get();
        $packages = Package::all();
        $materials = LearningMaterial::latest()->get();
        $bookings = Booking::latest()->get();
        $comments = Comment::latest()->get();
        $seoMetas = SeoMeta::all();
        $settings = SiteSetting::pluck('value', 'key');
        $orders = Order::latest()->take(30)->get();

        return Inertia::render('Dashboard', [
            'stats' => $stats,
            'stories' => $stories,
            'packages' => $packages,
            'materials' => $materials,
            'bookings' => $bookings,
            'comments' => $comments,
            'seoMetas' => $seoMetas,
            'settings' => $settings,
            'orders' => $orders,
        ]);
    }

    /**
     * Store or update Instagram Story
     */
    public function storeStory(Request $request)
    {
        $validated = $request->validate([
            'id' => 'nullable|integer',
            'title' => 'required|string|max:150',
            'title_pl' => 'nullable|string|max:150',
            'category' => 'required|string|max:50',
            'type' => 'required|string|in:video,pdf',
            'media_url' => 'required|string',
            'trial_video_url' => 'nullable|string',
            'storage_provider' => 'nullable|string|in:cloudflare,custom',
            'thumbnail_url' => 'nullable|string',
            'duration' => 'nullable|string',
            'is_trending' => 'boolean',
            'caption' => 'nullable|string',
        ]);

        if (empty($validated['storage_provider'])) {
            $validated['storage_provider'] = 'cloudflare';
        }

        if (!empty($validated['id'])) {
            $story = Story::findOrFail($validated['id']);
            $story->update($validated);
        } else {
            $story = Story::create([
                ...$validated,
                'sort_order' => Story::max('sort_order') + 1,
                'is_active' => true,
            ]);
        }

        return redirect()->back()->with('success', 'Instagram Story saved successfully!');
    }

    public function deleteStory(Story $story)
    {
        $story->delete();
        return redirect()->back()->with('success', 'Story deleted!');
    }

    /**
     * Store or update Learning Material / Video Lecture with Cloudflare storage
     */
    public function storeMaterial(Request $request)
    {
        $validated = $request->validate([
            'id' => 'nullable|integer',
            'title' => 'required|string|max:150',
            'title_pl' => 'nullable|string|max:150',
            'category' => 'required|string|max:50',
            'level' => 'required|string|max:50',
            'type' => 'required|string|max:50',
            'price' => 'required|numeric|min:0',
            'file_url' => 'nullable|string',
            'trial_video_url' => 'nullable|string',
            'preview_image' => 'nullable|string',
            'description' => 'required|string',
            'description_pl' => 'nullable|string',
            'free_preview_text' => 'nullable|string',
            'locked_content_summary' => 'nullable|string',
            'storage_provider' => 'nullable|string',
        ]);

        if (empty($validated['storage_provider'])) {
            $validated['storage_provider'] = 'cloudflare';
        }

        if (!empty($validated['id'])) {
            $material = LearningMaterial::findOrFail($validated['id']);
            $material->update($validated);
        } else {
            $slug = Str::slug($validated['title']);
            $count = LearningMaterial::where('slug', 'like', "{$slug}%")->count();
            if ($count > 0) {
                $slug = "{$slug}-" . ($count + 1);
            }

            LearningMaterial::create([
                ...$validated,
                'slug' => $slug,
                'is_active' => true,
            ]);
        }

        return redirect()->back()->with('success', 'Material / Video Lecture saved successfully!');
    }

    public function deleteMaterial(LearningMaterial $material)
    {
        $material->delete();
        return redirect()->back()->with('success', 'Material deleted!');
    }

    /**
     * Update Package pricing & details
     */
    public function updatePackage(Request $request, Package $package)
    {
        $validated = $request->validate([
            'name' => 'required|string',
            'name_pl' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'category' => 'required|string',
            'level' => 'required|string',
            'unit' => 'required|string',
            'description' => 'required|string',
            'description_pl' => 'nullable|string',
            'featured' => 'boolean',
        ]);

        $package->update($validated);

        return redirect()->back()->with('success', 'Package updated successfully!');
    }

    /**
     * Update Booking Status
     */
    public function updateBookingStatus(Request $request, Booking $booking)
    {
        $validated = $request->validate([
            'status' => 'required|string|in:pending,confirmed,completed,cancelled',
            'meeting_link' => 'nullable|string',
        ]);

        $booking->update($validated);

        return redirect()->back()->with('success', 'Booking status updated!');
    }

    /**
     * Moderate comment
     */
    public function updateComment(Request $request, Comment $comment)
    {
        $validated = $request->validate([
            'is_approved' => 'required|boolean',
        ]);

        $comment->update($validated);

        return redirect()->back()->with('success', 'Comment updated!');
    }

    public function deleteComment(Comment $comment)
    {
        $comment->delete();
        return redirect()->back()->with('success', 'Comment deleted!');
    }

    /**
     * Update SEO Meta for a page
     */
    public function updateSeo(Request $request)
    {
        $validated = $request->validate([
            'page_key' => 'required|string',
            'meta_title' => 'required|string|max:150',
            'meta_title_pl' => 'nullable|string|max:150',
            'meta_description' => 'required|string|max:300',
            'meta_description_pl' => 'nullable|string|max:300',
            'keywords' => 'nullable|string',
            'og_image' => 'nullable|string',
        ]);

        SeoMeta::updateOrCreate(
            ['page_key' => $validated['page_key']],
            $validated
        );

        return redirect()->back()->with('success', 'SEO tags saved!');
    }

    /**
     * Update Site Settings (Analytics, Pixels, PayPal)
     */
    public function updateSettings(Request $request)
    {
        $settings = $request->input('settings', []);

        foreach ($settings as $key => $val) {
            SiteSetting::set($key, $val);
        }

        return redirect()->back()->with('success', 'Settings updated successfully!');
    }
}
