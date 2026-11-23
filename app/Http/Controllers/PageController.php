<?php

namespace App\Http\Controllers;

use App\Models\Comment;
use App\Models\LearningMaterial;
use App\Models\Package;
use App\Models\SeoMeta;
use App\Models\SiteSetting;
use App\Models\Story;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PageController extends Controller
{
    public function about()
    {
        $seo = SeoMeta::where('page_key', 'about')->first();
        $settings = SiteSetting::pluck('value', 'key');
        $stories = Story::where('is_active', true)->take(6)->get();

        return Inertia::render('About', [
            'seo' => $seo,
            'settings' => $settings,
            'stories' => $stories,
        ]);
    }

    public function services()
    {
        $packages = Package::where('is_active', true)->get();
        $materials = LearningMaterial::where('is_active', true)->get();
        $seo = SeoMeta::where('page_key', 'services')->first();
        $settings = SiteSetting::pluck('value', 'key');
        $stories = Story::where('is_active', true)->get();

        return Inertia::render('Services', [
            'packages' => $packages,
            'materials' => $materials,
            'seo' => $seo,
            'settings' => $settings,
            'stories' => $stories,
        ]);
    }

    public function booking()
    {
        $seo = SeoMeta::where('page_key', 'booking')->first();
        $settings = SiteSetting::pluck('value', 'key');
        $packages = Package::where('is_active', true)->select('id', 'name', 'name_pl', 'price', 'category')->get();

        return Inertia::render('Booking', [
            'seo' => $seo,
            'settings' => $settings,
            'packages' => $packages,
        ]);
    }

    public function contact()
    {
        $seo = SeoMeta::where('page_key', 'contact')->first();
        $settings = SiteSetting::pluck('value', 'key');

        return Inertia::render('Contact', [
            'seo' => $seo,
            'settings' => $settings,
        ]);
    }

    public function category($slug)
    {
        $seoKey = 'category-' . $slug;
        $seo = SeoMeta::where('page_key', $seoKey)->first() ?? SeoMeta::where('page_key', 'services')->first();

        // Round stories specifically for this category or all
        $stories = Story::where('is_active', true)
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

        $materials = LearningMaterial::where('is_active', true)
            ->where('category', $slug)
            ->get();

        $settings = SiteSetting::pluck('value', 'key');

        return Inertia::render('Category', [
            'categorySlug' => $slug,
            'stories' => $stories,
            'packages' => $packages,
            'materials' => $materials,
            'seo' => $seo,
            'settings' => $settings,
        ]);
    }

    public function packageDetail($slug)
    {
        $package = Package::where('slug', $slug)->firstOrFail();
        
        // Stories for this package category (round instagram stories on detail page)
        $stories = Story::where('is_active', true)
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

        $seo = SeoMeta::where('page_key', 'package-' . $slug)->first() ?? (object) [
            'meta_title' => $package->name . ' | English Mama Coaching',
            'meta_title_pl' => ($package->name_pl ?: $package->name) . ' | English Mama',
            'meta_description' => $package->description,
            'meta_description_pl' => $package->description_pl ?: $package->description,
            'keywords' => 'english lesson, ' . $package->category . ', english coaching uk',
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
}
