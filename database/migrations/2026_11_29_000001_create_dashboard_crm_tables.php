<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Coach dashboard features: student CRM, coupons, messages to students and
 * calendar availability (blocked time).
 */
return new class extends Migration
{
    public function up(): void
    {
        // Students are identified by email (many book or buy without an account)
        Schema::create('student_profiles', function (Blueprint $table) {
            $table->id();
            $table->string('email')->unique();
            $table->string('level')->nullable();          // e.g. B1–B2
            $table->string('stage')->nullable();          // lead, active, paused, alumni (null = automatic)
            $table->text('goal')->nullable();
            $table->json('tags')->nullable();
            $table->timestamps();
        });

        Schema::create('student_notes', function (Blueprint $table) {
            $table->id();
            $table->string('email')->index();
            $table->text('body');
            $table->foreignId('author_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('coupons', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('description')->nullable();
            $table->string('type')->default('percent');   // percent, fixed
            $table->decimal('value', 8, 2);
            $table->decimal('min_total', 8, 2)->nullable();
            $table->unsignedInteger('max_uses')->nullable();
            $table->unsignedInteger('used_count')->default(0);
            $table->date('starts_at')->nullable();
            $table->date('expires_at')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::table('orders', function (Blueprint $table) {
            if (! Schema::hasColumn('orders', 'discount')) {
                $table->decimal('discount', 8, 2)->default(0)->after('subtotal');
            }
            if (! Schema::hasColumn('orders', 'coupon_code')) {
                $table->string('coupon_code')->nullable()->after('discount');
            }
        });

        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->string('subject');
            $table->text('body');
            $table->string('audience');                   // one, all, active, leads, upcoming
            $table->foreignId('sender_id')->nullable()->constrained('users')->nullOnDelete();
            $table->unsignedInteger('recipients_count')->default(0);
            $table->timestamps();
        });

        Schema::create('message_recipients', function (Blueprint $table) {
            $table->id();
            $table->foreignId('message_id')->constrained()->cascadeOnDelete();
            $table->string('email')->index();
            $table->string('name')->nullable();
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
        });

        // Coach time off: a whole day (time_slot null) or a single slot
        Schema::create('blocked_slots', function (Blueprint $table) {
            $table->id();
            $table->date('date')->index();
            $table->string('time_slot')->nullable();
            $table->string('reason')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('blocked_slots');
        Schema::dropIfExists('message_recipients');
        Schema::dropIfExists('messages');

        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['discount', 'coupon_code']);
        });

        Schema::dropIfExists('coupons');
        Schema::dropIfExists('student_notes');
        Schema::dropIfExists('student_profiles');
    }
};
