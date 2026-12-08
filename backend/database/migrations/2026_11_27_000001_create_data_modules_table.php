<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('data_modules', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('grade_level');
            $table->string('subject');
            $table->string('file_name');
            $table->string('file_type', 20);
            $table->string('file_size', 50)->nullable();
            $table->string('file_path')->nullable();
            $table->json('slides')->nullable();
            $table->string('status', 50)->default('Pending Review');
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('data_modules');
    }
};
