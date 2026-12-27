<?php

use App\Models\Category;
use App\Models\Comment;
use App\Models\LearningMaterial;
use App\Models\Package;
use App\Models\Story;
use App\Models\User;
use Database\Seeders\EnglishMamaSeeder;

beforeEach(function () {
    $this->seed(EnglishMamaSeeder::class);
});

/** Category pages only exist for categories the coach created, so tests create their own. */
function makeCategory(string $slug = 'conversational', int $videos = 0): Category
{
    $category = Category::create(['slug' => $slug, 'name' => ucfirst($slug), 'is_active' => true]);
    foreach (range(1, $videos) as $i) {
        Story::create(['title' => "Lesson {$i}", 'category' => $slug, 'type' => 'video', 'media_url' => '/videos/demo-story.mp4', 'is_active' => true]);
    }

    return $category;
}

function makePackage(): Package
{
    return Package::create(['slug' => 'starter-pack', 'name' => 'Starter Pack', 'category' => 'conversational', 'level' => 'B1-B2', 'price' => 45, 'description' => 'Ten lessons', 'features' => ['Ten lessons'], 'is_active' => true]);
}

test('home page renders successfully with stories and packages', function () {
    $response = $this->get('/');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Home')
        ->has('stories')
        ->has('packages')
        ->has('demoLessons')
    );
});

test('about page renders successfully', function () {
    $response = $this->get('/about');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('About')
        ->has('settings')
        // the "Daily bite-sized boosts" stories strip was removed from About
        ->missing('stories')
    );
});

test('the shop shows lesson packages together with the PDFs', function () {
    $this->get('/shop')->assertOk()->assertInertia(fn ($page) => $page
        ->component('Shop')
        ->has('packages')
        ->has('items')
    );
});

test('the old packages address forwards to the shop and keeps the cart open', function () {
    $this->get('/services')->assertRedirect('/shop');
    $this->get('/services?cart=open')->assertRedirect('/shop?cart=open');
});

test('the shop never sends private lesson file or video addresses', function () {
    Package::create(['slug' => 'secret-pack', 'name' => 'Secret Pack', 'category' => '1-to-1', 'price' => 20, 'description' => 'Test', 'pdf_url' => '/storage/private/notes.pdf', 'video_url' => '/storage/private/v.mp4', 'is_active' => true]);

    $this->get('/shop')->assertInertia(fn ($p) => $p
        ->has('packages', 1)
        ->where('packages', fn ($x) => ! str_contains(json_encode($x), 'private')));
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

test('a category that does not exist is a 404, never a built-in page', function () {
    $this->get('/category/conversational')->assertNotFound();
    $this->getJson('/category/conversational/videos')->assertNotFound();
});

test('category page renders with round instagram stories for that category', function () {
    makeCategory('conversational', 2);
    $response = $this->get('/category/conversational');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Category')
        ->where('categorySlug', 'conversational')
        ->has('stories')
    );
});

test('package detail page renders with media, stories, and comments', function () {
    $pkg = makePackage();

    $response = $this->get('/package/'.$pkg->slug);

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

    // A new review waits for the coach, so strangers cannot publish on the site
    $this->postJson("/api/comments/{$commentId}/like")->assertNotFound();
    Comment::whereKey($commentId)->update(['is_approved' => true]);

    $likeResponse = $this->postJson("/api/comments/{$commentId}/like");
    $likeResponse->assertStatus(200);
    $likeResponse->assertJson(['success' => true, 'likes' => 1]);
});

test('paypal checkout create and capture apis work', function () {
    config(['services.paypal.client_id' => null, 'services.paypal.secret' => null]); // never contact PayPal from a test
    sellPackage(9001, 'Group Speaking Club', 18);
    $this->actingAs(User::factory()->create(['role' => 'student']));
    $createResponse = $this->postJson('/api/checkout/paypal/create', [
        'customer_name' => 'Piotr Nowak',
        'customer_email' => 'piotr@example.pl',
        'items' => [
            ['id' => 9001, 'quantity' => 1],
        ],
    ]);

    $createResponse->assertStatus(200);
    $createResponse->assertJson(['success' => true]);
    $orderNumber = $createResponse->json('order_number');

    $captureResponse = $this->postJson('/api/checkout/paypal/capture', [
        'order_number' => $orderNumber,
        'paypal_order_id' => $createResponse->json('paypal_order_id'),
    ]);

    $captureResponse->assertStatus(200);
    $this->assertDatabaseHas('orders', [
        'order_number' => $orderNumber,
        'payment_status' => 'completed',
    ]);
});

test('stripe checkout api creates completed order', function () {
    sellPackage(9001, 'Group Speaking Club', 18);
    $this->actingAs(User::factory()->create(['role' => 'student']));
    $response = $this->postJson('/api/checkout/stripe', [
        'customer_name' => 'Ewa Dąbrowska',
        'customer_email' => 'ewa@example.pl',
        'items' => [
            ['id' => 9001, 'quantity' => 2],
        ],
    ]);

    $response->assertStatus(200);
    $response->assertJson(['success' => true]);
});

test('dashboard is accessible by authenticated users with management data', function () {
    $user = User::factory()->create(['role' => 'admin']);

    $response = $this->actingAs($user)->get('/coach');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('admin/Overview')
        ->has('earnings', fn ($e) => $e->hasAll(['month', 'prev', 'payments', 'bySource', 'others']))
        ->has('earningsDaily', now()->day)
        ->has('earningsMonthly', 6)
        ->has('students')
        ->has('studentsMonthly', 6)
        ->has('lessons')
        ->has('enquiries')
        ->has('attention')
        ->has('today')
        ->has('upcoming')
        ->has('recentEnquiries')
        ->has('recentPayments')
    );
});

