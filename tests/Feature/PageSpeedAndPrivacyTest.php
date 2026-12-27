<?php

use App\Models\SiteSetting;
use App\Models\Story;
use App\Support\Images;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

test('no page shows visitors a secret setting', function (string $url) {
    SiteSetting::set('r2_secret_access_key', 'TOP-SECRET-R2');
    SiteSetting::set('r2_access_key_id', 'TOP-SECRET-ID');
    SiteSetting::set('some_future_setting', 'TOP-SECRET-NEW');
    SiteSetting::set('phone', '+44 1234 567');

    $this->get($url)->assertOk()->assertDontSee('TOP-SECRET', false)->assertSee('+44 1234 567', false);
})->with(['/', '/about', '/booking', '/contact', '/shop', '/login', '/coach']);

test('a big cover is saved as a small WebP', function () {
    $file = Images::shrinkUpload(UploadedFile::fake()->image('cover.jpg', 2000, 1000));
    [$w, $h, $type] = getimagesize($file->getRealPath());

    expect([$w, $h, $type])->toBe([900, 450, IMAGETYPE_WEBP]);
});

test('a picture that is not JPG or PNG stays as it is', function () {
    $svg = UploadedFile::fake()->createWithContent('a.svg', '<svg xmlns="http://www.w3.org/2000/svg"/>');

    expect(Images::shrinkUpload($svg))->toBe($svg);
});

test('old covers are made lighter and the original is kept', function () {
    Storage::fake('public');
    $path = UploadedFile::fake()->image('old.jpg', 1600, 1600)->store('stories/thumbnails', 'public');
    $story = Story::create(['title' => 'Old', 'type' => 'video', 'media_url' => 'https://example.com/v.mp4', 'thumbnail_url' => '/storage/'.$path]);

    $this->artisan('images:shrink')->assertSuccessful();

    $new = $story->fresh()->thumbnail_url;
    expect($new)->toEndWith('-small.webp');
    Storage::disk('public')->assertExists([$path, str_replace('/storage/', '', $new)]);
});
