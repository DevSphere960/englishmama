<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Contact-form enquiries, so the coach can review them in the dashboard (SRS §3). */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('enquiries', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('email');
            $table->string('phone')->nullable();
            $table->string('topic')->default('lessons');   // lessons, business, other
            $table->text('message');
            $table->string('channel')->default('email');   // email, whatsapp
            $table->string('status')->default('new');      // new, replied, closed
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('enquiries');
    }
};
