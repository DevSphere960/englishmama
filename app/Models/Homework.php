<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Homework extends Model
{
    protected $table = 'homework';

    protected $fillable = ['title', 'instructions', 'link', 'file_path', 'file_name', 'due_on', 'package_id'];

    protected $hidden = ['file_path'];

    protected $casts = ['due_on' => 'date:Y-m-d'];

    /** @return HasMany<HomeworkStudent, $this> */
    public function students(): HasMany
    {
        return $this->hasMany(HomeworkStudent::class);
    }

    /** @return BelongsTo<Package, $this> */
    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class);
    }
}
