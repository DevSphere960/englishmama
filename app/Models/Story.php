<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Story extends Model
{
    protected $fillable = [
        'title',
        'title_pl',
        'category',
        'type', // always 'video' now
        'format', // 'short' (tall reel, shown in the round stories bar) or 'video' (normal lesson video)
        'media_url',
        'trial_video_url',
        'storage_provider',
        'thumbnail_url',
        'duration',
        'is_trending',
        'views_count',
        'caption',
        'sort_order',
        'is_active',
    ];

    protected $casts = [
        'is_trending' => 'boolean',
        'is_active' => 'boolean',
        'views_count' => 'integer',
        'sort_order' => 'integer',
    ];
}
