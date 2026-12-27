<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;

class SiteSetting extends Model
{
    protected $fillable = [
        'key',
        'value',
        'group',
    ];

    /** The only settings a visitor's browser may see. Passwords and keys must never be added here. */
    public const PUBLIC_KEYS = [
        'brand_name', 'brand_main', 'brand_sub', 'tagline', 'site_logo',
        'contact_email', 'phone', 'whatsapp_number', 'instagram_url', 'tiktok_url',
        'meta_pixel_id', 'google_analytics_id', 'paypal_client_id',
    ];

    /** @return Collection<string, string|null> */
    public static function forVisitors(): Collection
    {
        return static::whereIn('key', self::PUBLIC_KEYS)->pluck('value', 'key');
    }

    public static function get(string $key, mixed $default = null): mixed
    {
        $setting = static::where('key', $key)->first();

        return $setting ? $setting->value : $default;
    }

    public static function set(string $key, mixed $value, string $group = 'general'): self
    {
        return static::updateOrCreate(
            ['key' => $key],
            ['value' => $value, 'group' => $group]
        );
    }
}
