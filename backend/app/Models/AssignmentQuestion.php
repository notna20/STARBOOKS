<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AssignmentQuestion extends Model
{
    use HasFactory;

    protected $fillable = [
        'assignment_id', 'position', 'prompt', 'choices', 'answer_key', 'max_score',
        'question_order', 'question_text', 'question_type', 'options_json', 'correct_option', 'points',
    ];

    protected $casts = [
        'choices' => 'array',
        'max_score' => 'decimal:2',
        'options_json' => 'array',
        'points' => 'decimal:2',
    ];

    public function assignment()
    {
        return $this->belongsTo(Assignment::class);
    }
}
