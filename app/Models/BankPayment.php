<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class BankPayment extends Model
{
    public const STATUSES = ['pending', 'confirmed', 'rejected'];

    protected $fillable = [
        'user_id',
        'student_name',
        'student_email',
        'package_id',
        'amount',
        'currency',
        'paid_on',
        'reference',
        'note',
        'invoice_path',
        'invoice_name',
        'invoice_mime',
        'uploaded_by',
        'status',
        'confirmed_at',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'paid_on' => 'date:Y-m-d',
        'confirmed_at' => 'datetime',
    ];

    protected $appends = ['has_invoice'];

    public function getHasInvoiceAttribute(): bool
    {
        return filled($this->invoice_path);
    }

    /** @return \Illuminate\Database\Eloquent\Relations\BelongsTo<Package, $this> */
    public function package(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(Package::class);
    }

    /** Never send the storage path to the browser. */
    protected $hidden = ['invoice_path'];
}
