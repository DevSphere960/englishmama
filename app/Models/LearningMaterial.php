<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LearningMaterial extends Model
{
    use HasFactory;

    protected $fillable = [
        'slug',
        'title',
        'title_pl',
        'category',
        'level',
        'type',
        'price',
        'file_url',
        'trial_video_url',
        'preview_image',
        'description',
        'description_pl',
        'free_preview_text',
        'locked_content_summary',
        'downloads_count',
        'storage_provider',
        'is_active',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'downloads_count' => 'integer',
        'is_active' => 'boolean',
    ];
}
