<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Comment;
use App\Models\LearningMaterial;
use App\Models\Package;
use App\Models\SeoMeta;
use App\Models\SiteSetting;
use App\Models\Story;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /** Most videos shown at once in "Short lessons by category". */
    private const MAX_VIDEOS = 12;

    public function index(): Response
    {
        $stories = Story::where('is_active', true)
            ->where('format', 'short') // only shorts go in the round stories bar
            ->orderBy('sort_order', 'asc')
            ->get();

        $packages = Package::where('is_active', true)->get();

        $rawMaterials = LearningMaterial::where('is_active', true)->get();
        $dbCategories = Category::where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        // Build Learning Hub tabs dynamically from DB categories + any extra material categories
        $groupedMaterials = [];
        $seenMaterialCats = [];
        foreach ($dbCategories as $cat) {
            $items = $rawMaterials->where('category', $cat->slug)->values();
            if ($items->isNotEmpty()) {
                $groupedMaterials[] = [
                    'id' => $cat->slug,
                    'label' => $cat->name,
                    'label_pl' => $cat->name_pl,
                    'icon' => $cat->icon ?: '📚',
                    'materials' => $items,
                ];
                $seenMaterialCats[] = $cat->slug;
            }
        }
        foreach ($rawMaterials->groupBy('category') as $catSlug => $items) {
            if ($catSlug && ! in_array($catSlug, $seenMaterialCats, true)) {
                $groupedMaterials[] = [
                    'id' => $catSlug,
                    'label' => ucfirst(str_replace('-', ' ', $catSlug)),
                    'label_pl' => ucfirst(str_replace('-', ' ', $catSlug)),
                    'icon' => '📚',
                    'materials' => $items->values(),
                ];
            }
        }

        $comments = Comment::where('is_approved', true)
            ->latest()
            ->take(8)
            ->get();

        // "Short lessons by category": at most 12 videos, trending first.
        // "All" shows the 12 trending videos; a category filter shows that category's 12.
        $videoQuery = fn () => Story::where('type', 'video')->where('is_active', true)
            ->orderByDesc('is_trending')->orderBy('sort_order')->orderByDesc('id');
        $videos = fn (string $category) => $videoQuery()->where('category', $category)->take(self::MAX_VIDEOS)->get();
        $trendingVideos = $videoQuery()->take(self::MAX_VIDEOS)->get();

        $categoryVideos = [];
        $seenVideoCats = [];
        foreach ($dbCategories as $cat) {
            $catVids = $videos($cat->slug);
            $categoryVideos[] = [
                'slug' => $cat->slug,
                'title' => $cat->name,
                'title_pl' => $cat->name_pl ?: $cat->name,
                'icon' => $cat->icon ?: '🎬',
                'desc' => $cat->description ?: '',
                'desc_pl' => $cat->description_pl ?: ($cat->description ?: ''),
                'videos' => $catVids,
            ];
            $seenVideoCats[] = $cat->slug;
        }
        foreach ($trendingVideos->pluck('category')->merge(Story::where('type', 'video')->where('is_active', true)->distinct()->pluck('category'))->unique() as $extraSlug) {
            if ($extraSlug && $extraSlug !== 'all' && ! in_array($extraSlug, $seenVideoCats, true)) {
                $categoryVideos[] = [
                    'slug' => $extraSlug,
                    'title' => ucfirst(str_replace('-', ' ', $extraSlug)),
                    'title_pl' => ucfirst(str_replace('-', ' ', $extraSlug)),
                    'icon' => '🎬',
                    'desc' => '',
                    'desc_pl' => '',
                    'videos' => $videos($extraSlug),
                ];
            }
        }

        $seo = SeoMeta::where('page_key', 'home')->first();
        $settings = SiteSetting::pluck('value', 'key');

        return Inertia::render('Home', [
            'stories' => $stories,
            'packages' => $packages,
            'categoryVideos' => $categoryVideos,
            'trendingVideos' => $trendingVideos,
            'learningTabs' => $groupedMaterials,
            'comments' => $comments,
            'seo' => $seo,
            'settings' => $settings,
        ]);
    }
}
