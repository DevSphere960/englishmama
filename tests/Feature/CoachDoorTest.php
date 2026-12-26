<?php

use App\Models\User;

test('visitors see the coach sign-in page at /coach', function () {
    $this->get('/coach')->assertOk()->assertInertia(fn ($page) => $page->component('CoachLogin'));
});

test('guests opening a coach page are sent to the coach door', function () {
    $this->get('/coach/calendar')->assertRedirect('/coach');
});

test('a coach can sign in at the coach door', function () {
    $coach = User::factory()->create(['role' => 'admin', 'password' => 'Str0ng!Pass#2026']);

    $this->post('/coach/login', ['email' => $coach->email, 'password' => 'Str0ng!Pass#2026'])
        ->assertRedirect('/coach');
    $this->assertAuthenticatedAs($coach);
    $this->get('/coach')->assertOk()->assertInertia(fn ($page) => $page->component('admin/Overview'));
});

test('a student cannot sign in at the coach door', function () {
    $student = User::factory()->create(['role' => 'student', 'password' => 'Str0ng!Pass#2026']);

    $this->post('/coach/login', ['email' => $student->email, 'password' => 'Str0ng!Pass#2026'])
        ->assertSessionHasErrors('email');
    $this->assertGuest();
});

test('a wrong password is refused at the coach door', function () {
    $coach = User::factory()->create(['role' => 'admin', 'password' => 'Str0ng!Pass#2026']);

    $this->post('/coach/login', ['email' => $coach->email, 'password' => 'nope'])
        ->assertSessionHasErrors('email');
    $this->assertGuest();
});

test('a signed-in student opening /coach is sent to the student space', function () {
    $this->actingAs(User::factory()->create(['role' => 'student']))
        ->get('/coach')->assertRedirect('/student');
});
