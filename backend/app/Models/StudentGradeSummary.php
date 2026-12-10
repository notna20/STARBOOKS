<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StudentGradeSummary extends Model
{
    use HasFactory;

    protected $fillable = ['section_id', 'student_id', 'overall_average', 'school_id'];

    protected $casts = ['overall_average' => 'decimal:2'];
}
