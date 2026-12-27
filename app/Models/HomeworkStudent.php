<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** One homework as one student sees it: their answer and the coach's feedback. */
class HomeworkStudent extends Model
{
    protected $fillable = ['homework_id', 'user_id', 'status', 'answer', 'file_path', 'file_name', 'submitted_at', 'feedback', 'reviewed_at'];

    protected $hidden = ['file_path'];

    protected $casts = ['submitted_at' => 'datetime', 'reviewed_at' => 'datetime'];

    /** @return BelongsTo<Homework, $this> */
    public function homework(): BelongsTo
    {
        return $this->belongsTo(Homework::class);
    }

    /** @return BelongsTo<User, $this> */
    public function student(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
