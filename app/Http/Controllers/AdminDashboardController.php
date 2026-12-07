<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Comment;
use App\Models\LearningMaterial;
use App\Models\Package;
use App\Models\SeoMeta;
use App\Models\SiteSetting;
use App\Models\Story;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    /* ---------- Content pages (each sidebar item is its own page) ---------- */

    public function stories(): Response
    {
        return Inertia::render('admin/Stories', [
            'stories' => Story::orderBy('sort_order')->get(),
        ]);
    }

    public function worksheets(): Response
    {
        return Inertia::render('admin/Worksheets', [
            'materials' => LearningMaterial::latest()->get(),
        ]);
    }

    public function packages(): Response
    {
        return Inertia::render('admin/Packages', [
            'packages' => Package::all(),
        ]);
    }

    public function reviews(): Response
    {
        return Inertia::render('admin/Reviews', [
            'comments' => Comment::latest()->get(),
        ]);
    }

    public function seo(): Response
    {
        return Inertia::render('admin/Seo', [
            'seoMetas' => SeoMeta::all(),
        ]);
    }

    public function settings(): Response
    {
        return Inertia::render('admin/Settings', [
            'settings' => SiteSetting::whereIn('key', ['meta_pixel_id', 'google_analytics_id', 'whatsapp_number', 'paypal_client_id', 'contact_email'])
                ->pluck('value', 'key'),
        ]);
    }

    /**
     * Store or update Instagram Story
     */
    public function storeStory(Request $request): RedirectResponse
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

        if (! empty($validated['id'])) {
            $story = Story::whereKey($validated['id'])->firstOrFail();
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

    public function deleteStory(Story $story): RedirectResponse
    {
        $story->delete();

        return redirect()->back()->with('success', 'Story deleted!');
    }

    /**
     * Store or update Learning Material / Video Lecture with Cloudflare storage
     */
    public function storeMaterial(Request $request): RedirectResponse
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

        if (! empty($validated['id'])) {
            $material = LearningMaterial::whereKey($validated['id'])->firstOrFail();
            $material->update($validated);
        } else {
            $slug = Str::slug($validated['title']);
            $count = LearningMaterial::where('slug', 'like', "{$slug}%")->count();
            if ($count > 0) {
                $slug = "{$slug}-".($count + 1);
            }

            LearningMaterial::create([
                ...$validated,
                'slug' => $slug,
                'is_active' => true,
            ]);
        }

        return redirect()->back()->with('success', 'Material / Video Lecture saved successfully!');
    }

    public function deleteMaterial(LearningMaterial $material): RedirectResponse
    {
        $material->delete();

        return redirect()->back()->with('success', 'Material deleted!');
    }

    /**
     * Update Package pricing & details
     */
    public function updatePackage(Request $request, Package $package): RedirectResponse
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
    public function updateBookingStatus(Request $request, Booking $booking): RedirectResponse
    {
        $validated = $request->validate([
            'status' => 'sometimes|required|string|in:pending,confirmed,completed,cancelled',
            'meeting_link' => 'sometimes|nullable|string|max:255',
            'notes' => 'sometimes|nullable|string|max:1000',
        ]);

        $booking->update($validated);

        return redirect()->back()->with('success', 'Booking status updated!');
    }

    /**
     * Moderate comment
     */
    public function updateComment(Request $request, Comment $comment): RedirectResponse
    {
        $validated = $request->validate([
            'is_approved' => 'required|boolean',
        ]);

        $comment->update($validated);

        return redirect()->back()->with('success', 'Comment updated!');
    }

    public function deleteComment(Comment $comment): RedirectResponse
    {
        $comment->delete();

        return redirect()->back()->with('success', 'Comment deleted!');
    }

    /**
     * Update SEO Meta for a page
     */
    public function updateSeo(Request $request): RedirectResponse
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
    public function updateSettings(Request $request): RedirectResponse
    {
        $allowed = ['meta_pixel_id', 'google_analytics_id', 'whatsapp_number', 'paypal_client_id', 'contact_email'];
        $settings = array_intersect_key((array) $request->input('settings', []), array_flip($allowed));

        foreach ($settings as $key => $val) {
            SiteSetting::set($key, is_scalar($val) ? (string) $val : null);
        }

        return redirect()->back()->with('success', 'Settings updated successfully!');
    }
}
