<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Category;
use App\Models\Comment;
use App\Models\LearningMaterial;
use App\Models\Package;
use App\Models\SeoMeta;
use App\Models\SiteSetting;
use App\Models\Story;
use App\Services\CloudflareR2Service;
use App\Support\Autoresponder;
use App\Support\Images;
use App\Support\Seo;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class AdminDashboardController extends Controller
{
    /* ---------- Content pages (each sidebar item is its own page) ---------- */

    public function categories(): Response
    {
        return Inertia::render('admin/Categories', [
            'categories' => Category::orderBy('sort_order')->orderBy('id')->get(),
        ]);
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'id' => 'nullable|integer',
            'name' => 'required|string|max:100',
            'name_pl' => 'nullable|string|max:100',
            'slug' => 'nullable|string|max:100',
            'icon' => 'nullable|string|max:30',
            'description' => 'nullable|string|max:500',
            'description_pl' => 'nullable|string|max:500',
            'sort_order' => 'nullable|integer',
            'is_active' => 'boolean',
        ]);

        $slug = Str::slug($validated['slug'] ?: $validated['name']);
        if ($slug === '') {
            $slug = 'category-'.time();
        }

        if (! empty($validated['id'])) {
            $category = Category::whereKey($validated['id'])->firstOrFail();
            $existing = Category::where('slug', $slug)->where('id', '!=', $category->id)->exists();
            if ($existing) {
                $slug .= '-'.$category->id;
            }
            $category->update([
                ...$validated,
                'slug' => $slug,
                'sort_order' => $validated['sort_order'] ?? 0,
                'is_active' => $validated['is_active'] ?? true,
            ]);
        } else {
            $base = $slug;
            $i = 2;
            while (Category::where('slug', $slug)->exists()) {
                $slug = "{$base}-{$i}";
                $i++;
            }
            Category::create([
                ...$validated,
                'slug' => $slug,
                'sort_order' => $validated['sort_order'] ?? (Category::max('sort_order') + 1),
                'is_active' => $validated['is_active'] ?? true,
            ]);
        }

        return redirect()->back()->with('success', 'Category saved successfully!');
    }

    public function deleteCategory(Category $category): RedirectResponse
    {
        $category->delete();

        return redirect()->back()->with('success', 'Category deleted!');
    }

    public function stories(): Response
    {
        return Inertia::render('admin/Stories', [
            'stories' => Story::orderBy('sort_order')->orderByDesc('id')->get(),
            'categories' => Category::orderBy('sort_order')->orderBy('id')->get(),
            'r2Configured' => (new CloudflareR2Service)->isConfigured(),
        ]);
    }

    public function worksheets(): Response
    {
        return Inertia::render('admin/Worksheets', [
            'materials' => LearningMaterial::latest()->get(),
            'categories' => Category::orderBy('sort_order')->orderBy('id')->get(),
            'r2Configured' => (new CloudflareR2Service)->isConfigured(),
        ]);
    }

    public function packages(): Response
    {
        return Inertia::render('admin/Packages', [
            'packages' => Package::orderByDesc('featured')->orderBy('category')->orderBy('price')->get(),
            'types' => Package::select('category')->distinct()->pluck('category'),
        ]);
    }

    public function reviews(): Response
    {
        return Inertia::render('admin/Reviews', [
            'comments' => Comment::latest()->get()->makeVisible(['email']),
        ]);
    }

    public function seo(): Response
    {
        $metas = SeoMeta::all()->keyBy('page_key');
        $pages = collect();

        $add = function (string $key, string $group, string $label, ?string $path, string $hint, ?array $auto = null) use (&$pages, $metas) {
            $m = $metas->get($key);
            $pages->push([
                'key' => $key,
                'group' => $group,
                'label' => $label,
                'path' => $path,
                'hint' => $hint,
                'auto' => $auto,
                'saved' => $m ? $m->only(['meta_title', 'meta_title_pl', 'meta_description', 'meta_description_pl', 'keywords', 'og_image']) : null,
            ]);
        };

        // The fixed pages of the website
        foreach ([
            ['home', 'Home page', '/', 'The first page people see. The most important one for Google.'],
            ['about', 'About Us', '/about', 'Your story and credentials.'],
            ['services', 'Lessons & prices (backup text)', '/shop', 'Used for any category page that has no text of its own.'],
            ['booking', 'Book a lesson', '/booking', 'The free consultation and booking page.'],
            ['shop', 'Packages & Shop', '/shop', 'Your lesson packages and your free and paid PDFs, all on one page.'],
            ['contact', 'Contact', '/contact', 'How to get in touch.'],
        ] as [$key, $label, $path, $hint]) {
            $add($key, 'Main pages', $label, $path, $hint, Seo::builtIn($key));
        }

        // Categories: exactly the ones created under Coach > Categories
        $categories = Category::orderBy('sort_order')->orderBy('id')->get();
        foreach ($categories as $c) {
            $add('category-'.$c->slug, 'Lesson categories', $c->name, '/category/'.$c->slug, 'A lesson category page.', Seo::categoryText($c));
        }

        foreach (Package::orderBy('name')->get() as $p) {
            $add('package-'.$p->slug, 'Packages', $p->name, '/package/'.$p->slug, 'A package or product page.', Seo::packageText($p));
        }

        foreach (LearningMaterial::orderBy('title')->get() as $m) {
            $add('material-'.$m->slug, 'Worksheets & PDFs', $m->title, '/material/'.$m->slug, 'A worksheet or PDF page.', Seo::materialText($m));
        }

        // Text saved for pages that no longer exist (deleted category, package…)
        $known = $pages->pluck('key')->all();
        foreach ($metas as $key => $m) {
            if (! in_array($key, $known, true)) {
                $add($key, 'Old pages', $key, null, 'This page no longer exists. You can delete its text.');
            }
        }

        return Inertia::render('admin/Seo', [
            'pages' => $pages->values(),
            'siteUrl' => rtrim((string) config('app.live_url', 'https://englishmama.network'), '/'),
        ]);
    }

    public function resetSeo(Request $request): RedirectResponse
    {
        $validated = $request->validate(['page_key' => 'required|string']);
        SeoMeta::where('page_key', $validated['page_key'])->delete();

        return redirect()->back()->with('success', 'Back to automatic text.');
    }

    public function settings(): Response
    {
        return Inertia::render('admin/Settings', [
            'settings' => SiteSetting::whereIn('key', [
                'site_logo',
                'brand_sub',
                'brand_main',
                'tagline',
                'phone',
                'instagram_url',
                'tiktok_url',
                'meta_pixel_id',
                'google_analytics_id',
                'whatsapp_number',
                'paypal_client_id',
                'contact_email',
                'r2_account_id',
                'r2_access_key_id',
                'r2_secret_access_key',
                'r2_bucket',
                'r2_public_url',
            ])->pluck('value', 'key'),
        ]);
    }

    /**
     * Store an uploaded file either in Cloudflare R2 (10 GB free) or Laravel public storage.
     */
    protected function storeUploadedAsset(UploadedFile $file, string $directory, string $provider): string
    {
        if ($provider === 'cloudflare') {
            return (new CloudflareR2Service)->upload($file, $directory);
        }

        $path = $file->store($directory, 'public');
        abort_if($path === false, 500, 'The file could not be saved on the server. Please try again.');

        return '/storage/'.ltrim($path, '/');
    }

    /**
     * Ensure a category exists in the dynamic categories table when coach types a new one.
     */
    protected function ensureCategoryExists(string $categoryInput): string
    {
        $trimmed = trim($categoryInput);
        if ($trimmed === '' || $trimmed === 'all') {
            return 'all';
        }

        $slug = Str::slug($trimmed);
        if ($slug === '') {
            return $trimmed;
        }

        $existing = Category::where('slug', $slug)->first();
        if (! $existing) {
            Category::create([
                'slug' => $slug,
                'name' => Str::title(str_replace('-', ' ', $trimmed)),
                'name_pl' => Str::title(str_replace('-', ' ', $trimmed)),
                'icon' => '📚',
                'sort_order' => (int) Category::max('sort_order') + 1,
                'is_active' => true,
            ]);
        }

        return $slug;
    }

    /**
     * Store or update Instagram Story / Real Video
     */
    public function storeStory(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'id' => 'nullable|integer',
            'title' => 'required|string|max:150',
            'title_pl' => 'nullable|string|max:150',
            'category' => 'required|string|max:100',
            'type' => 'nullable|string|in:video',
            'format' => 'nullable|string|in:short,video',
            'media_url' => 'nullable|string',
            'media_file' => 'nullable|file|mimetypes:video/mp4,video/webm,video/quicktime,video/x-m4v|max:102400',
            'trial_video_url' => 'nullable|string',
            'trial_video_file' => 'nullable|file|mimetypes:video/mp4,video/webm,video/quicktime,video/x-m4v|max:102400',
            'storage_provider' => 'nullable|string|in:cloudflare,custom,local',
            'thumbnail_url' => 'nullable|string',
            'thumbnail_file' => 'nullable|image|max:10240',
            'duration' => 'nullable|string',
            'is_trending' => 'boolean',
            'caption' => 'nullable|string',
        ]);

        // Stories are videos only. Worksheets and PDFs live in the Worksheets page.
        $validated['type'] = 'video';
        $validated['format'] = $validated['format'] ?? 'short';

        $provider = $validated['storage_provider'] ?? 'local';

        try {
            if ($request->hasFile('media_file')) {
                $validated['media_url'] = $this->storeUploadedAsset($request->file('media_file'), 'stories/media', $provider);
            }

            if ($request->hasFile('trial_video_file')) {
                $validated['trial_video_url'] = $this->storeUploadedAsset($request->file('trial_video_file'), 'stories/trials', $provider);
            } elseif (empty($validated['trial_video_url']) && ! empty($validated['media_url'])) {
                $validated['trial_video_url'] = $validated['media_url'];
            }

            if ($request->hasFile('thumbnail_file')) {
                $validated['thumbnail_url'] = $this->storeUploadedAsset(Images::shrinkUpload($request->file('thumbnail_file')), 'stories/thumbnails', $provider);
            }
        } catch (RuntimeException $e) {
            return redirect()->back()->withErrors(['media_url' => $e->getMessage()])->withInput();
        }

        if (empty($validated['media_url'])) {
            return redirect()->back()->withErrors(['media_url' => 'Please upload a video file or paste a video link.'])->withInput();
        }

        if (empty($validated['storage_provider'])) {
            $validated['storage_provider'] = 'local';
        }

        $validated['category'] = $this->ensureCategoryExists($validated['category']);

        unset($validated['media_file'], $validated['trial_video_file'], $validated['thumbnail_file']);

        if (! empty($validated['id'])) {
            $story = Story::whereKey($validated['id'])->firstOrFail();
            $story->update($validated);
        } else {
            Story::create([
                ...$validated,
                'sort_order' => (int) Story::max('sort_order') + 1,
                'is_active' => true,
            ]);
        }

        return redirect()->back()->with('success', 'Story / video saved successfully!');
    }

    public function deleteStory(Story $story): RedirectResponse
    {
        $story->delete();

        return redirect()->back()->with('success', 'Story deleted!');
    }

    /**
     * Store or update Learning Material / Digital PDF / Video Lecture
     */
    public function storeMaterial(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'id' => 'nullable|integer',
            'title' => 'required|string|max:150',
            'title_pl' => 'nullable|string|max:150',
            'category' => 'required|string|max:100',
            'level' => 'required|string|max:50',
            'type' => 'required|string|max:50',
            'price' => 'required|numeric|min:0',
            'file_url' => 'nullable|string',
            'pdf_file' => 'nullable|file|mimes:pdf,zip,mp3,mp4,webm,mov|max:524288',
            'trial_video_url' => 'nullable|string',
            'trial_video_file' => 'nullable|file|mimetypes:video/mp4,video/webm,video/quicktime,video/x-m4v|max:102400',
            'preview_image' => 'nullable|string',
            'preview_image_file' => 'nullable|image|max:10240',
            'description' => 'required|string',
            'description_pl' => 'nullable|string',
            'free_preview_text' => 'nullable|string',
            'locked_content_summary' => 'nullable|string',
            'storage_provider' => 'nullable|string',
        ]);

        $provider = $validated['storage_provider'] ?? 'local';

        try {
            if ($request->hasFile('pdf_file')) {
                $validated['file_url'] = $this->storeUploadedAsset($request->file('pdf_file'), 'materials/files', $provider);
            }

            if ($request->hasFile('trial_video_file')) {
                $validated['trial_video_url'] = $this->storeUploadedAsset($request->file('trial_video_file'), 'materials/trials', $provider);
            }

            if ($request->hasFile('preview_image_file')) {
                $validated['preview_image'] = $this->storeUploadedAsset(Images::shrinkUpload($request->file('preview_image_file')), 'materials/previews', $provider);
            }
        } catch (RuntimeException $e) {
            return redirect()->back()->withErrors(['file_url' => $e->getMessage()])->withInput();
        }

        if (empty($validated['storage_provider'])) {
            $validated['storage_provider'] = 'local';
        }

        $validated['category'] = $this->ensureCategoryExists($validated['category']);

        unset($validated['pdf_file'], $validated['trial_video_file'], $validated['preview_image_file']);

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

        return redirect()->back()->with('success', 'Material / Digital Product saved successfully!');
    }

    public function deleteMaterial(LearningMaterial $material): RedirectResponse
    {
        $material->delete();

        return redirect()->back()->with('success', 'Material deleted!');
    }

    /**
     * Shared rules for adding and editing a package.
     *
     * @return array<string, mixed>
     */
    private function packageData(Request $request): array
    {
        $v = $request->validate([
            'name' => 'required|string|max:150',
            'name_pl' => 'nullable|string|max:150',
            'price' => 'required|numeric|min:0|max:100000',
            'currency' => 'required|string|in:GBP,EUR,PLN,USD',
            'category' => 'required|string|max:60',
            'level' => 'required|string|max:60',
            'unit' => 'required|string|max:60',
            'description' => 'required|string|max:2000',
            'description_pl' => 'nullable|string|max:2000',
            'features_text' => 'nullable|string|max:3000',
            'features_pl_text' => 'nullable|string|max:3000',
            'icon' => 'nullable|string|max:20',
            'featured' => 'boolean',
            'is_active' => 'boolean',
        ]);

        // "What's included" is typed one item per line
        $lines = fn (?string $t) => array_values(array_filter(array_map('trim', preg_split('/\R/', (string) $t) ?: [])));
        $v['features'] = $lines($v['features_text'] ?? '');
        $v['features_pl'] = $lines($v['features_pl_text'] ?? '');
        unset($v['features_text'], $v['features_pl_text']);
        $v['icon'] = filled($v['icon'] ?? null) ? $v['icon'] : '👩‍🏫';

        return $v;
    }

    public function storePackage(Request $request): RedirectResponse
    {
        $data = $this->packageData($request);

        $base = Str::slug($data['name']) ?: 'package';
        $slug = $base;
        for ($i = 2; Package::where('slug', $slug)->exists(); $i++) {
            $slug = $base.'-'.$i;
        }

        Package::create([...$data, 'slug' => $slug]);

        return redirect()->back()->with('success', 'Package added. It is now on the Services page.');
    }

    public function updatePackage(Request $request, Package $package): RedirectResponse
    {
        $package->update($this->packageData($request));

        return redirect()->back()->with('success', 'Package updated successfully!');
    }

    public function deletePackage(Package $package): RedirectResponse
    {
        $package->delete();

        return redirect()->back()->with('success', 'Package deleted.');
    }

    /**
     * Update Booking Status
     */
    public function updateBookingStatus(Request $request, Booking $booking): RedirectResponse
    {
        $validated = $request->validate([
            'status' => 'sometimes|required|string|in:pending,confirmed,completed,cancelled',
            'student_name' => 'sometimes|required|string|max:100',
            'meeting_link' => 'sometimes|nullable|string|max:255',
            'notes' => 'sometimes|nullable|string|max:1000',
        ]);

        $before = $booking->status;
        $oldLink = $booking->meeting_link;
        $booking->update($validated);
        $this->tellStudentAboutStatus($booking, $before);

        // A status email already carries the link
        $linkSent = $booking->status === $before && Autoresponder::lessonLink($booking, $oldLink);

        return redirect()->back()->with('success', $linkSent ? 'Link saved and emailed to the student.' : 'Lesson updated.');
    }

    /** Cancelled: say so. Confirmed (or brought back from cancelled): send the lesson details. */
    private function tellStudentAboutStatus(Booking $booking, string $before): void
    {
        if (! $booking->student_email || $booking->status === $before) {
            return;
        }

        if ($booking->status === 'cancelled') {
            Autoresponder::send('booking_cancelled', $booking->student_email, Autoresponder::bookingVars($booking));
        } elseif ($booking->status === 'confirmed' && in_array($before, ['pending', 'cancelled'], true)) {
            Autoresponder::send('booking_confirmed', $booking->student_email, Autoresponder::bookingVars($booking));
        }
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
     * Update Site Settings (Branding, Logo, Contact, Analytics, Pixels, PayPal)
     */
    public function updateSettings(Request $request): RedirectResponse
    {
        $request->validate([
            'logo_file' => 'nullable|image|max:5120',
            'remove_logo' => 'nullable|boolean',
        ]);

        if ($request->boolean('remove_logo')) {
            SiteSetting::set('site_logo', '');
        } elseif ($request->hasFile('logo_file')) {
            $path = $request->file('logo_file')->store('branding', 'public');
            abort_if($path === false, 500, 'The file could not be saved on the server. Please try again.');
            SiteSetting::set('site_logo', '/storage/'.ltrim($path, '/'), 'branding');
        }

        $allowed = [
            'brand_sub',
            'brand_main',
            'tagline',
            'phone',
            'instagram_url',
            'tiktok_url',
            'meta_pixel_id',
            'google_analytics_id',
            'whatsapp_number',
            'paypal_client_id',
            'contact_email',
            'r2_account_id',
            'r2_access_key_id',
            'r2_secret_access_key',
            'r2_bucket',
            'r2_public_url',
        ];
        $settings = array_intersect_key((array) $request->input('settings', []), array_flip($allowed));

        foreach ($settings as $key => $val) {
            SiteSetting::set($key, is_scalar($val) ? (string) $val : null);
        }

        return redirect()->back()->with('success', 'Settings updated successfully!');
    }
}
