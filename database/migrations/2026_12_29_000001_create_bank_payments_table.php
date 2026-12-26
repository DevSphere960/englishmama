<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Payments made by bank transfer. The invoice or proof of payment is uploaded by the
        // student (from their dashboard) or by the coach (e.g. when it arrives on WhatsApp).
        Schema::create('bank_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('student_name');
            $table->string('student_email')->index();
            $table->decimal('amount', 10, 2);
            $table->string('currency', 3)->default('GBP');
            $table->date('paid_on');
            $table->string('reference')->nullable();   // the reference shown on the bank statement
            $table->text('note')->nullable();
            $table->string('invoice_path')->nullable();
            $table->string('invoice_name')->nullable();
            $table->string('invoice_mime')->nullable();
            $table->string('uploaded_by', 10)->default('student'); // student | coach
            $table->string('status', 12)->default('pending');      // pending | confirmed | rejected
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bank_payments');
    }
};
