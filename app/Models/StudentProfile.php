<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StudentProfile extends Model
{
    protected $fillable = ['email', 'level', 'stage', 'goal', 'tags'];

    protected $casts = [
        'tags' => 'array',
    ];
}
