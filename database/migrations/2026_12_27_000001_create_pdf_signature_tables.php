<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // How the coach's "signature" is stamped on free PDFs (one row, edited from the dashboard).
        Schema::create('pdf_signature_settings', function (Blueprint $table) {
            $table->id();
            $table->string('text', 60)->default('EnglishMama');
            $table->string('url', 150)->nullable();
            $table->boolean('use_logo')->default(false);
            $table->string('logo_path')->nullable();
            $table->string('color', 7)->default('#e0067a');
            $table->unsignedTinyInteger('opacity')->default(18);      // percent
            $table->unsignedSmallInteger('font_size')->default(34);   // points
            $table->smallInteger('angle')->default(45);               // degrees, counter-clockwise
            $table->string('layout', 20)->default('tiled');           // tiled | center
            $table->unsignedTinyInteger('spacing')->default(40);      // percent of the stamp size
            $table->boolean('footer_enabled')->default(true);
            $table->string('footer_text', 120)->nullable();
            $table->timestamps();
        });

        // History of every PDF the coach has signed, so it can be downloaded again.
        Schema::create('signed_pdfs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('original_name');
            $table->string('path');
            $table->unsignedBigInteger('size')->default(0);
            $table->unsignedInteger('pages')->default(0);
            $table->json('settings_snapshot')->nullable();
            $table->timestamps();

            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('signed_pdfs');
        Schema::dropIfExists('pdf_signature_settings');
    }
};
