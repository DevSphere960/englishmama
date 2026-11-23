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
        'preview_image',
        'description',
        'description_pl',
        'downloads_count',
        'is_active',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'downloads_count' => 'integer',
        'is_active' => 'boolean',
    ];
}
