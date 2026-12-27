<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Support\ShopContent;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ShopPageController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/ShopPage', [
            'content' => ShopContent::get(),
            'defaults' => ShopContent::defaults(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $text = fn (string $path, int $max) => [
            "$path" => ['nullable', 'array'],
            "$path.en" => ['nullable', 'string', "max:$max"],
            "$path.pl" => ['nullable', 'string', "max:$max"],
        ];

        $rules = [];
        foreach ([
            'hero.eyebrow' => 80, 'hero.title' => 90, 'hero.highlight' => 70, 'hero.description' => 400,
            'lessons.title' => 80, 'lessons.description' => 300,
            'pdfs.title' => 80, 'pdfs.description' => 300,
            'nudge.title' => 120, 'nudge.text' => 300, 'nudge.button' => 50,
            'faq_title' => 90,
            'cta.title' => 120, 'cta.text' => 300, 'cta.button' => 50,
        ] as $path => $max) {
            $rules += $text($path, $max);
        }
        $rules += ['promises' => ['nullable', 'array', 'max:6']] + $text('promises.*.title', 50) + $text('promises.*.text', 70);
        $rules += ['faq' => ['nullable', 'array', 'max:12']] + $text('faq.*.q', 160) + $text('faq.*.a', 900);

        $data = $request->validate($rules);
        ShopContent::save($data);

        return back()->with('success', 'Shop page saved.');
    }

    public function reset(): RedirectResponse
    {
        ShopContent::reset();

        return back()->with('success', 'The Shop page text is back to the starter text.');
    }
}
