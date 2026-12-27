<?php

use App\Http\Controllers\Admin\BookingsController;
use App\Http\Controllers\Admin\CalendarController;
use App\Http\Controllers\Admin\ChatController;
use App\Http\Controllers\Admin\CouponsController;
use App\Http\Controllers\Admin\DemoLessonController;
use App\Http\Controllers\Admin\EmailSettingsController;
use App\Http\Controllers\Admin\EnrollmentController;
use App\Http\Controllers\Admin\HomeworkController;
use App\Http\Controllers\Admin\MessagesController;
use App\Http\Controllers\Admin\PaymentHistoryController;
use App\Http\Controllers\Admin\PdfSignatureController;
use App\Http\Controllers\Admin\RevenueController;
use App\Http\Controllers\Admin\ShopPageController;
use App\Http\Controllers\Admin\StudentsController;
use App\Http\Controllers\AdminDashboardController;
use App\Http\Controllers\Auth\CoachLoginController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\ChunkUploadController;
use App\Http\Controllers\CommentController;
use App\Http\Controllers\EnquiryController;
use App\Http\Controllers\GoogleAuthController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\ShopController;
use App\Http\Controllers\StudentDashboardController;
use App\Http\Controllers\StudentHomeworkController;
use App\Http\Controllers\StudentPaymentController;
use App\Http\Controllers\StudentSpaceController;
use App\Http\Middleware\EnsureUserIsAdmin;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Public Core Pages
Route::get('/', [HomeController::class, 'index'])->name('home');
// Alternative home designs (Home Style 2-3). The chosen style is remembered in a cookie
// so the header, footer and inner pages keep the same look while browsing.
// The old preview designs were merged into the one final homepage
Route::redirect('/home-2', '/', 301);
Route::redirect('/home-3', '/', 301);
Route::get('/about', [PageController::class, 'about'])->name('about');
// Packages and PDFs now live together in the Shop. Old links and bookmarks keep working.
Route::get('/services', fn (Request $request) => redirect('/shop'.($request->getQueryString() ? '?'.$request->getQueryString() : ''), 301))->name('services');
Route::get('/booking', [PageController::class, 'booking'])->name('booking');
Route::get('/shop', [ShopController::class, 'index'])->name('shop');
Route::get('/shop/download/{slug}', [ShopController::class, 'download'])->middleware('throttle:30,1')->name('shop.download');
Route::get('/contact', [PageController::class, 'contact'])->name('contact');
Route::post('/api/demo-lessons/{demoLesson}/view', [DemoLessonController::class, 'view'])->middleware('throttle:30,1')->name('demo-lessons.view');

// Category & Detail Pages (with Instagram Stories Bar & Comments)
Route::get('/category/{slug}', [PageController::class, 'category'])->name('category');
Route::get('/category/{slug}/videos', [PageController::class, 'categoryVideosMore'])->middleware('throttle:60,1')->name('category.videos');
Route::get('/package/{slug}', [PageController::class, 'packageDetail'])->name('package.detail');
Route::get('/material/{slug}', [PageController::class, 'materialDetail'])->name('material.detail');
Route::get('/materials/{slug}', [PageController::class, 'materialDetail']);
Route::get('/pdf/{slug}', [PageController::class, 'materialDetail']);
Route::get('/worksheet/{slug}', [PageController::class, 'materialDetail']);

// Public Interactive APIs
Route::post('/api/booking', [BookingController::class, 'store'])->middleware('throttle:6,1')->name('api.booking.store');
Route::get('/api/booking/available-slots', [BookingController::class, 'availableSlots'])->middleware('throttle:60,1')->name('api.booking.slots');
Route::post('/api/comments', [CommentController::class, 'store'])->middleware('throttle:6,1')->name('api.comments.store');
Route::post('/api/comments/{comment}/like', [CommentController::class, 'like'])->middleware('throttle:30,1')->name('api.comments.like');

