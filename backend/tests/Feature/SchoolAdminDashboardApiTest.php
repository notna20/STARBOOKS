<?php

namespace Tests\Feature;

use App\Models\DataModule;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SchoolAdminDashboardApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['sanctum.stateful' => ['localhost:5173']]);
    }

    public function test_only_school_admins_can_access_school_admin_endpoints()
    {
        $this->getJson('/api/school-admin/users')->assertUnauthorized();
        $this->getJson('/api/school-admin/modules')->assertUnauthorized();

        foreach (['teacher', 'student', 'system_admin'] as $role) {
            $user = User::factory()->create(['role' => $role]);

            $this->actingAs($user)
                ->getJson('/api/school-admin/users')
                ->assertForbidden();

            $this->actingAs($user)
                ->getJson('/api/school-admin/modules')
                ->assertForbidden();
        }
    }

    public function test_school_admin_can_crud_students_and_teachers_with_username_password_and_role_only()
    {
        $schoolAdmin = User::factory()->create(['role' => 'school_admin']);
        $this->actingAs($schoolAdmin);

        // Create Student with only email/username, password, and role
        $studentResponse = $this->postJson('/api/school-admin/users', [
            'email' => 'JUAN@STUDENT.EDU',
            'password' => 'studentpass123',
            'role' => 'Student',
        ])
            ->assertCreated()
            ->assertJsonPath('user.email', 'juan@student.edu')
            ->assertJsonPath('user.username', 'juan@student.edu')
            ->assertJsonPath('user.role', 'Student')
            ->assertJsonPath('user.created_by', $schoolAdmin->id)
            ->assertJsonMissingPath('user.grade_level')
            ->assertJsonMissingPath('user.section');

        $studentId = $studentResponse->json('user.id');
        $student = User::findOrFail($studentId);
        $this->assertSame('student', $student->role);
        $this->assertTrue(Hash::check('studentpass123', $student->password));

        // Create Teacher with username (non-email string works too)
        $teacherResponse = $this->postJson('/api/school-admin/users', [
            'username' => 'msantos.teacher',
            'password' => 'teacherpass123',
            'role' => 'Teacher',
        ])
            ->assertCreated()
            ->assertJsonPath('user.email', 'msantos.teacher')
            ->assertJsonPath('user.role', 'Teacher');

        $teacherId = $teacherResponse->json('user.id');

        // Cannot create System Admin or School Admin
        $this->postJson('/api/school-admin/users', [
            'email' => 'hack@admin.edu',
            'password' => 'adminpass123',
            'role' => 'system_admin',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['role']);

        // List returns only Teacher and Student accounts
        $this->getJson('/api/school-admin/users')
            ->assertOk()
            ->assertJsonCount(2, 'users');

        // Update Student without changing password
        $this->putJson("/api/school-admin/users/{$studentId}", [
            'email' => 'juan.updated@student.edu',
            'role' => 'Student',
        ])
            ->assertOk()
            ->assertJsonPath('user.email', 'juan.updated@student.edu')
            ->assertJsonPath('user.role', 'Student');

        $student->refresh();
        $this->assertTrue(Hash::check('studentpass123', $student->password));

        // Newly created student can log in
        $this->postJson('/api/logout')->assertNoContent();
        $this->withHeader('Origin', 'http://localhost:5173')
            ->postJson('/api/login', [
                'email' => 'juan.updated@student.edu',
                'password' => 'studentpass123',
            ])
            ->assertOk()
            ->assertJsonPath('user.role', 'student');

        // Switch back to school admin to verify RBAC & delete
        $this->actingAs($schoolAdmin);

        $systemAdmin = User::factory()->create(['role' => 'system_admin']);
        $this->putJson("/api/school-admin/users/{$systemAdmin->id}", [
            'email' => $systemAdmin->email,
            'role' => 'Teacher',
        ])->assertNotFound();
        $this->deleteJson("/api/school-admin/users/{$systemAdmin->id}")->assertNotFound();

        $this->deleteJson("/api/school-admin/users/{$teacherId}")
            ->assertNoContent();
        $this->assertDatabaseMissing('users', ['id' => $teacherId]);
    }

    public function test_school_admin_has_read_only_access_to_dost_modules()
    {
        $schoolAdmin = User::factory()->create(['role' => 'school_admin']);
        $systemAdmin = User::factory()->create(['role' => 'system_admin']);

        DataModule::create([
            'title' => 'Plate Tectonics',
            'description' => 'Earth and Space quarter 1 module',
            'grade_level' => 'Grade 10',
            'subject' => 'Science',
            'file_name' => 'plate-tectonics.pdf',
            'file_type' => 'PDF',
            'file_size' => '2.4 MB',
            'status' => 'Published',
            'uploaded_by' => $systemAdmin->id,
        ]);

        DataModule::create([
            'title' => 'Draft Module',
            'description' => 'Not published yet',
            'grade_level' => 'Grade 8',
            'subject' => 'Mathematics',
            'file_name' => 'draft.pptx',
            'file_type' => 'PPTX',
            'file_size' => '1.1 MB',
            'status' => 'Draft',
            'uploaded_by' => $systemAdmin->id,
        ]);

        $this->actingAs($schoolAdmin)
            ->getJson('/api/school-admin/modules')
            ->assertOk()
            ->assertJsonCount(1, 'modules')
            ->assertJsonPath('modules.0.title', 'Plate Tectonics')
            ->assertJsonPath('modules.0.file_type', 'PDF');

        // School Admins cannot POST, PUT, or DELETE master DOST modules
        $this->actingAs($schoolAdmin)
            ->postJson('/api/school-admin/modules', ['title' => 'Unauthorized'])
            ->assertStatus(405);

        $this->actingAs($schoolAdmin)
            ->putJson('/api/school-admin/modules/1', ['title' => 'Unauthorized'])
            ->assertNotFound();

        $this->actingAs($schoolAdmin)
            ->deleteJson('/api/school-admin/modules/1')
            ->assertNotFound();

        // Published modules endpoint is viewable by every authenticated role
        foreach (['system_admin', 'school_admin', 'teacher', 'student'] as $role) {
            $viewer = User::factory()->create(['role' => $role]);

            $this->actingAs($viewer)
                ->getJson('/api/modules/published')
                ->assertOk()
                ->assertJsonCount(1, 'modules')
                ->assertJsonPath('modules.0.title', 'Plate Tectonics');
        }
    }
}
