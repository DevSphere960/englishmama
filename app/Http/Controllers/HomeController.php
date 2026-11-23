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

        $categoryVideos = [
            [
                'slug' => 'conversational',
                'title' => 'Conversational English & Real Slang',
                'title_pl' => 'Swobodne Konwersacje & Prawdziwy Slang',
                'icon' => '💬',
                'desc' => 'Overcome your speaking fear with natural British phrasing and zero awkward silences.',
                'desc_pl' => 'Przełam barierę językową i rozmawiaj swobodnie bez stresu.',
                'videos' => Story::where('category', 'conversational')->where('type', 'video')->where('is_active', true)->take(4)->get(),
            ],
            [
                'slug' => 'business',
                'title' => 'Business, Tech & Career English',
                'title_pl' => 'Angielski w Biznesie, IT i Pracy',
                'icon' => '💼',
                'desc' => 'Lead boardroom meetings, ace corporate tech interviews and write persuasive emails.',
                'desc_pl' => 'Pewność siebie na spotkaniach w korporacji, rozmowach rekrutacyjnych i w mailach.',
                'videos' => Story::where('category', 'business')->where('type', 'video')->where('is_active', true)->take(4)->get(),
            ],
            [
                'slug' => 'grammar',
                'title' => 'Grammar Traps & Polish False Friends',
                'title_pl' => 'Gramatyka bez Bólu & Fałszywi Przyjaciele',
                'icon' => '✍️',
                'desc' => 'Untangle English tenses and tricky pitfalls designed specifically for Polish minds.',
                'desc_pl' => 'Proste wyjaśnienie czasów i pułapek językowych dopasowane do polskich nawyków.',
                'videos' => Story::where('category', 'grammar')->where('type', 'video')->where('is_active', true)->take(4)->get(),
            ],
            [
                'slug' => 'listening',
                'title' => 'British Accent & Rapid Listening Hub',
                'title_pl' => 'Rozumienie ze Słuchu & Akcent Brytyjski',
                'icon' => '🎧',
                'desc' => 'Train your ears to understand rapid connected speech at the station, pub and office.',
                'desc_pl' => 'Trenuj ucho, aby rozumieć szybką mowę w metrze, w pracy i w rozmowie na żywo.',
                'videos' => Story::where('category', 'listening')->where('type', 'video')->where('is_active', true)->take(4)->get(),
            ],
            [
                'slug' => 'roleplays',
                'title' => 'Travel & Real-Life UK Roleplays',
                'title_pl' => 'Podróże, Lotniska & Scenki z Życia w UK',
                'icon' => '🎭',
                'desc' => 'Navigate airports, cafes, hotels, doctor appointments and emergencies like a London local.',
                'desc_pl' => 'Praktyczne scenki sytuacyjne: lotnisko, kawiarnia, hotel i wizyta u lekarza.',
                'videos' => Story::where('category', 'roleplays')->where('type', 'video')->where('is_active', true)->take(4)->get(),
            ],
        ];

        $seo = SeoMeta::where('page_key', 'home')->first();
        $settings = SiteSetting::pluck('value', 'key');

        return Inertia::render('Home', [
            'stories' => $stories,
            'packages' => $packages,
            'categoryVideos' => $categoryVideos,
            'learningTabs' => $groupedMaterials,
            'comments' => $comments,
            'seo' => $seo,
            'settings' => $settings,
        ]);
    }
}
