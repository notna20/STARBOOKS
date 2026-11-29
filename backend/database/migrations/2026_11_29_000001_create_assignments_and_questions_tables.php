<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('class_id')->constrained('class_sections')->cascadeOnDelete();
            $table->foreignId('teacher_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('module_id')->nullable()->constrained('data_modules')->nullOnDelete();
            $table->string('title');
            $table->string('type')->default('assignment');
            $table->text('instructions')->nullable();
            $table->dateTime('due_date')->nullable();
            $table->decimal('max_score', 8, 2)->default(100);
            $table->string('status')->default('draft');
            $table->timestamps();
            $table->index(['class_id', 'status', 'due_date']);
            $table->index(['teacher_id', 'status']);
        });

        Schema::create('assignment_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('assignment_id')->constrained('assignments')->cascadeOnDelete();
            $table->unsignedInteger('position')->default(0);
            $table->text('prompt');
            $table->json('choices')->nullable();
            $table->text('answer_key')->nullable();
            $table->decimal('max_score', 8, 2)->default(1);
            $table->timestamps();
            $table->index(['assignment_id', 'position']);
        });

        Schema::table('grade_assignments', function (Blueprint $table) {
            $table->foreignId('assignment_id')->nullable()->unique()->constrained('assignments')->nullOnDelete();
        });
    }

    public function down()
    {
        Schema::table('grade_assignments', function (Blueprint $table) {
            $table->dropConstrainedForeignId('assignment_id');
        });

        Schema::dropIfExists('assignment_questions');
        Schema::dropIfExists('assignments');
    }
};
