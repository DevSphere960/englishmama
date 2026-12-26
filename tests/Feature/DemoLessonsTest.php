<?php

use App\Models\DemoLesson;
use App\Models\Story;
use App\Models\User;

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
