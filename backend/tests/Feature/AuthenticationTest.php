<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\PreprovisionedAccountsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config(['sanctum.stateful' => ['localhost:5173']]);
    }

    public function test_preprovisioned_user_can_log_in_and_gets_their_role()
    {
        $user = User::factory()->create([
            'email' => 'teacher@school.edu.ph',
            'password' => bcrypt('teacher-password'),
            'role' => 'teacher',
        ]);

        $response = $this->withHeader('Origin', 'http://localhost:5173')
            ->postJson('/api/login', [
                'email' => $user->email,
                'password' => 'teacher-password',
            ]);

        $response->assertOk()
            ->assertJsonPath('user.email', $user->email)
            ->assertJsonPath('user.role', 'teacher');

        $this->assertAuthenticatedAs($user, 'web');

        $this->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('user.role', 'teacher');

        $this->postJson('/api/logout')->assertNoContent();
        $this->assertGuest('web');
    }

    public function test_invalid_password_is_rejected()
    {
        User::factory()->create([
            'email' => 'student@school.edu.ph',
            'password' => bcrypt('correct-password'),
            'role' => 'student',
        ]);

        $this->withHeader('Origin', 'http://localhost:5173')
            ->postJson('/api/login', [
                'email' => 'student@school.edu.ph',
                'password' => 'wrong-password',
            ])
            ->assertUnprocessable()
            ->assertJsonPath('message', 'The provided credentials are incorrect.');

        $this->assertGuest('web');
    }

    public function test_dashboard_user_endpoint_requires_authentication()
    {
        $this->getJson('/api/user')->assertUnauthorized();
    }

    public function test_preprovisioned_accounts_are_created_with_hashed_passwords()
    {
        $accounts = [
            [
                'name' => 'Teacher',
                'email' => 'teacher@school.edu.ph',
                'role' => 'teacher',
                'password' => 'teacher-test-password',
            ],
            [
                'name' => 'School Administrator',
                'email' => 'schooladmin@school.edu.ph',
                'role' => 'school_admin',
                'password' => 'school-admin-test-password',
            ],
            [
                'name' => 'Student',
                'email' => 'student@school.edu.ph',
                'role' => 'student',
                'password' => 'student-test-password',
            ],
            [
                'name' => 'System Administrator',
                'email' => 'systemadmin@school.edu.ph',
                'role' => 'system_admin',
                'password' => 'system-admin-test-password',
            ],
        ];

        config(['starbooks.accounts' => $accounts]);
        (new PreprovisionedAccountsSeeder())->run();

        $this->assertDatabaseCount('users', 4);

        foreach ($accounts as $account) {
            $user = User::where('email', $account['email'])->firstOrFail();

            $this->assertSame($account['role'], $user->role);
            $this->assertTrue(Hash::check($account['password'], $user->password));
            $this->assertNotSame($account['password'], $user->password);
        }

        $this->withHeader('Origin', 'http://localhost:5173')
            ->postJson('/api/login', [
                'email' => 'schooladmin@school.edu.ph',
                'password' => 'school-admin-test-password',
            ])
            ->assertOk()
            ->assertJsonPath('user.role', 'school_admin');
    }
}
