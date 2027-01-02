<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LearningMaterial extends Model
{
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

    public function isFree(): bool
    {
        return (float) $this->price <= 0;
    }

    /**
     * The material as visitors may see it. A paid file's address is never sent
     * to the browser: it is delivered only after purchase (see ShopController).
     *
     * @return array<string, mixed>
     */
    public function toVisitorArray(): array
    {
        $data = $this->toArray();
        $data['is_free'] = $this->isFree();
        if (! $this->isFree()) {
            unset($data['file_url']);
        }

        return $data;
    }

    protected $casts = [
        'price' => 'decimal:2',
        'downloads_count' => 'integer',
        'is_active' => 'boolean',
    ];
}
