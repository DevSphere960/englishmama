<?php

namespace Database\Seeders;

use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class EnglishMamaSeeder extends Seeder
{
    public function run(): void
    {
        // Coach / Admin account
        User::firstOrCreate(
            ['email' => 'coach@englishmama.co.uk'],
            [
                'name' => 'Magda & Marta (English MaMa)',
                // The easy demo password exists only on a local computer. On a server, use "Forgot password".
                'password' => Hash::make(app()->environment('local', 'testing') ? 'password123' : Str::random(40)),
                'role' => 'admin',
                'phone' => '+44 7700 900077',
            ]
        );

        // Default Site Settings (editable from /coach/settings)
        $defaults = [
            'brand_sub' => 'English',
            'brand_main' => 'Mama',
            'brand_name' => 'English Mama',
            'tagline' => 'Learn • Speak • Achieve with Joy',
            'contact_email' => 'support@englishmama.network',
            'phone' => '+44 7700 900077',
            'whatsapp_number' => '447700900077',
            'instagram_url' => 'https://www.instagram.com/english_smart_llama?gwpx=MTRzMHRudHlxb2Iwaw%3D%3D&utm_source=qr',
            'tiktok_url' => 'https://tiktok.com',
        ];

        foreach ($defaults as $key => $val) {
            SiteSetting::firstOrCreate(['key' => $key], ['value' => $val, 'group' => 'general']);
        }
    }
}
