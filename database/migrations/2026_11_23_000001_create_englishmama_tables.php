<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Add google_id and role to users table if not present
        Schema::table('users', function (Blueprint $table) {
            if (! Schema::hasColumn('users', 'google_id')) {
                $table->string('google_id')->nullable()->after('email');
            }
            if (! Schema::hasColumn('users', 'avatar')) {
                $table->string('avatar')->nullable()->after('google_id');
            }
            if (! Schema::hasColumn('users', 'role')) {
                $table->string('role')->default('student')->after('avatar'); // 'admin', 'coach', 'student'
            }
            if (! Schema::hasColumn('users', 'phone')) {
                $table->string('phone')->nullable()->after('role');
            }
        });

        // 1. Instagram Stories table
        Schema::create('stories', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('title_pl')->nullable();
            $table->string('category')->default('all'); // conversational, business, grammar, listening, roleplays, pronunciation
            $table->enum('type', ['video', 'pdf'])->default('video');
            $table->string('media_url');
            $table->string('thumbnail_url')->nullable();
            $table->string('duration')->default('0:30');
            $table->boolean('is_trending')->default(false);
            $table->integer('views_count')->default(0);
            $table->text('caption')->nullable();
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 2. Packages / Lessons table
        Schema::create('packages', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('name_pl')->nullable();
            $table->string('category')->default('1-to-1'); // 1-to-1, group, conversational, business, grammar
            $table->string('level')->default('All levels'); // A1-A2, B1-B2, B2-C1, All levels
            $table->decimal('price', 8, 2);
            $table->string('currency')->default('GBP');
            $table->string('unit')->default('per hour'); // per hour, per person / hour, pack of 4, etc.
            $table->text('description');
            $table->text('description_pl')->nullable();
            $table->json('features')->nullable();
            $table->json('features_pl')->nullable();
            $table->string('icon')->default('👩‍🏫');
            $table->string('image_url')->nullable();
            $table->string('video_url')->nullable();
            $table->string('pdf_url')->nullable();
            $table->boolean('featured')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 3. Learning Materials table (Worksheets, Free PDFs, Audio)
        Schema::create('learning_materials', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('title_pl')->nullable();
            $table->string('category'); // listening, vocabulary, roleplays, grammar
            $table->string('level')->default('A2–B1');
            $table->string('type')->default('PDF'); // PDF, Audio, Video
            $table->decimal('price', 8, 2)->default(0.00); // 0.00 is Free
            $table->string('file_url')->nullable();
            $table->string('preview_image')->nullable();
            $table->text('description')->nullable();
            $table->text('description_pl')->nullable();
            $table->integer('downloads_count')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 4. Bookings & Consultations table
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->string('student_name');
            $table->string('student_email');
            $table->string('student_phone')->nullable();
            $table->date('booking_date');
            $table->string('time_slot'); // e.g. "10:00 - 10:30"
            $table->string('timezone')->default('UK (GMT)');
            $table->string('lesson_type')->default('free_consultation'); // free_consultation, trial_lesson, 1to1, group, conversational, business
            $table->string('platform')->default('zoom'); // zoom, google_meet, whatsapp
            $table->string('english_level')->default('Intermediate (B1-B2)');
            $table->text('notes')->nullable();
            $table->string('status')->default('pending'); // pending, confirmed, completed, cancelled
            $table->string('meeting_link')->nullable();
            $table->timestamps();
        });

        // 5. Comments & Reviews table
        Schema::create('comments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name');
            $table->string('email')->nullable();
            $table->string('avatar')->nullable();
            $table->string('commentable_type')->default('home'); // home, package, category, story
            $table->unsignedBigInteger('commentable_id')->nullable();
            $table->text('content');
            $table->integer('rating')->default(5);
            $table->integer('likes')->default(0);
            $table->boolean('is_approved')->default(true);
            $table->timestamps();
        });

        // 6. SEO Meta Tags table
        Schema::create('seo_metas', function (Blueprint $table) {
            $table->id();
            $table->string('page_key')->unique(); // home, about, services, booking, contact, category-conversational, etc.
            $table->string('meta_title');
            $table->string('meta_title_pl')->nullable();
            $table->text('meta_description');
            $table->text('meta_description_pl')->nullable();
            $table->text('keywords')->nullable();
            $table->string('og_image')->nullable();
            $table->string('canonical_url')->nullable();
            $table->timestamps();
        });

        // 7. Orders table (PayPal / Stripe)
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_number')->unique();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('customer_name');
            $table->string('customer_email');
            $table->string('customer_phone')->nullable();
            $table->string('payment_method'); // paypal, stripe
            $table->string('transaction_id')->nullable();
            $table->json('items'); // Array of purchased packages or materials
            $table->decimal('subtotal', 8, 2);
            $table->decimal('total', 8, 2);
            $table->string('currency')->default('GBP');
            $table->string('payment_status')->default('pending'); // pending, completed, failed, refunded
            $table->timestamps();
        });

        // 8. Site Settings & Analytics configuration
        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->string('group')->default('general'); // general, analytics, payment, social
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('site_settings');
        Schema::dropIfExists('orders');
        Schema::dropIfExists('seo_metas');
        Schema::dropIfExists('comments');
        Schema::dropIfExists('bookings');
        Schema::dropIfExists('learning_materials');
        Schema::dropIfExists('packages');
        Schema::dropIfExists('stories');

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['google_id', 'avatar', 'role', 'phone']);
        });
    }
};
