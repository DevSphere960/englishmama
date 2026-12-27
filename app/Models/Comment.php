<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Comment extends Model
{
    protected $fillable = [
        'user_id',
        'name',
        'email',
        'avatar',
        'commentable_type',
        'commentable_id',
        'content',
        'rating',
        'likes',
        'is_approved',
    ];

    /** Never sent to visitors. The coach's Reviews page asks for them. */
    protected $hidden = ['email', 'user_id'];

    protected $casts = [
        'rating' => 'integer',
        'likes' => 'integer',
        'is_approved' => 'boolean',
    ];

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
