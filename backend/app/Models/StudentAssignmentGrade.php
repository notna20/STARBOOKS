<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class StudentAssignmentGrade extends Model
{
    use HasFactory;

    protected $fillable = ['grade_assignment_id', 'student_id', 'raw_score', 'converted_score', 'submission_status', 'school_id'];

    protected $casts = [
        'raw_score' => 'decimal:2',
        'converted_score' => 'decimal:2',
    ];

    public function assignment()
    {
        return $this->belongsTo(GradeAssignment::class, 'grade_assignment_id');
    }

    public function student()
    {
        return $this->belongsTo(User::class, 'student_id');
    }
}
