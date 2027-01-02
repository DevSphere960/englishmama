<?php

use App\Models\DemoLesson;
use App\Models\LearningMaterial;
use App\Models\Story;
use App\Support\Images;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Makes covers uploaded earlier lighter. The original files are kept.
Artisan::command('images:shrink', function () {
    $disk = Storage::disk('public');

    foreach ([[Story::class, 'thumbnail_url'], [LearningMaterial::class, 'preview_image'], [DemoLesson::class, 'thumbnail_url']] as [$model, $column]) {
        foreach ($model::where($column, 'like', '/storage/%')->get() as $row) {
            $path = Str::after((string) $row->getAttribute($column), '/storage/');
            $webp = Images::toWebp($disk->path($path));

            if ($webp === null) {
                continue;
            }

            $new = preg_replace('/\.\w+$/', '', $path).'-small.webp';

            if (! $disk->put($new, $webp)) {
                $this->error("Could not save {$new}");

                continue;
            }

            $before = $disk->size($path);
            $model::whereKey($row->getKey())->update([$column => '/storage/'.$new]);
            $this->info(sprintf('%s: %d KB to %d KB', $path, $before / 1024, strlen($webp) / 1024));
        }
    }
})->purpose('Make existing cover pictures lighter so pages load faster');
