<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('schools', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->string('domain')->unique();
            $table->string('status')->default('Active');
            $table->timestamps();
        });

        $known = [
            'Miraculous Medal School' => 'mms.edu.ph',
            'Asia Pacific College' => 'apc.edu.ph',
        ];
        $legacyNames = DB::table('users')->whereNotNull('school')->where('school', '<>', '')
            ->where('role', 'school_admin')->distinct()->pluck('school');
        foreach ($legacyNames as $name) {
            $email = DB::table('users')->where('role', 'school_admin')->where('school', $name)->value('email');
            $domain = $known[$name] ?? (str_contains((string) $email, '@') ? substr(strrchr((string) $email, '@'), 1) : 'school-'.$this->slug((string) $name).'.local');
            DB::table('schools')->updateOrInsert(['name' => $name], ['domain' => strtolower($domain), 'status' => 'Active', 'created_at' => now(), 'updated_at' => now()]);
        }
        foreach ($known as $name => $domain) {
            DB::table('schools')->updateOrInsert(['name' => $name], ['domain' => $domain, 'status' => 'Active', 'created_at' => now(), 'updated_at' => now()]);
        }

        $tables = ['users', 'class_sections', 'announcements', 'assignments', 'assignment_submissions', 'grade_assignments', 'student_assignment_grades', 'student_grade_summaries', 'messages', 'notifications', 'comment_threads'];
        foreach ($tables as $tableName) {
            if (! Schema::hasTable($tableName) || Schema::hasColumn($tableName, 'school_id')) continue;
            Schema::table($tableName, function (Blueprint $table) {
                $table->foreignId('school_id')->nullable()->constrained('schools')->nullOnDelete();
            });
        }

        foreach (DB::table('schools')->get() as $school) {
            DB::table('users')->where('role', 'school_admin')->where('school', $school->name)->update(['school_id' => $school->id]);
        }
        if (Schema::hasColumn('users', 'created_by')) {
            DB::table('users as child')->join('users as creator', 'creator.id', '=', 'child.created_by')
                ->whereNull('child.school_id')->whereNotNull('creator.school_id')->update(['child.school_id' => DB::raw('creator.school_id'), 'child.school' => DB::raw('creator.school')]);
        }
        if (Schema::hasTable('class_sections')) {
            DB::table('class_sections as c')->join('users as u', 'u.id', '=', 'c.created_by')->whereNull('c.school_id')->whereNotNull('u.school_id')->update(['c.school_id' => DB::raw('u.school_id')]);
        }
        $sectionTables = ['announcements', 'grade_assignments', 'student_grade_summaries'];
        foreach ($sectionTables as $tableName) {
            if (Schema::hasTable($tableName) && Schema::hasColumn($tableName, 'section_id')) {
                DB::table($tableName.' as t')->join('class_sections as c', 'c.id', '=', 't.section_id')->whereNull('t.school_id')->whereNotNull('c.school_id')->update(['t.school_id' => DB::raw('c.school_id')]);
            }
        }
        if (Schema::hasTable('assignments')) {
            DB::table('assignments as a')->join('class_sections as c', 'c.id', '=', 'a.class_id')->whereNull('a.school_id')->whereNotNull('c.school_id')->update(['a.school_id' => DB::raw('c.school_id')]);
        }
        if (Schema::hasTable('assignment_submissions')) {
            DB::table('assignment_submissions as s')->join('assignments as a', 'a.id', '=', 's.assignment_id')->whereNull('s.school_id')->whereNotNull('a.school_id')->update(['s.school_id' => DB::raw('a.school_id')]);
        }
        if (Schema::hasTable('student_assignment_grades')) {
            DB::table('student_assignment_grades as g')->join('grade_assignments as a', 'a.id', '=', 'g.grade_assignment_id')->whereNull('g.school_id')->whereNotNull('a.school_id')->update(['g.school_id' => DB::raw('a.school_id')]);
        }
        if (Schema::hasTable('comment_threads')) {
            DB::table('comment_threads as c')->join('announcements as a', 'a.id', '=', 'c.announcement_id')->whereNull('c.school_id')->whereNotNull('a.school_id')->update(['c.school_id' => DB::raw('a.school_id')]);
        }
        if (Schema::hasTable('notifications')) {
            DB::table('notifications as n')->join('users as u', 'u.id', '=', 'n.user_id')->whereNull('n.school_id')->whereNotNull('u.school_id')->update(['n.school_id' => DB::raw('u.school_id')]);
        }
        if (Schema::hasTable('messages')) {
            DB::table('messages as m')->join('users as u', 'u.id', '=', 'm.sender_id')->join('users as r', 'r.id', '=', 'm.receiver_id')->whereNull('m.school_id')->whereNotNull('u.school_id')->whereColumn('u.school_id', 'r.school_id')->update(['m.school_id' => DB::raw('u.school_id')]);
        }
        if (Schema::hasTable('section_roster')) {
            $invalidRosterIds = DB::table('section_roster as r')
                ->join('users as u', 'u.id', '=', 'r.user_id')
                ->join('class_sections as c', 'c.id', '=', 'r.section_id')
                ->where(function ($query) {
                    $query->whereNull('c.school_id')->orWhereNull('u.school_id')->orWhereColumn('c.school_id', '<>', 'u.school_id');
                })
                ->pluck('r.id');
            DB::table('section_roster')->whereIn('id', $invalidRosterIds)->delete();
        }
    }

    private function slug(string $value): string
    {
        return trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($value)), '-') ?: 'campus';
    }

    public function down(): void
    {
        foreach (['comment_threads', 'notifications', 'messages', 'student_grade_summaries', 'student_assignment_grades', 'grade_assignments', 'assignment_submissions', 'assignments', 'announcements', 'class_sections', 'users'] as $tableName) {
            if (Schema::hasTable($tableName) && Schema::hasColumn($tableName, 'school_id')) {
                Schema::table($tableName, fn (Blueprint $table) => $table->dropConstrainedForeignId('school_id'));
            }
        }
        Schema::dropIfExists('schools');
    }
};
