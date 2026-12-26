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
        Schema::create('demo_lessons', function (Blueprint $table) {
            $table->id();
            $table->string('title', 150);
            $table->string('title_pl', 150)->nullable();
            $table->text('description')->nullable();
            $table->text('description_pl')->nullable();
            $table->string('level', 40)->nullable();
            $table->string('duration', 20)->nullable();
            $table->string('media_url');
            $table->string('storage_provider', 20)->default('local');
            $table->string('thumbnail_url')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->unsignedInteger('views_count')->default(0);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('demo_lessons');
    }
};
