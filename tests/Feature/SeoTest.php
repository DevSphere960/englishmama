<?php

use App\Models\Category;
use App\Models\Package;
use App\Models\SeoMeta;

test('every main page has its own Google text about English Mama', function () {
    $titles = collect(['/', '/about', '/booking', '/shop', '/contact'])->map(function (string $url) {
        $html = $this->get($url)->assertOk()->getContent();
        preg_match('/<title[^>]*>\s*(.*?)\s*<\/title>/s', $html, $title);
        preg_match('/name="description" content="([^"]*)"/', $html, $description);
        preg_match('/name="keywords" content="([^"]*)"/', $html, $keywords);

        expect(html_entity_decode($title[1]))->toContain('English Mama')
            ->and(mb_strlen(html_entity_decode($title[1])))->toBeLessThanOrEqual(60)
            ->and(mb_strlen(html_entity_decode($description[1])))->toBeGreaterThan(100)->toBeLessThanOrEqual(165)
            ->and($keywords[1])->toContain('English Mama');

        return $title[1];
    });

    expect($titles->unique())->toHaveCount(5);
});

test('text saved by the coach wins and empty fields keep the built-in text', function () {
    SeoMeta::create(['page_key' => 'about', 'meta_title' => 'Our own title', 'meta_description' => 'Our own text']);

    $this->get('/about')->assertSee('Our own title', false)
        ->assertSee('trenerka angielskiego dla Polaków', false);
});

test('category and package pages use phrases for the skill they teach', function () {
    Category::create(['slug' => 'ace-listening', 'name' => 'Ace Listening', 'description' => 'Ace Listening', 'is_active' => true]);
    Package::create(['slug' => 'exec', 'name' => 'Executive', 'category' => 'business', 'price' => 10, 'description' => 'Short', 'is_active' => true]);

    $this->get('/category/ace-listening')->assertSee('rozumienie ze słuchu angielski', false);
    $this->get('/package/exec')->assertSee('angielski biznesowy online', false)->assertDontSee('english coaching uk', false);
});