// Payment Gateway APIs (PayPal & Stripe)
Route::post('/api/checkout/paypal/create', [CheckoutController::class, 'paypalCreate'])->middleware('throttle:10,1')->name('api.checkout.paypal.create');
Route::post('/api/checkout/paypal/capture', [CheckoutController::class, 'paypalCapture'])->middleware('throttle:10,1')->name('api.checkout.paypal.capture');
Route::post('/api/enquiries', [EnquiryController::class, 'store'])->middleware('throttle:6,1')->name('api.enquiries.store');
Route::post('/api/coupons/check', [CheckoutController::class, 'checkCoupon'])->middleware('throttle:20,1')->name('api.coupons.check');
// Guests who press "pay": create an account (or log in), then land back on a
// page with their cart open. The cart itself is kept in the browser.
Route::get('/checkout/account', function (Request $request) {
    $back = url('/shop?cart=open');

    if ($request->user()) {
        return redirect($back);
    }

    session(['url.intended' => $back]);

    return redirect($request->query('mode') === 'login' ? '/login' : '/register');
})->name('checkout.account');
Route::post('/api/checkout/stripe', [CheckoutController::class, 'stripeCheckout'])->middleware('throttle:10,1')->name('api.checkout.stripe');

// Coach door: /coach is the coach-only sign-in page for visitors and the
// dashboard for signed-in coaches. There is no coach sign-up anywhere.
Route::get('/auth/google', [GoogleAuthController::class, 'redirect'])->middleware('throttle:20,1')->name('auth.google');
Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback'])->middleware('throttle:20,1')->name('auth.google.callback');

Route::get('/coach', [CoachLoginController::class, 'show'])->name('coach.home');
Route::post('/coach/login', [CoachLoginController::class, 'store'])->middleware('throttle:8,1')->name('coach.login');

// Signed-in area. Coach and student dashboards live at different URLs:
//   /coach/...  coach/admin studio      /student  student space
// /dashboard (login redirect, header links) sends each person to their own.
Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', function () {
        return redirect(auth()->user()->isAdmin() ? '/coach' : '/student');
    })->name('dashboard');

    Route::get('/student', [StudentDashboardController::class, 'index'])->name('student.dashboard');
    // Students mark a coach message as read
    Route::get('/student/programs', [StudentSpaceController::class, 'programs'])->name('student.programs');
    Route::get('/student/calendar', [StudentSpaceController::class, 'calendar'])->name('student.calendar');
    Route::post('/student/chat', [StudentHomeworkController::class, 'chat'])->middleware('throttle:30,1')->name('student.chat.store');
    Route::post('/student/chat/read', [StudentHomeworkController::class, 'chatRead'])->name('student.chat.read');
    Route::get('/student/homework', [StudentHomeworkController::class, 'index'])->name('student.homework');
    Route::post('/student/homework/{answer}', [StudentHomeworkController::class, 'submit'])->middleware('throttle:20,1')->name('student.homework.submit');
    Route::get('/student/homework/{answer}/file', [StudentHomeworkController::class, 'file'])->name('student.homework.file');
    Route::get('/student/homework/{answer}/my-file', [StudentHomeworkController::class, 'answerFile'])->name('student.homework.my-file');
    Route::get('/student/messages', [StudentSpaceController::class, 'messages'])->name('student.messages');
    Route::get('/student/book', [StudentSpaceController::class, 'book'])->name('student.book');
    Route::post('/student/book', [StudentSpaceController::class, 'bookStore'])->middleware('throttle:10,1')->name('student.book.store');
    Route::get('/student/packages', [StudentSpaceController::class, 'packages'])->name('student.packages');
    Route::post('/student/packages/{package}/request', [StudentSpaceController::class, 'requestProgram'])->middleware('throttle:10,1')->name('student.packages.request');
    Route::get('/student/payments', [StudentSpaceController::class, 'payments'])->name('student.payments');
    Route::post('/student/messages/{recipient}/read', [StudentDashboardController::class, 'markRead'])->name('student.messages.read');
    // Students upload the invoice of a bank transfer and open their own invoices
    Route::post('/student/payments', [StudentPaymentController::class, 'store'])->middleware('throttle:20,1')->name('student.payments.store');
    Route::get('/student/payments/{payment}/invoice', [StudentPaymentController::class, 'invoice'])->name('student.payments.invoice');
});

