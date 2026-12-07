<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BlockedSlot extends Model
{
    protected $fillable = ['date', 'time_slot', 'reason'];

    protected $casts = [
        'date' => 'date:Y-m-d',
    ];
}
