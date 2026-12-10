<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('data_modules')->where('status', 'Published')->update(['status' => 'Approved']);
    }

    public function down(): void
    {
        DB::table('data_modules')->where('status', 'Approved')->update(['status' => 'Published']);
    }
};
