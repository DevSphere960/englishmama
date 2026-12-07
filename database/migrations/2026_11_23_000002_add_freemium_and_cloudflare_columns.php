<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('packages', function (Blueprint $table) {
            if (! Schema::hasColumn('packages', 'trial_video_url')) {
                $table->string('trial_video_url')->nullable()->after('video_url');
            }
            if (! Schema::hasColumn('packages', 'free_preview_text')) {
                $table->text('free_preview_text')->nullable()->after('description_pl');
            }
            if (! Schema::hasColumn('packages', 'storage_provider')) {
                $table->string('storage_provider')->default('cloudflare')->after('is_active');
            }
        });

        Schema::table('learning_materials', function (Blueprint $table) {
            if (! Schema::hasColumn('learning_materials', 'trial_video_url')) {
                $table->string('trial_video_url')->nullable()->after('file_url');
            }
            if (! Schema::hasColumn('learning_materials', 'free_preview_text')) {
                $table->text('free_preview_text')->nullable()->after('description_pl');
            }
            if (! Schema::hasColumn('learning_materials', 'locked_content_summary')) {
                $table->text('locked_content_summary')->nullable()->after('free_preview_text');
            }
            if (! Schema::hasColumn('learning_materials', 'storage_provider')) {
                $table->string('storage_provider')->default('cloudflare')->after('is_active');
            }
        });

        Schema::table('stories', function (Blueprint $table) {
            if (! Schema::hasColumn('stories', 'storage_provider')) {
                $table->string('storage_provider')->default('cloudflare')->after('media_url');
            }
            if (! Schema::hasColumn('stories', 'trial_video_url')) {
                $table->string('trial_video_url')->nullable()->after('storage_provider');
            }
        });
    }

    public function down(): void
    {
        Schema::table('packages', function (Blueprint $table) {
            $table->dropColumn(['trial_video_url', 'free_preview_text', 'storage_provider']);
        });

        Schema::table('learning_materials', function (Blueprint $table) {
            $table->dropColumn(['trial_video_url', 'free_preview_text', 'locked_content_summary', 'storage_provider']);
        });

        Schema::table('stories', function (Blueprint $table) {
            $table->dropColumn(['storage_provider', 'trial_video_url']);
        });
    }
};
