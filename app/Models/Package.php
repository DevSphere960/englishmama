<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Package extends Model
{
    protected $fillable = [
        'slug',
        'name',
        'name_pl',
        'category',
        'level',
        'price',
        'currency',
        'unit',
        'description',
        'description_pl',
        'free_preview_text',
        'features',
        'features_pl',
        'icon',
        'image_url',
        'video_url',
        'trial_video_url',
        'pdf_url',
        'featured',
        'storage_provider',
        'is_active',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'features' => 'array',
        'features_pl' => 'array',
        'featured' => 'boolean',
        'is_active' => 'boolean',
    ];

    /** @return HasMany<Comment, $this> */
    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class, 'commentable_id')
            ->where('commentable_type', 'package')
            ->where('is_approved', true)
            ->latest();
    }
}
