<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    protected $fillable = [
        'student_name',
        'student_email',
        'student_phone',
        'booking_date',
        'time_slot',
        'timezone',
        'lesson_type',
        'group_size',
        'package_id',
        'enquiry_id',
        'platform',
        'english_level',
        'notes',
        'status',
        'meeting_link',
    ];

    protected $casts = [
        'booking_date' => 'date',
    ];
}
