<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Comment;
use App\Models\DemoLesson;
use App\Models\LearningMaterial;
use App\Models\Package;
use App\Models\SeoMeta;
use App\Models\SiteSetting;
use App\Models\Story;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function about(): Response
    {
        $seo = SeoMeta::where('page_key', 'about')->first();
        $settings = SiteSetting::pluck('value', 'key');

        return Inertia::render('About', [
            'seo' => $seo,
            'settings' => $settings,
        ]);
    }

    public function services(): Response
    {
        $packages = Package::where('is_active', true)->get();
        $materials = LearningMaterial::where('is_active', true)->get();
        $seo = SeoMeta::where('page_key', 'services')->first();
        $settings = SiteSetting::pluck('value', 'key');
        $stories = Story::where('is_active', true)->where('type', 'video')
            ->where('format', 'short')->get();

        return Inertia::render('Services', [
            'packages' => $packages,
            'materials' => $materials->map->toVisitorArray()->values(),
            'seo' => $seo,
            'settings' => $settings,
            'stories' => $stories,
        ]);
    }

    public function booking(): Response
    {
        $seo = SeoMeta::where('page_key', 'booking')->first();
        $settings = SiteSetting::pluck('value', 'key');
        $packages = Package::where('is_active', true)->select('id', 'name', 'name_pl', 'price', 'category')->get();

        return Inertia::render('Booking', [
            'seo' => $seo,
            'settings' => $settings,
            'packages' => $packages,
            'demoLessons' => DemoLesson::visible()->get(),
        ]);
    }

    public function contact(): Response
    {
        $seo = SeoMeta::where('page_key', 'contact')->first();
        $settings = SiteSetting::pluck('value', 'key');

        return Inertia::render('Contact', [
            'seo' => $seo,
            'settings' => $settings,
        ]);
    }

    public function category(string $slug): Response
    {
        // Category pages come only from Coach > Categories. No such category, no page.
        $category = Category::where('slug', $slug)->where('is_active', true)->firstOrFail();

        $seoKey = 'category-'.$slug;
        $seo = SeoMeta::where('page_key', $seoKey)->first() ?? SeoMeta::where('page_key', 'services')->first();

        // Round stories specifically for this category or all
        $stories = Story::where('is_active', true)
            ->where('type', 'video')
            ->where('format', 'short')
            ->where(function ($query) use ($slug) {
                $query->where('category', $slug)
                    ->orWhere('category', 'all');
            })
            ->orderBy('is_trending', 'desc')
            ->orderBy('sort_order', 'asc')
            ->get();

        $packages = Package::where('is_active', true)
            ->where('category', 'like', "%{$slug}%")
            ->get();

        $videoPage = $this->categoryVideos($slug, 0);

        $materials = LearningMaterial::where('is_active', true)
            ->where('category', $slug)
            ->get();

        $settings = SiteSetting::pluck('value', 'key');

        return Inertia::render('Category', [
            'categorySlug' => $slug,
            'category' => $category,
            'stories' => $stories,
            'videos' => $videoPage['videos'],
            'videosHasMore' => $videoPage['hasMore'],
            'videosTotal' => Story::where('type', 'video')->where('is_active', true)->where('category', $slug)->count(),
            'packages' => $packages,
            'materials' => $materials->map->toVisitorArray()->values(),
            'seo' => $seo,
            'settings' => $settings,
        ]);
    }

    private const VIDEOS_PER_PAGE = 4;

    /**
     * One page of video lessons for a category page: this category's videos
     * first, then lessons from the other categories ("View more lessons").
     *
     * @return array{videos: Collection<int, Story>, hasMore: bool}
     */
    private function categoryVideos(string $slug, int $offset): array
    {
        $rows = Story::where('type', 'video')
            ->where('is_active', true)
            ->where('category', $slug)
            ->orderByDesc('is_trending')
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->skip($offset)
            ->take(self::VIDEOS_PER_PAGE + 1)
            ->get();

        return [
            'videos' => $rows->take(self::VIDEOS_PER_PAGE)->values(),
            'hasMore' => $rows->count() > self::VIDEOS_PER_PAGE,
        ];
    }

    /** JSON endpoint behind the "View more lessons" button. */
    public function categoryVideosMore(Request $request, string $slug): JsonResponse
    {
        Category::where('slug', $slug)->where('is_active', true)->firstOrFail();
        $offset = max(0, (int) $request->query('offset', 0));

        return response()->json($this->categoryVideos($slug, $offset));
    }

    public function packageDetail(string $slug): Response
    {
        $package = Package::where('slug', $slug)->first();
        if (! $package) {
            $material = LearningMaterial::where('slug', $slug)->first();
            if ($material) {
                return $this->materialDetail($slug);
            }
            abort(404);
        }

        // Stories for this package category (round instagram stories on detail page)
        $stories = Story::where('is_active', true)
            ->where('type', 'video')
            ->where('format', 'short')
            ->where(function ($query) use ($package) {
                $query->where('category', $package->category)
                    ->orWhere('category', 'all');
            })
            ->orderBy('is_trending', 'desc')
            ->get();

        $comments = Comment::where('commentable_type', 'package')
            ->where('commentable_id', $package->id)
            ->where('is_approved', true)
            ->latest()
            ->get();

        $seo = SeoMeta::where('page_key', 'package-'.$slug)->first() ?? (object) [
            'meta_title' => $package->name.' | English Mama Coaching',
            'meta_title_pl' => ($package->name_pl ?: $package->name).' | English Mama',
            'meta_description' => $package->description,
            'meta_description_pl' => $package->description_pl ?: $package->description,
            'keywords' => 'english lesson, '.$package->category.', english coaching uk',
            'og_image' => $package->image_url,
        ];

        $relatedPackages = Package::where('id', '!=', $package->id)->take(3)->get();
        $settings = SiteSetting::pluck('value', 'key');

        return Inertia::render('Detail', [
            'item' => $package,
            'itemType' => 'package',
            'stories' => $stories,
            'comments' => $comments,
            'seo' => $seo,
            'related' => $relatedPackages,
            'settings' => $settings,
        ]);
    }

    public function materialDetail(string $slug): Response
    {
        $material = LearningMaterial::where('slug', $slug)->firstOrFail();

        // Round stories for this category
        $stories = Story::where('is_active', true)
            ->where('type', 'video')
            ->where('format', 'short')
            ->where(function ($query) use ($material) {
                $query->where('category', $material->category)
                    ->orWhere('category', 'all');
            })
            ->orderBy('is_trending', 'desc')
            ->get();

        $comments = Comment::where('commentable_type', 'material')
            ->where('commentable_id', $material->id)
            ->where('is_approved', true)
            ->latest()
            ->get();

        $seo = SeoMeta::where('page_key', 'material-'.$slug)->first() ?? (object) [
            'meta_title' => $material->title.' | English Mama Worksheets',
            'meta_title_pl' => ($material->title_pl ?: $material->title).' | English Mama',
            'meta_description' => $material->description,
            'meta_description_pl' => $material->description_pl ?: $material->description,
            'keywords' => 'english worksheet, '.$material->category.', pdf workbook uk',
            'og_image' => $material->preview_image,
        ];

        $relatedMaterials = LearningMaterial::where('id', '!=', $material->id)->take(3)->get();
        $settings = SiteSetting::pluck('value', 'key');

        $item = [
            'id' => $material->id,
            'slug' => $material->slug,
            'name' => $material->title,
            'name_pl' => $material->title_pl,
            'category' => $material->category,
            'level' => $material->level,
            'price' => (float) $material->price,
            'currency' => 'GBP',
            'unit' => $material->type,
            'description' => $material->description,
            'description_pl' => $material->description_pl,
            'features' => [
                'Instant high-speed Cloudflare delivery',
                'Full printable PDF worksheet',
                'Audio transcriptions & phonetic keys',
                'Lifetime access in Customer Dashboard',
            ],
            'features_pl' => [
                'Błyskawiczne pobieranie z chmury Cloudflare',
                'Kompletny plik PDF gotowy do druku',
                'Transkrypcje audio i zapis fonetyczny',
                'Dostęp bez limitu w Panelu Klienta',
            ],
            'icon' => '📄',
            'image_url' => $material->preview_image,
            'video_url' => $material->trial_video_url,
            'trial_video_url' => $material->trial_video_url,
            'file_url' => $material->isFree() ? $material->file_url : null,
            'free_preview_text' => $material->free_preview_text,
            'locked_content_summary' => $material->locked_content_summary,
            'storage_provider' => $material->storage_provider,
            'downloads_count' => $material->downloads_count,
        ];

        return Inertia::render('Detail', [
            'item' => $item,
            'itemType' => 'material',
            'stories' => $stories,
            'comments' => $comments,
            'seo' => $seo,
            'related' => $relatedMaterials->map->toVisitorArray()->values(),
            'settings' => $settings,
        ]);
    }
}
