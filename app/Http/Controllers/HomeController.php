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
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /** Most videos shown at once in "Short lessons by category". */
    public function index(): Response
    {
        $stories = Story::where('is_active', true)
            ->where('type', 'video')
            ->where('format', 'short') // only video shorts go in the round stories bar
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
                    'materials' => $items->map->toVisitorArray()->values(),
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
                    'materials' => $items->map->toVisitorArray()->values(),
                ];
            }
        }

        $comments = Comment::where('is_approved', true)
            ->latest()
            ->take(8)
            ->get();

        $seo = SeoMeta::where('page_key', 'home')->first();
        $settings = SiteSetting::pluck('value', 'key');

        return Inertia::render('Home', [
            'stories' => $stories,
            'packages' => $packages,
            'demoLessons' => DemoLesson::visible()->get(),
            'learningTabs' => $groupedMaterials,
            'comments' => $comments,
            'seo' => $seo,
            'settings' => $settings,
        ]);
    }
}
