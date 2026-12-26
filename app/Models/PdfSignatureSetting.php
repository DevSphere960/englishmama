<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PdfSignatureSetting extends Model
{
    public const LIVE_URL = 'https://englishmama.network';

    protected $fillable = [
        'text', 'url', 'use_logo', 'logo_path', 'color', 'opacity', 'font_size',
        'angle', 'layout', 'spacing', 'footer_enabled', 'footer_text',
    ];

    protected $casts = [
        'use_logo' => 'boolean',
        'footer_enabled' => 'boolean',
        'opacity' => 'integer',
        'font_size' => 'integer',
        'angle' => 'integer',
        'spacing' => 'integer',
    ];

    /** The single settings row, created with sensible defaults the first time. */
    public static function current(): self
    {
        return static::query()->first() ?? static::create([
            'text' => 'EnglishMama',
            'url' => self::LIVE_URL,
            'footer_text' => 'Free resource by EnglishMama',
        ])->refresh();
    }
}
