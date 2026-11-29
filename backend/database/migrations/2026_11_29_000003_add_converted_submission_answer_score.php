<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('submission_answers', function (Blueprint $table) {
            $table->decimal('converted_score', 8, 2)->nullable();
        });
    }

    public function down()
    {
        Schema::table('submission_answers', function (Blueprint $table) {
            $table->dropColumn('converted_score');
        });
    }
};
