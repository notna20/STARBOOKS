<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('assignments', function (Blueprint $table) {
            $table->text('description')->nullable();
        });

        Schema::table('assignment_questions', function (Blueprint $table) {
            $table->unsignedInteger('question_order')->default(0);
            $table->text('question_text')->nullable();
            $table->string('question_type')->default('multiple_choice');
            $table->json('options_json')->nullable();
            $table->unsignedInteger('correct_option')->nullable();
            $table->decimal('points', 8, 2)->default(1);
        });

        Schema::create('assignment_submissions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assignment_id')->constrained()->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('users')->cascadeOnDelete();
            $table->string('submission_status')->default('submitted');
            $table->decimal('auto_score', 8, 2)->nullable();
            $table->decimal('manual_score', 8, 2)->nullable();
            $table->decimal('raw_score', 8, 2)->nullable();
            $table->decimal('converted_score', 8, 2)->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamps();
            $table->unique(['assignment_id', 'student_id']);
        });

        Schema::create('submission_answers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assignment_submission_id')->constrained()->cascadeOnDelete();
            $table->foreignId('assignment_question_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('selected_option')->nullable();
            $table->longText('essay_answer')->nullable();
            $table->decimal('auto_score', 8, 2)->nullable();
            $table->decimal('manual_score', 8, 2)->nullable();
            $table->decimal('raw_score', 8, 2)->nullable();
            $table->timestamps();
            $table->unique(['assignment_submission_id', 'assignment_question_id'], 'submission_question_unique');
        });
    }

    public function down()
    {
        Schema::dropIfExists('submission_answers');
        Schema::dropIfExists('assignment_submissions');
        Schema::table('assignment_questions', function (Blueprint $table) {
            $table->dropColumn(['question_order', 'question_text', 'question_type', 'options_json', 'correct_option', 'points']);
        });
        Schema::table('assignments', fn (Blueprint $table) => $table->dropColumn('description'));
    }
};
