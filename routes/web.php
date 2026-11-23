<?php

use App\Http\Controllers\AdminDashboardController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\GoogleAuthController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\PageController;
use Illuminate\Support\Facades\Route;

// Public Core Pages
Route::get('/', [HomeController::class, 'index'])->name('home');
Route::get('/about', [PageController::class, 'about'])->name('about');
Route::get('/services', [PageController::class, 'services'])->name('services');
Route::get('/booking', [PageController::class, 'booking'])->name('booking');
Route::get('/contact', [PageController::class, 'contact'])->name('contact');

// Category & Detail Pages (with Instagram Stories Bar & Comments)
Route::get('/category/{slug}', [PageController::class, 'category'])->name('category');
Route::get('/package/{slug}', [PageController::class, 'packageDetail'])->name('package.detail');
Route::get('/material/{slug}', [PageController::class, 'materialDetail'])->name('material.detail');
Route::get('/materials/{slug}', [PageController::class, 'materialDetail']);
Route::get('/pdf/{slug}', [PageController::class, 'materialDetail']);
Route::get('/worksheet/{slug}', [PageController::class, 'materialDetail']);

// Google OAuth Authentication
Route::get('/auth/google', [GoogleAuthController::class, 'redirect'])->name('auth.google');
Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback'])->name('auth.google.callback');

// Public Interactive APIs
Route::post('/api/booking', [BookingController::class, 'store'])->name('api.booking.store');
Route::get('/api/booking/available-slots', [BookingController::class, 'availableSlots'])->name('api.booking.slots');
Route::post('/api/comments', [CommentController::class, 'store'])->name('api.comments.store');
Route::post('/api/comments/{comment}/like', [CommentController::class, 'like'])->name('api.comments.like');

// Payment Gateway APIs (PayPal & Stripe)
Route::post('/api/checkout/paypal/create', [CheckoutController::class, 'paypalCreate'])->name('api.checkout.paypal.create');
Route::post('/api/checkout/paypal/capture', [CheckoutController::class, 'paypalCapture'])->name('api.checkout.paypal.capture');
Route::post('/api/checkout/stripe', [CheckoutController::class, 'stripeCheckout'])->name('api.checkout.stripe');

// Authenticated Admin Dashboard & Management Routes
Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');

    // Admin Content Management
    Route::post('/admin/stories', [AdminDashboardController::class, 'storeStory'])->name('admin.stories.store');
    Route::delete('/admin/stories/{story}', [AdminDashboardController::class, 'deleteStory'])->name('admin.stories.delete');
    Route::post('/admin/materials', [AdminDashboardController::class, 'storeMaterial'])->name('admin.materials.store');
    Route::delete('/admin/materials/{material}', [AdminDashboardController::class, 'deleteMaterial'])->name('admin.materials.delete');
    Route::put('/admin/packages/{package}', [AdminDashboardController::class, 'updatePackage'])->name('admin.packages.update');
    Route::put('/admin/bookings/{booking}', [AdminDashboardController::class, 'updateBookingStatus'])->name('admin.bookings.update');
    Route::put('/admin/comments/{comment}', [AdminDashboardController::class, 'updateComment'])->name('admin.comments.update');
    Route::delete('/admin/comments/{comment}', [AdminDashboardController::class, 'deleteComment'])->name('admin.comments.delete');
    Route::post('/admin/seo', [AdminDashboardController::class, 'updateSeo'])->name('admin.seo.update');
    Route::post('/admin/settings', [AdminDashboardController::class, 'updateSettings'])->name('admin.settings.update');
});

require __DIR__.'/settings.php';
