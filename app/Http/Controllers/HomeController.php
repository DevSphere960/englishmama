<?php

namespace App\Http\Controllers;

use App\Models\Comment;
use App\Models\DemoLesson;
use App\Models\Package;
use App\Models\SeoMeta;
use App\Models\SiteSetting;
use App\Models\Story;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function index(): Response
    {
        $stories = Story::where('is_active', true)
            ->where('type', 'video')
            ->where('format', 'short') // only video shorts go in the round stories bar
            ->orderBy('sort_order', 'asc')
            ->get();

        $packages = Package::where('is_active', true)->get();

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
            'comments' => $comments,
            'seo' => $seo,
            'settings' => $settings,
        ]);
    }
}
