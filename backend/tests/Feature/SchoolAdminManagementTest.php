<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SchoolAdminManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['sanctum.stateful' => ['localhost:5173']]);
    }

    public function test_system_admin_can_create_update_list_and_delete_school_admins()
    {
        $systemAdmin = User::factory()->create(['role' => 'system_admin']);
        $this->actingAs($systemAdmin);

        $this->postJson('/api/school-admins', [
            'name' => 'Avery Santos',
            'school' => 'North Campus',
            'email' => 'AVERY@EXAMPLE.EDU',
            'password' => 'long-school-admin-password',
            'role' => 'student',
            'status' => 'Active',
        ])
            ->assertCreated()
            ->assertJsonPath('school_admin.name', 'Avery Santos')
            ->assertJsonPath('school_admin.email', 'avery@example.edu')
            ->assertJsonPath('school_admin.status', 'Active');

        $admin = User::where('email', 'avery@example.edu')->firstOrFail();
        $this->assertSame('school_admin', $admin->role);
        $this->assertSame('North Campus', $admin->school);
        $this->assertTrue(Hash::check('long-school-admin-password', $admin->password));

        $this->putJson("/api/school-admins/{$admin->id}", [
            'name' => 'Avery Reyes',
            'school' => 'South Campus',
            'email' => 'avery@example.edu',
            'status' => 'Inactive',
        ])
            ->assertOk()
            ->assertJsonPath('school_admin.name', 'Avery Reyes')
            ->assertJsonPath('school_admin.school', 'South Campus')
            ->assertJsonPath('school_admin.status', 'Inactive');

        $admin->refresh();
        $this->assertTrue(Hash::check('long-school-admin-password', $admin->password));

        $this->getJson('/api/school-admins')
            ->assertOk()
            ->assertJsonCount(1, 'school_admins')
            ->assertJsonPath('school_admins.0.id', $admin->id);

        $this->deleteJson("/api/school-admins/{$admin->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('users', ['id' => $admin->id]);
    }

    public function test_only_system_admins_can_manage_school_admins()
    {
        $this->getJson('/api/school-admins')->assertUnauthorized();

        $teacher = User::factory()->create(['role' => 'teacher']);
        $this->actingAs($teacher)
            ->getJson('/api/school-admins')
            ->assertForbidden();
    }

    public function test_inactive_school_admin_cannot_log_in()
    {
        User::factory()->create([
            'email' => 'inactive@example.edu',
            'password' => Hash::make('long-school-admin-password'),
            'role' => 'school_admin',
            'status' => 'Inactive',
        ]);

        $this->withHeader('Origin', 'http://localhost:5173')
            ->postJson('/api/login', [
                'email' => 'inactive@example.edu',
                'password' => 'long-school-admin-password',
            ])
            ->assertUnprocessable()
            ->assertJsonPath('message', 'The provided credentials are incorrect.');

        $this->assertGuest('web');
    }

    public function test_school_admin_email_must_be_unique_and_password_must_be_long_enough()
    {
        $systemAdmin = User::factory()->create(['role' => 'system_admin']);
        User::factory()->create([
            'email' => 'existing@example.edu',
            'role' => 'school_admin',
        ]);

        $this->actingAs($systemAdmin)
            ->postJson('/api/school-admins', [
                'name' => 'Another Admin',
                'school' => 'East Campus',
                'email' => 'EXISTING@example.edu',
                'password' => 'short',
                'status' => 'Active',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email', 'password']);
    }
}
