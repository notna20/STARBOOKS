<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SectionRoster extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected $table = 'section_roster';

    protected $fillable = [
        'section_id',
        'user_id',
        'enrolled_at',
    ];

    protected $casts = [
        'enrolled_at' => 'datetime',
    ];

    public function section()
    {
        return $this->belongsTo(ClassSection::class, 'section_id');
    }

    public function student()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}
