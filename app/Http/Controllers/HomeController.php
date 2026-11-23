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

class HomeController extends Controller
{
    public function index()
    {
        $stories = Story::where('is_active', true)
            ->orderBy('sort_order', 'asc')
            ->get();

        $packages = Package::where('is_active', true)->get();

        $rawMaterials = LearningMaterial::where('is_active', true)->get();
        $groupedMaterials = [
            [
                'id' => 'listening',
                'label' => 'Listening',
                'icon' => '🎧',
                'materials' => $rawMaterials->where('category', 'listening')->values(),
            ],
            [
                'id' => 'vocabulary',
                'label' => 'Vocabulary',
                'icon' => '📚',
                'materials' => $rawMaterials->where('category', 'vocabulary')->values(),
            ],
            [
                'id' => 'roleplays',
                'label' => 'Role-plays',
                'icon' => '🎭',
                'materials' => $rawMaterials->where('category', 'roleplays')->values(),
            ],
            [
                'id' => 'grammar',
                'label' => 'Grammar',
                'icon' => '✍️',
                'materials' => $rawMaterials->where('category', 'grammar')->values(),
            ],
        ];

        $comments = Comment::where('is_approved', true)
            ->latest()
            ->take(8)
            ->get();

        $seo = SeoMeta::where('page_key', 'home')->first();
        $settings = SiteSetting::pluck('value', 'key');

        return Inertia::render('Home', [
            'stories' => $stories,
            'packages' => $packages,
            'learningTabs' => $groupedMaterials,
            'comments' => $comments,
            'seo' => $seo,
            'settings' => $settings,
        ]);
    }
}
