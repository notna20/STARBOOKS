<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SubmissionAnswer extends Model
{
    protected $fillable = ['assignment_submission_id', 'assignment_question_id', 'selected_option', 'essay_answer', 'auto_score', 'manual_score', 'raw_score', 'converted_score'];

    protected $casts = ['auto_score' => 'decimal:2', 'manual_score' => 'decimal:2', 'raw_score' => 'decimal:2', 'converted_score' => 'decimal:2'];

    public function submission() { return $this->belongsTo(AssignmentSubmission::class, 'assignment_submission_id'); }
    public function question() { return $this->belongsTo(AssignmentQuestion::class, 'assignment_question_id'); }
}
