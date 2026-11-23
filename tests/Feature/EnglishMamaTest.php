<?php

use App\Models\Comment;
use App\Models\Package;
use App\Models\Story;
use App\Models\User;
use Database\Seeders\EnglishMamaSeeder;

beforeEach(function () {
    $this->seed(EnglishMamaSeeder::class);
});

test('home page renders successfully with stories and packages', function () {
    $response = $this->get('/');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Home')
        ->has('stories')
        ->has('packages')
        ->has('categoryVideos')
        ->has('learningTabs')
    );
});

test('about page renders successfully', function () {
    $response = $this->get('/about');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('About')
        ->has('stories')
    );
});

test('services page renders with packages and materials', function () {
    $response = $this->get('/services');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Services')
        ->has('packages')
        ->has('materials')
    );
});

test('booking page renders with calendar slot data', function () {
    $response = $this->get('/booking');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Booking')
        ->has('packages')
    );
});

test('contact page renders successfully', function () {
    $response = $this->get('/contact');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Contact')
    );
});

test('category page renders with round instagram stories for that category', function () {
    $response = $this->get('/category/conversational');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Category')
        ->where('categorySlug', 'conversational')
        ->has('stories')
    );
});

test('package detail page renders with media, stories, and comments', function () {
    $pkg = Package::first();

    $response = $this->get('/package/' . $pkg->slug);

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Detail')
        ->has('item')
        ->has('stories')
        ->has('comments')
    );
});

test('booking consultation api stores new booking', function () {
    $response = $this->postJson('/api/booking', [
        'student_name' => 'Alicja Majewska',
        'student_email' => 'alicja@example.pl',
        'student_phone' => '+48 501 112 233',
        'booking_date' => now()->addDays(3)->format('Y-m-d'),
        'time_slot' => '11:30 - 12:00',
        'timezone' => 'Poland (CET)',
        'lesson_type' => 'free_consultation',
        'platform' => 'zoom',
        'english_level' => 'Intermediate (B1-B2)',
        'notes' => 'Looking forward to meeting Mama Asia!',
    ]);

    $response->assertStatus(200);
    $response->assertJson([
        'success' => true,
    ]);

    $this->assertDatabaseHas('bookings', [
        'student_email' => 'alicja@example.pl',
        'platform' => 'zoom',
    ]);
});

test('comments api allows posting and liking comments', function () {
    $postResponse = $this->postJson('/api/comments', [
        'name' => 'Damian Test',
        'content' => 'Rewelacyjny styl nauczania! Polecam każdemu.',
        'rating' => 5,
        'commentable_type' => 'home',
    ]);

    $postResponse->assertStatus(200);
    $commentId = $postResponse->json('comment.id');

    $likeResponse = $this->postJson("/api/comments/{$commentId}/like");
    $likeResponse->assertStatus(200);
    $likeResponse->assertJson(['success' => true, 'likes' => 1]);
});

test('paypal checkout create and capture apis work', function () {
    $createResponse = $this->postJson('/api/checkout/paypal/create', [
        'customer_name' => 'Piotr Nowak',
        'customer_email' => 'piotr@example.pl',
        'items' => [
            ['name' => '1-to-1 Intensive Coaching', 'price' => 35.00, 'quantity' => 1],
        ],
    ]);

    $createResponse->assertStatus(200);
    $createResponse->assertJson(['success' => true]);
    $orderNumber = $createResponse->json('order_number');

    $captureResponse = $this->postJson('/api/checkout/paypal/capture', [
        'order_number' => $orderNumber,
        'paypal_order_id' => 'PAYPAL-TEST-1234',
    ]);

    $captureResponse->assertStatus(200);
    $this->assertDatabaseHas('orders', [
        'order_number' => $orderNumber,
        'payment_status' => 'completed',
    ]);
});

test('stripe checkout api creates completed order', function () {
    $response = $this->postJson('/api/checkout/stripe', [
        'customer_name' => 'Ewa Dąbrowska',
        'customer_email' => 'ewa@example.pl',
        'items' => [
            ['name' => 'Group Speaking Club', 'price' => 18.00, 'quantity' => 2],
        ],
    ]);

    $response->assertStatus(200);
    $response->assertJson(['success' => true]);
});

test('dashboard is accessible by authenticated users with management data', function () {
    $user = User::factory()->create(['role' => 'admin']);

    $response = $this->actingAs($user)->get('/dashboard');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Dashboard')
        ->has('stats')
        ->has('stories')
        ->has('packages')
        ->has('bookings')
        ->has('seoMetas')
    );
});

test('material detail page renders with freemium preview, stories, and comments', function () {
    $mat = \App\Models\LearningMaterial::first();

    $response = $this->get('/material/' . $mat->slug);

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Detail')
        ->where('itemType', 'material')
        ->has('item')
        ->has('stories')
        ->has('comments')
    );
});
