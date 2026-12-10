<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Assignment extends Model
{
    use HasFactory;

    protected $fillable = [
        'class_id', 'teacher_id', 'module_id', 'title', 'type',
        'instructions', 'description', 'due_date', 'max_score', 'status', 'school_id',
    ];

    protected $casts = [
        'due_date' => 'datetime',
        'max_score' => 'decimal:2',
    ];

    public function classSection()
    {
        return $this->belongsTo(ClassSection::class, 'class_id');
    }

    public function teacher()
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    public function module()
    {
        return $this->belongsTo(DataModule::class, 'module_id');
    }

    public function questions()
    {
        return $this->hasMany(AssignmentQuestion::class)->orderBy('question_order')->orderBy('position');
    }

    public function gradeAssignment()
    {
        return $this->hasOne(GradeAssignment::class, 'assignment_id');
    }

    public function submissions()
    {
        return $this->hasMany(AssignmentSubmission::class);
    }
}
