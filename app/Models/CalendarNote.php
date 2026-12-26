<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CalendarNote extends Model
{
    protected $fillable = ['date', 'time_slot', 'body'];

    protected $casts = [
        'date' => 'date:Y-m-d',
    ];
}
