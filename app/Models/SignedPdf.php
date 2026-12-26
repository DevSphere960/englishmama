<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SignedPdf extends Model
{
    protected $fillable = ['user_id', 'original_name', 'path', 'size', 'pages', 'settings_snapshot'];

    protected $casts = [
        'settings_snapshot' => 'array',
    ];
}
