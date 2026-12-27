<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Enrollment extends Model
{
    public const STATUSES = ['active', 'paused', 'completed', 'cancelled'];

    protected $fillable = [
        'user_id', 'student_name', 'student_email', 'package_id', 'status', 'source',
        'order_id', 'bank_payment_id', 'lessons_total', 'lessons_done',
        'started_on', 'ends_on', 'coach_note',
    ];

    protected $casts = [
        'started_on' => 'date:Y-m-d',
        'ends_on' => 'date:Y-m-d',
        'lessons_total' => 'integer',
        'lessons_done' => 'integer',
    ];

    /** @return BelongsTo<Package, $this> */
    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class);
    }

    /** @return BelongsTo<Order, $this> */
    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    /** @return BelongsTo<BankPayment, $this> */
    public function bankPayment(): BelongsTo
    {
        return $this->belongsTo(BankPayment::class);
    }
}