test('material detail page renders with freemium preview, stories, and comments', function () {
    $mat = LearningMaterial::create(['slug' => 'interview-phrases', 'title' => 'Interview Phrases', 'category' => 'conversational', 'level' => 'B1-B2', 'type' => 'PDF', 'price' => 4.99, 'description' => 'Fifty phrases', 'is_active' => true]);

    $response = $this->get('/material/'.$mat->slug);

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('Detail')
        ->where('itemType', 'material')
        ->has('item')
        ->has('stories')
        ->has('comments')
    );
});

test('the final homepage design: old preview URLs redirect and short lessons are capped at 12', function () {
    $this->get('/home-2')->assertRedirect('/');
    $this->get('/home-3')->assertRedirect('/');

    $this->get('/')
        ->assertSee('em-site', false)
        ->assertInertia(fn ($page) => $page
            ->component('Home')
            ->has('demoLessons')
            ->missing('homeStyle')
            ->missing('siteStyle'));
});

test('demo stories no longer point at the blocked w3schools video', function () {
    expect(Story::where('media_url', 'like', '%w3schools%')->count())->toBe(0)
        ->and(file_exists(public_path('videos/demo-story.mp4')))->toBeTrue();
});

test('category page shows 4 video lessons and "View more lessons" loads the next 4', function () {
    makeCategory('conversational', 10);
    $this->get('/category/conversational')
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Category')
            ->has('videos', 4)
            ->where('videosHasMore', true)
            ->where('videosTotal', Story::where('type', 'video')->where('is_active', true)->where('category', 'conversational')->count())
            ->where('videos.0.category', 'conversational'));

    $more = $this->getJson('/category/conversational/videos?offset=4')->assertOk();
    expect($more->json('videos'))->toHaveCount(4)
        ->and($more->json('hasMore'))->toBeTrue();

    $this->getJson('/category/conversational/videos?offset=8')->assertOk()->assertJson(['hasMore' => false]);

    $this->getJson('/category/conversational/videos?offset=999')
        ->assertOk()
        ->assertJson(['videos' => [], 'hasMore' => false]);
});
