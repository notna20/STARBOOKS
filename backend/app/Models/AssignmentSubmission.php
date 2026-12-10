<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AssignmentSubmission extends Model
{
    protected $fillable = ['assignment_id', 'student_id', 'submission_status', 'auto_score', 'manual_score', 'raw_score', 'converted_score', 'submitted_at', 'school_id'];

    protected $casts = ['auto_score' => 'decimal:2', 'manual_score' => 'decimal:2', 'raw_score' => 'decimal:2', 'converted_score' => 'decimal:2', 'submitted_at' => 'datetime'];

    public function assignment() { return $this->belongsTo(Assignment::class); }
    public function student() { return $this->belongsTo(User::class, 'student_id'); }
    public function answers() { return $this->hasMany(SubmissionAnswer::class); }
}
