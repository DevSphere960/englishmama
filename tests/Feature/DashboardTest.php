<?php

use App\Models\User;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertRedirect('/student');
    $this->get('/student')->assertOk();
});

test('students see their own dashboard, not the management panel', function () {
    $student = User::factory()->create(['role' => 'student']);

    $this->actingAs($student)
        ->get(route('student.dashboard'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('StudentDashboard'));
});

test('coaches see the management panel', function () {
    $coach = User::factory()->create(['role' => 'admin']);

    $this->actingAs($coach)
        ->get(route('coach.home'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/Overview'));
});

test('students cannot use admin management routes', function () {
    $student = User::factory()->create(['role' => 'student']);

    $this->actingAs($student)->post(route('admin.settings.update'), ['paypal_client_id' => 'x'])->assertForbidden();
    $this->actingAs($student)->post(route('admin.seo.update'), [])->assertForbidden();
});
