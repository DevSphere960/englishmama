<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/** A free sample lesson video shown to visitors on the Free Trial page. */
class DemoLesson extends Model
{
    protected $fillable = [
        'title', 'title_pl', 'description', 'description_pl', 'level', 'duration',
        'media_url', 'storage_provider', 'thumbnail_url',
        'is_featured', 'is_active', 'sort_order', 'views_count',
    ];

    protected $casts = [
        'is_featured' => 'boolean',
        'is_active' => 'boolean',
        'sort_order' => 'integer',
        'views_count' => 'integer',
    ];

    /**
     * Lessons visitors can see, best first.
     *
     * @param  Builder<DemoLesson>  $query
     */
    public function scopeVisible(Builder $query): void
    {
        $query->where('is_active', true)
            ->orderByDesc('is_featured')
            ->orderBy('sort_order')
            ->orderByDesc('id');
    }
}