// Content, pricing, bookings, orders, SEO and payment keys: coach/admin only
Route::middleware(['auth', EnsureUserIsAdmin::class])->group(function () {

    // Coach dashboard pages
    Route::inertia('/coach/thumbnails', 'admin/Thumbnails')->name('admin.thumbnails');
    Route::get('/coach/shop-page', [ShopPageController::class, 'index'])->name('admin.shop-page');
    Route::post('/admin/shop-page', [ShopPageController::class, 'update'])->name('admin.shop-page.update');
    Route::post('/admin/shop-page/reset', [ShopPageController::class, 'reset'])->name('admin.shop-page.reset');
    Route::get('/coach/sign-pdf', [PdfSignatureController::class, 'tool'])->name('admin.sign-pdf');
    Route::post('/coach/sign-pdf', [PdfSignatureController::class, 'store'])->middleware('throttle:60,1')->name('admin.sign-pdf.store');
    Route::get('/coach/sign-pdf/{signed}/preview', [PdfSignatureController::class, 'preview'])->name('admin.sign-pdf.preview');
    Route::get('/coach/sign-pdf/{signed}/download', [PdfSignatureController::class, 'download'])->name('admin.sign-pdf.download');
    Route::delete('/coach/sign-pdf/{signed}', [PdfSignatureController::class, 'destroy'])->name('admin.sign-pdf.delete');
    Route::get('/coach/signature', [PdfSignatureController::class, 'settings'])->name('admin.signature');
    Route::get('/coach/email', [EmailSettingsController::class, 'index'])->name('admin.email');
    Route::put('/coach/email/smtp', [EmailSettingsController::class, 'saveSmtp'])->name('admin.email.smtp');
    Route::put('/coach/email/templates', [EmailSettingsController::class, 'saveTemplates'])->name('admin.email.templates');
    Route::post('/coach/email/test', [EmailSettingsController::class, 'test'])->middleware('throttle:10,1')->name('admin.email.test');
    Route::post('/coach/email/templates/{event}/test', [EmailSettingsController::class, 'testTemplate'])->middleware('throttle:10,1')->name('admin.email.templates.test');
    Route::post('/coach/signature', [PdfSignatureController::class, 'updateSettings'])->name('admin.signature.update');
    Route::get('/coach/calendar', [CalendarController::class, 'index'])->name('admin.calendar');
    Route::post('/coach/calendar/lessons', [CalendarController::class, 'store'])->name('admin.calendar.store');
    Route::put('/coach/calendar/lessons/{booking}', [CalendarController::class, 'update'])->name('admin.calendar.update');
    Route::post('/coach/calendar/lessons/{booking}/restore', [CalendarController::class, 'restore'])->name('admin.calendar.restore');
    Route::put('/coach/calendar/availability', [CalendarController::class, 'updateWeekly'])->name('admin.calendar.weekly');
    Route::post('/coach/calendar/time-off', [CalendarController::class, 'block'])->name('admin.calendar.block');
    Route::put('/coach/calendar/notes', [CalendarController::class, 'saveNote'])->name('admin.calendar.notes');
    Route::put('/coach/calendar/time-off/{blocked}', [CalendarController::class, 'updateBlock'])->name('admin.calendar.block.update');
    Route::delete('/coach/calendar/time-off/{blocked}', [CalendarController::class, 'unblock'])->name('admin.calendar.unblock');

    Route::get('/coach/enquiries', [EnquiryController::class, 'index'])->name('admin.enquiries');
    Route::put('/coach/enquiries/{enquiry}', [EnquiryController::class, 'update'])->name('admin.enquiries.update');
    Route::delete('/coach/enquiries/{enquiry}', [EnquiryController::class, 'destroy'])->name('admin.enquiries.delete');
    Route::get('/coach/bookings', [BookingsController::class, 'index'])->name('admin.bookings');

    // Payment history: PayPal orders and bank-transfer invoices
    Route::get('/coach/payments', [PaymentHistoryController::class, 'index'])->name('admin.payments');
    Route::post('/coach/payments', [PaymentHistoryController::class, 'store'])->middleware('throttle:60,1')->name('admin.payments.store');
    Route::put('/coach/payments/orders/{order}', [PaymentHistoryController::class, 'updateOrder'])->name('admin.payments.order');
    Route::put('/coach/payments/{payment}', [PaymentHistoryController::class, 'update'])->name('admin.payments.update');
    Route::delete('/coach/payments/{payment}', [PaymentHistoryController::class, 'destroy'])->name('admin.payments.delete');
    Route::get('/coach/payments/{payment}/invoice', [PaymentHistoryController::class, 'invoice'])->name('admin.payments.invoice');

    Route::get('/coach/students', [StudentsController::class, 'index'])->name('admin.students');
    Route::get('/coach/students/{email}', [StudentsController::class, 'show'])->where('email', '[^/]+')->name('admin.students.show');
    Route::put('/coach/students/{email}', [StudentsController::class, 'update'])->where('email', '[^/]+')->name('admin.students.update');
    Route::post('/coach/students/{email}/notes', [StudentsController::class, 'storeNote'])->where('email', '[^/]+')->name('admin.students.notes.store');
    Route::post('/admin/enrollments', [EnrollmentController::class, 'store'])->name('admin.enrollments.store');
    Route::put('/admin/enrollments/{enrollment}', [EnrollmentController::class, 'update'])->name('admin.enrollments.update');
    Route::delete('/admin/enrollments/{enrollment}', [EnrollmentController::class, 'destroy'])->name('admin.enrollments.delete');
    Route::delete('/coach/notes/{note}', [StudentsController::class, 'deleteNote'])->name('admin.students.notes.delete');

    Route::get('/coach/revenue', [RevenueController::class, 'index'])->name('admin.revenue');
    Route::get('/coach/revenue/export', [RevenueController::class, 'export'])->name('admin.revenue.export');

    Route::get('/coach/coupons', [CouponsController::class, 'index'])->name('admin.coupons');
    Route::post('/coach/coupons', [CouponsController::class, 'store'])->name('admin.coupons.store');
    Route::delete('/coach/coupons/{coupon}', [CouponsController::class, 'destroy'])->name('admin.coupons.delete');

    Route::get('/coach/chat', [ChatController::class, 'index'])->name('admin.chat');
    Route::post('/coach/students/{email}/confirm-email', [StudentsController::class, 'confirmEmail'])->name('admin.students.confirm-email');
    Route::post('/coach/chat/{student}', [ChatController::class, 'store'])->name('admin.chat.store');
    Route::post('/coach/chat/{student}/read', [ChatController::class, 'read'])->name('admin.chat.read');
    Route::get('/coach/homework', [HomeworkController::class, 'index'])->name('admin.homework');
    Route::post('/coach/homework', [HomeworkController::class, 'store'])->name('admin.homework.store');
    Route::post('/coach/homework/{homework}', [HomeworkController::class, 'update'])->name('admin.homework.update');
    Route::delete('/coach/homework/{homework}', [HomeworkController::class, 'destroy'])->name('admin.homework.delete');
    Route::get('/coach/homework/{homework}/file', [HomeworkController::class, 'file'])->name('admin.homework.file');
    Route::put('/coach/homework-answers/{answer}', [HomeworkController::class, 'review'])->name('admin.homework.review');
    Route::get('/coach/homework-answers/{answer}/file', [HomeworkController::class, 'answerFile'])->name('admin.homework.answer-file');
    Route::get('/coach/messages', [MessagesController::class, 'index'])->name('admin.messages');
    Route::post('/coach/messages', [MessagesController::class, 'store'])->name('admin.messages.store');

    Route::get('/coach/categories', [AdminDashboardController::class, 'categories'])->name('admin.categories');
    Route::get('/coach/stories', [AdminDashboardController::class, 'stories'])->name('admin.stories');
    Route::get('/coach/worksheets', [AdminDashboardController::class, 'worksheets'])->name('admin.worksheets');
    Route::get('/coach/demo-lessons', [DemoLessonController::class, 'index'])->name('admin.demo-lessons');
    Route::post('/admin/demo-lessons', [DemoLessonController::class, 'store'])->name('admin.demo-lessons.store');
    Route::post('/admin/demo-lessons/{demoLesson}/toggle', [DemoLessonController::class, 'toggle'])->name('admin.demo-lessons.toggle');
    Route::post('/admin/demo-lessons/{demoLesson}/feature', [DemoLessonController::class, 'feature'])->name('admin.demo-lessons.feature');
    Route::delete('/admin/demo-lessons/{demoLesson}', [DemoLessonController::class, 'destroy'])->name('admin.demo-lessons.delete');
    Route::get('/coach/packages', [AdminDashboardController::class, 'packages'])->name('admin.packages');
    Route::get('/coach/reviews', [AdminDashboardController::class, 'reviews'])->name('admin.reviews');
    Route::get('/coach/seo', [AdminDashboardController::class, 'seo'])->name('admin.seo');
    Route::get('/coach/settings', [AdminDashboardController::class, 'settings'])->name('admin.settings');

    // Admin Content Management
    Route::post('/admin/categories', [AdminDashboardController::class, 'storeCategory'])->name('admin.categories.store');
    Route::delete('/admin/categories/{category}', [AdminDashboardController::class, 'deleteCategory'])->name('admin.categories.delete');
    Route::post('/admin/stories', [AdminDashboardController::class, 'storeStory'])->name('admin.stories.store');
    Route::delete('/admin/stories/{story}', [AdminDashboardController::class, 'deleteStory'])->name('admin.stories.delete');
    Route::post('/admin/materials', [AdminDashboardController::class, 'storeMaterial'])->name('admin.materials.store');
    Route::delete('/admin/materials/{material}', [AdminDashboardController::class, 'deleteMaterial'])->name('admin.materials.delete');
    Route::post('/admin/packages', [AdminDashboardController::class, 'storePackage'])->name('admin.packages.store');
    Route::put('/admin/packages/{package}', [AdminDashboardController::class, 'updatePackage'])->name('admin.packages.update');
    Route::delete('/admin/packages/{package}', [AdminDashboardController::class, 'deletePackage'])->name('admin.packages.delete');
    Route::put('/admin/bookings/{booking}', [AdminDashboardController::class, 'updateBookingStatus'])->name('admin.bookings.update');
    Route::put('/admin/comments/{comment}', [AdminDashboardController::class, 'updateComment'])->name('admin.comments.update');
    Route::delete('/admin/comments/{comment}', [AdminDashboardController::class, 'deleteComment'])->name('admin.comments.delete');
    Route::post('/admin/seo', [AdminDashboardController::class, 'updateSeo'])->name('admin.seo.update');
    Route::delete('/admin/seo', [AdminDashboardController::class, 'resetSeo'])->name('admin.seo.reset');
    Route::post('/admin/settings', [AdminDashboardController::class, 'updateSettings'])->name('admin.settings.update');

    // Chunked file uploads (FilePond)
    Route::post('/admin/uploads/chunk', [ChunkUploadController::class, 'chunk'])->name('admin.uploads.chunk');
    Route::post('/admin/uploads/finish', [ChunkUploadController::class, 'finish'])->name('admin.uploads.finish');
    Route::delete('/admin/uploads/{uploadId}', [ChunkUploadController::class, 'revert'])->name('admin.uploads.revert');
});

require __DIR__.'/settings.php';
