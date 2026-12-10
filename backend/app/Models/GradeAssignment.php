<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class GradeAssignment extends Model
{
    use HasFactory;

    protected $fillable = ['section_id', 'assignment_id', 'title', 'kind', 'max_score', 'due_date', 'school_id'];

    protected $casts = [
        'max_score' => 'decimal:2',
        'due_date' => 'date:Y-m-d',
    ];

    public function section()
    {
        return $this->belongsTo(ClassSection::class, 'section_id');
    }

    public function grades()
    {
        return $this->hasMany(StudentAssignmentGrade::class, 'grade_assignment_id');
    }

    public function sourceAssignment()
    {
        return $this->belongsTo(Assignment::class, 'assignment_id');
    }
}
