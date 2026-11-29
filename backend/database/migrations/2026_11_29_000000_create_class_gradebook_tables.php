<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('grade_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('section_id')->constrained('class_sections')->cascadeOnDelete();
            $table->string('title');
            $table->string('kind')->default('assignment');
            $table->decimal('max_score', 8, 2);
            $table->date('due_date')->nullable();
            $table->timestamps();
            $table->index(['section_id', 'due_date']);
        });

        Schema::create('student_assignment_grades', function (Blueprint $table) {
            $table->id();
            $table->foreignId('grade_assignment_id')->constrained('grade_assignments')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
            $table->decimal('raw_score', 8, 2)->nullable();
            $table->decimal('converted_score', 6, 2)->default(0);
            $table->string('submission_status')->default('not_submitted');
            $table->timestamps();
            $table->unique(['grade_assignment_id', 'student_id']);
        });

        Schema::create('student_grade_summaries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('section_id')->constrained('class_sections')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
            $table->decimal('overall_average', 6, 2)->nullable();
            $table->timestamps();
            $table->unique(['section_id', 'student_id']);
        });
    }

    public function down()
    {
        Schema::dropIfExists('student_grade_summaries');
        Schema::dropIfExists('student_assignment_grades');
        Schema::dropIfExists('grade_assignments');
    }
};
