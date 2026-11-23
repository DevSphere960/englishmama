<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SeoMeta extends Model
{
    use HasFactory;

    protected $fillable = [
        'page_key',
        'meta_title',
        'meta_title_pl',
        'meta_description',
        'meta_description_pl',
        'keywords',
        'og_image',
        'canonical_url',
    ];
}
