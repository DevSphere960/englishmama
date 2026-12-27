<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // A student taking part in one program (a lesson package). Created automatically when a
        // package is paid for (PayPal or a confirmed bank transfer), or by the coach by hand.
        Schema::create('enrollments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('student_name');
            $table->string('student_email')->index();
            $table->foreignId('package_id')->constrained()->cascadeOnDelete();
            $table->string('status', 12)->default('active');   // active | paused | completed | cancelled
            $table->string('source', 12)->default('coach');    // paypal | stripe | bank | coach
            $table->foreignId('order_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('bank_payment_id')->nullable()->constrained()->nullOnDelete();
            $table->unsignedSmallInteger('lessons_total')->nullable(); // set by the coach, for the progress bar
            $table->unsignedSmallInteger('lessons_done')->default(0);
            $table->date('started_on')->nullable();
            $table->date('ends_on')->nullable();
            $table->text('coach_note')->nullable();             // shown to the student
            $table->timestamps();
        });

        // Which program a bank transfer pays for
        Schema::table('bank_payments', function (Blueprint $table) {
            $table->foreignId('package_id')->nullable()->after('student_email')->constrained()->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('bank_payments', function (Blueprint $table) {
            $table->dropConstrainedForeignId('package_id');
        });
        Schema::dropIfExists('enrollments');
    }
};
