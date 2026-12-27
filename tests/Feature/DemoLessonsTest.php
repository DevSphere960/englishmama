<?php

use App\Models\DemoLesson;
use App\Models\Story;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

function demoCoach(): User
{
    return User::factory()->create(['role' => 'admin']);
}

test('only visible demo lessons reach the Free Trial page, featured first', function () {
    DemoLesson::create(['title' => 'Plain', 'media_url' => '/a.mp4', 'sort_order' => 1]);
    DemoLesson::create(['title' => 'Star', 'media_url' => '/b.mp4', 'is_featured' => true, 'sort_order' => 2]);
    DemoLesson::create(['title' => 'Hidden', 'media_url' => '/c.mp4', 'is_active' => false]);

    $this->get('/booking')->assertInertia(fn ($p) => $p
        ->component('Booking')
        ->has('demoLessons', 2)
        ->where('demoLessons.0.title', 'Star')
        ->where('demoLessons.1.title', 'Plain'));
});

test('a coach can add, hide and delete a demo lesson', function () {
    $coach = demoCoach();

    $this->actingAs($coach)->post('/admin/demo-lessons', [
        'title' => 'Coffee Order',
        'media_url' => 'https://www.youtube.com/watch?v=abc',
        'storage_provider' => 'custom',
        'level' => 'Beginner',
        'is_active' => true,
        'is_featured' => false,
    ])->assertRedirect();

    $lesson = DemoLesson::firstOrFail();
    expect($lesson->title)->toBe('Coffee Order')->and($lesson->level)->toBe('Beginner');

    $this->actingAs($coach)->post("/admin/demo-lessons/{$lesson->id}/toggle")->assertRedirect();
    expect($lesson->fresh()->is_active)->toBeFalse();

    $this->actingAs($coach)->delete("/admin/demo-lessons/{$lesson->id}")->assertRedirect();
    expect(DemoLesson::count())->toBe(0);
});

test('a demo lesson needs a video', function () {
    $this->actingAs(demoCoach())->post('/admin/demo-lessons', ['title' => 'No Video'])
        ->assertSessionHasErrors('media_url');
    expect(DemoLesson::count())->toBe(0);
});

test('the demo lessons manager is for coaches only', function () {
    $this->get('/coach/demo-lessons')->assertRedirect('/coach');
    $this->actingAs(User::factory()->create(['role' => 'student']))->get('/coach/demo-lessons')->assertForbidden();
    $this->actingAs(demoCoach())->get('/coach/demo-lessons')->assertInertia(fn ($p) => $p->component('admin/DemoLessons'));
});

test('a play is counted, but only for visible lessons', function () {
    $shown = DemoLesson::create(['title' => 'A', 'media_url' => '/a.mp4']);
    $hidden = DemoLesson::create(['title' => 'B', 'media_url' => '/b.mp4', 'is_active' => false]);

    $this->postJson("/api/demo-lessons/{$shown->id}/view")->assertOk();
    $this->postJson("/api/demo-lessons/{$hidden->id}/view")->assertOk();

    expect($shown->fresh()->views_count)->toBe(1)->and($hidden->fresh()->views_count)->toBe(0);
});

test('stories and videos no longer accept PDFs', function () {
    $coach = demoCoach();

    $this->actingAs($coach)->post('/admin/stories', [
        'title' => 'Reel', 'category' => 'all', 'type' => 'pdf', 'media_url' => 'https://example.com/v.mp4',
    ])->assertSessionHasErrors('type');

    $this->actingAs($coach)->post('/admin/stories', [
        'title' => 'Reel', 'category' => 'all', 'media_url' => 'https://example.com/v.mp4',
    ])->assertRedirect();
    expect(Story::first()->type)->toBe('video');
});

test('a Short goes in the stories bar and a Video stays in the video lists only', function () {
    $coach = demoCoach();

    foreach (['short', 'video'] as $format) {
        $this->actingAs($coach)->post('/admin/stories', [
            'title' => ucfirst($format).' One', 'category' => 'all', 'format' => $format,
            'media_url' => 'https://example.com/v.mp4',
        ])->assertRedirect();
    }

    expect(Story::where('title', 'Video One')->value('format'))->toBe('video')
        ->and(Story::where('title', 'Short One')->value('format'))->toBe('short');

    $this->get('/')->assertInertia(fn ($p) => $p
        ->where('stories', fn ($stories) => collect($stories)->pluck('title')->all() === ['Short One']));
});

test('demo lesson videos can be uploaded in pieces', function () {
    $coach = demoCoach();
    $id = (string) Str::uuid();

    $this->actingAs($coach)->post('/admin/uploads/chunk', [
        'upload_id' => $id, 'index' => 0,
        'chunk' => UploadedFile::fake()->create('chunk', 64),
    ])->assertOk();

    $this->actingAs($coach)->post('/admin/uploads/finish', [
        'upload_id' => $id, 'total' => 1, 'name' => 'lesson.mp4', 'folder' => 'demo-lessons/media',
    ])->assertOk()->assertJsonPath('url', fn ($u) => str_starts_with($u, '/storage/demo-lessons/media/'));
});

test('demo lesson covers can be PNG, JPG, SVG or TIFF', function () {
    Storage::fake('public');
    $coach = demoCoach();
    $svg = UploadedFile::fake()->createWithContent('logo.svg', '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="10" height="10"/></svg>');

    $tiff = tempnam(sys_get_temp_dir(), 't').'.tiff';
    $im = new Imagick;
    $im->newImage(20, 20, new ImagickPixel('pink'));
    $im->setImageFormat('tiff');
    $im->writeImage($tiff);

    $files = [
        'png' => UploadedFile::fake()->image('a.png'),
        'jpg' => UploadedFile::fake()->image('a.jpg'),
        'jpeg' => UploadedFile::fake()->image('a.jpeg'),
        'svg' => $svg,
        'tiff' => new UploadedFile($tiff, 'a.tiff', 'image/tiff', null, true),
    ];

    foreach ($files as $ext => $file) {
        $this->actingAs($coach)->post('/admin/demo-lessons', [
            'title' => "Cover {$ext}", 'media_url' => 'https://youtu.be/x', 'storage_provider' => 'local', 'thumbnail_file' => $file,
        ])->assertSessionHasNoErrors();
    }

    $urls = DemoLesson::orderBy('id')->pluck('thumbnail_url', 'title');
    expect($urls['Cover png'])->toEndWith('.png')
        ->and($urls['Cover svg'])->toEndWith('.svg')
        ->and($urls['Cover tiff'])->toEndWith('.png'); // TIFF is turned into PNG so every browser can show it
});

test('demo lesson covers refuse scripted SVG and other file types', function () {
    $coach = demoCoach();
    $bad = UploadedFile::fake()->createWithContent('x.svg', '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');

    $this->actingAs($coach)->post('/admin/demo-lessons', ['title' => 'Bad', 'media_url' => 'https://youtu.be/x', 'thumbnail_file' => $bad])
        ->assertSessionHasErrors('media_url');
    $this->actingAs($coach)->post('/admin/demo-lessons', ['title' => 'Doc', 'media_url' => 'https://youtu.be/x', 'thumbnail_file' => UploadedFile::fake()->create('a.pdf', 10, 'application/pdf')])
        ->assertSessionHasErrors('thumbnail_file');
    expect(DemoLesson::count())->toBe(0);
});
