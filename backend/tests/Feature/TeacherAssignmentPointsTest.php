<?php

namespace Tests\Feature;

use App\Models\ClassSection;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TeacherAssignmentPointsTest extends TestCase
{
    use RefreshDatabase;

    public function test_teacher_can_save_assignments_with_whole_number_points()
    {
        $teacher = User::factory()->create(['role' => 'teacher']);
        $section = ClassSection::create(['class_name' => 'Grade 10', 'created_by' => $teacher->id]);

        $this->actingAs($teacher)
            ->postJson('/api/teacher/assignments', [
                'class_id' => $section->id,
                'title' => 'Whole-number quiz',
                'type' => 'quiz',
                'max_score' => 2,
                'status' => 'draft',
                'questions' => [
                    ['question_type' => 'multiple_choice', 'question_text' => 'Question 1', 'options' => ['A', 'B'], 'correct_option' => 0, 'points' => 2],
                ],
            ])
            ->assertCreated()
            ->assertJsonPath('assignment.questions.0.points', 2);
    }

    public function test_teacher_cannot_save_fractional_question_points()
    {
        $teacher = User::factory()->create(['role' => 'teacher']);
        $section = ClassSection::create(['class_name' => 'Grade 10', 'created_by' => $teacher->id]);

        $this->actingAs($teacher)
            ->postJson('/api/teacher/assignments', [
                'class_id' => $section->id,
                'title' => 'Fractional-points quiz',
                'type' => 'quiz',
                'max_score' => 1,
                'status' => 'draft',
                'questions' => [
                    ['question_type' => 'multiple_choice', 'question_text' => 'Question 1', 'options' => ['A', 'B'], 'correct_option' => 0, 'points' => 0.76],
                ],
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['questions.0.points']);
    }
}
