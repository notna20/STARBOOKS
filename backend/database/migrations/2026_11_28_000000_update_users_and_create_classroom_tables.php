<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        // Keep legacy profile columns for SQLite compatibility. They are no longer
        // accepted or returned by the school-admin user API.

        Schema::table('data_modules', function (Blueprint $table) {
            if (! Schema::hasColumn('data_modules', 'dost_cloud_url')) {
                $table->string('dost_cloud_url')->nullable()->after('file_path');
            }
        });

        Schema::create('class_sections', function (Blueprint $table) {
            $table->id();
            $table->string('class_name');
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->timestamps();
        });

        Schema::create('section_roster', function (Blueprint $table) {
            $table->id();
            $table->foreignId('section_id')->constrained('class_sections')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->timestamp('enrolled_at')->useCurrent();
            $table->unique(['section_id', 'user_id']);
        });

        Schema::create('section_module', function (Blueprint $table) {
            $table->id();
            $table->foreignId('section_id')->constrained('class_sections')->cascadeOnDelete();
            $table->foreignId('module_id')->constrained('data_modules')->cascadeOnDelete();
            $table->foreignId('assigned_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('assigned_at')->useCurrent();
            $table->unique(['section_id', 'module_id']);
        });

        Schema::create('announcements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('section_id')->constrained('class_sections')->cascadeOnDelete();
            $table->foreignId('author_id')->constrained('users')->cascadeOnDelete();
            $table->enum('type', ['announcement', 'module_assigned'])->default('announcement');
            $table->foreignId('module_id')->nullable()->constrained('data_modules')->nullOnDelete();
            $table->text('body_text');
            $table->timestamps();
        });

        Schema::create('comment_threads', function (Blueprint $table) {
            $table->id();
            $table->foreignId('announcement_id')->constrained('announcements')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->text('comment_text');
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('comment_threads');
        Schema::dropIfExists('announcements');
        Schema::dropIfExists('section_module');
        Schema::dropIfExists('section_roster');
        Schema::dropIfExists('class_sections');

        Schema::table('data_modules', function (Blueprint $table) {
            if (Schema::hasColumn('data_modules', 'dost_cloud_url')) {
                $table->dropColumn('dost_cloud_url');
            }
        });

        Schema::table('users', function (Blueprint $table) {
            $table->string('grade_level')->nullable();
            $table->string('section')->nullable();
        });
    }
};
