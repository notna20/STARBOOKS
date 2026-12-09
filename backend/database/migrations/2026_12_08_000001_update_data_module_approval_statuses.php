<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('data_modules')->where('status', 'Published')->update(['status' => 'Approved']);

        Schema::table('data_modules', function (Blueprint $table) {
            $table->string('status', 50)->default('Pending Review')->change();
        });
    }

    public function down(): void
    {
        DB::table('data_modules')->where('status', 'Approved')->update(['status' => 'Published']);

        Schema::table('data_modules', function (Blueprint $table) {
            $table->string('status', 50)->default('Published')->change();
        });
    }
};
