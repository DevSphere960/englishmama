<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * The demo stories pointed at a w3schools.com video that now refuses
 * hotlinking (HTTP 403), so the videos never played. Point those rows at
 * the self-hosted placeholder instead. Real uploaded videos are untouched.
 */
return new class extends Migration
{
    private const DEAD = 'https://www.w3schools.com/html/mov_bbb.mp4';

    private const LOCAL = '/videos/demo-story.mp4';

    private const COLUMNS = [
        'stories' => ['media_url', 'trial_video_url'],
        'packages' => ['video_url', 'trial_video_url'],
        'learning_materials' => ['trial_video_url'],
    ];

    public function up(): void
    {
        $this->swap(self::DEAD, self::LOCAL);
    }

    public function down(): void
    {
        $this->swap(self::LOCAL, self::DEAD);
    }

    private function swap(string $from, string $to): void
    {
        foreach (self::COLUMNS as $table => $columns) {
            foreach ($columns as $column) {
                if (Schema::hasColumn($table, $column)) {
                    DB::table($table)->where($column, $from)->update([$column => $to]);
                }
            }
        }
    }
};
