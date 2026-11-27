<?php

namespace Tests\Feature;

use App\Models\DataModule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class TeacherDashboardApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_system_admin_module_upload_syncs_immediately_to_teacher_and_school_admin()
    {
        Storage::fake('public');

        $systemAdmin = User::factory()->create(['role' => 'system_admin']);
        $schoolAdmin = User::factory()->create(['role' => 'school_admin']);
        $teacher = User::factory()->create(['role' => 'teacher']);

        $file = UploadedFile::fake()->create('earth-science.pdf', 200, 'application/pdf');

        $upload = $this->actingAs($systemAdmin)
            ->post('/api/system-admin/modules', [
                'title' => 'Earth Science Quarter 1',
                'description' => 'Official DOST module',
                'grade_level' => 'Grade 10',
                'subject' => 'Science',
                'status' => 'Published',
                'file' => $file,
            ])
            ->assertCreated()
            ->assertJsonPath('module.title', 'Earth Science Quarter 1');

        $moduleId = $upload->json('module.id');

        $this->actingAs($teacher)
            ->getJson('/api/teacher/modules')
            ->assertOk()
            ->assertJsonCount(1, 'modules')
            ->assertJsonPath('modules.0.id', $moduleId);

        $this->actingAs($schoolAdmin)
            ->getJson('/api/school-admin/modules')
            ->assertOk()
            ->assertJsonCount(1, 'modules')
            ->assertJsonPath('modules.0.id', $moduleId);

        // Delete by System Admin immediately removes from Teacher and School Admin
        $this->actingAs($systemAdmin)
            ->deleteJson("/api/system-admin/modules/{$moduleId}")
            ->assertNoContent();

        $this->actingAs($teacher)
            ->getJson('/api/teacher/modules')
            ->assertOk()
            ->assertJsonCount(0, 'modules');
    }

    public function test_teacher_can_create_class_manage_roster_post_announcements_comments_and_assign_module()
    {
        $systemAdmin = User::factory()->create(['role' => 'system_admin']);
        $teacher = User::factory()->create(['role' => 'teacher']);
        $otherTeacher = User::factory()->create(['role' => 'teacher']);
        $studentA = User::factory()->create(['role' => 'student', 'email' => 'studenta@school.edu']);
        $studentB = User::factory()->create(['role' => 'student', 'email' => 'studentb@school.edu']);

        $module = DataModule::create([
            'title' => 'Polynomial Functions',
            'description' => 'Algebra deck',
            'grade_level' => 'Grade 10',
            'subject' => 'Mathematics',
            'file_name' => 'polynomials.pptx',
            'file_type' => 'PPTX',
            'file_size' => '1.2 MB',
            'status' => 'Published',
            'uploaded_by' => $systemAdmin->id,
        ]);

        // Available students returns only student accounts
        $this->actingAs($teacher)
            ->getJson('/api/teacher/available-students')
            ->assertOk()
            ->assertJsonCount(2, 'students');

        // Create class with initial studentA
        $createRes = $this->actingAs($teacher)
            ->postJson('/api/teacher/classes', [
                'class_name' => 'Grade 10 - Einstein',
                'student_ids' => [$studentA->id],
            ])
            ->assertCreated()
            ->assertJsonPath('class.class_name', 'Grade 10 - Einstein')
            ->assertJsonPath('class.students_count', 1);

        $classId = $createRes->json('class.id');

        // Another teacher cannot view or modify this class
        $this->actingAs($otherTeacher)
            ->getJson("/api/teacher/classes/{$classId}")
            ->assertForbidden();

        // Add studentB to existing class
        $this->actingAs($teacher)
            ->postJson("/api/teacher/classes/{$classId}/students", [
                'student_ids' => [$studentB->id],
            ])
            ->assertOk()
            ->assertJsonCount(2, 'students');

        // Remove studentB from existing class
        $this->actingAs($teacher)
            ->deleteJson("/api/teacher/classes/{$classId}/students/{$studentB->id}")
            ->assertNoContent();

        // Post manual announcement
        $announcementRes = $this->actingAs($teacher)
            ->postJson("/api/teacher/classes/{$classId}/announcements", [
                'body_text' => 'Welcome to Grade 10 Einstein!',
            ])
            ->assertCreated()
            ->assertJsonPath('announcement.type', 'announcement')
            ->assertJsonPath('announcement.body_text', 'Welcome to Grade 10 Einstein!');

        $announcementId = $announcementRes->json('announcement.id');

        // Enrolled studentA can comment; unenrolled studentB cannot
        $this->actingAs($studentB)
            ->postJson("/api/announcements/{$announcementId}/comments", [
                'comment_text' => 'Should be forbidden',
            ])
            ->assertForbidden();

        $this->actingAs($studentA)
            ->postJson("/api/announcements/{$announcementId}/comments", [
                'comment_text' => 'Good morning teacher!',
            ])
            ->assertCreated()
            ->assertJsonCount(1, 'comments')
            ->assertJsonPath('comments.0.comment_text', 'Good morning teacher!');

        // Assign DOST module -> attaches to section_module AND auto-creates module_assigned announcement
        $this->actingAs($teacher)
            ->postJson("/api/teacher/classes/{$classId}/modules", [
                'module_id' => $module->id,
            ])
            ->assertCreated()
            ->assertJsonPath('module.id', $module->id)
            ->assertJsonPath('announcement.type', 'module_assigned')
            ->assertJsonPath('announcement.module_id', $module->id)
            ->assertJsonPath('announcement.body_text', 'Assigned a new module: Polynomial Functions');

        // Class detail reflects 1 student, 1 assigned module, and 2 announcements
        $this->actingAs($teacher)
            ->getJson("/api/teacher/classes/{$classId}")
            ->assertOk()
            ->assertJsonCount(1, 'students')
            ->assertJsonCount(1, 'modules')
            ->assertJsonCount(2, 'announcements');
    }
}
