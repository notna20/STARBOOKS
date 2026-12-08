<?php

namespace App\Http\Controllers\SchoolAdmin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    private const MANAGED_ROLES = ['teacher', 'student'];

    public function index()
    {
        $users = User::query()
            ->whereIn('role', self::MANAGED_ROLES)
            ->orderByDesc('created_at')
            ->orderBy('email')
            ->get()
            ->map(fn (User $user) => $this->userData($user))
            ->values();

        return response()->json([
            'users' => $users,
        ]);
    }

    public function store(Request $request)
    {
        $this->normalizeInput($request);

        $validated = $request->validate([
            'email' => ['required', 'string', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'password_confirmation' => ['required', 'same:password'],
            'role' => ['required', Rule::in(self::MANAGED_ROLES)],
            'first_name' => ['required', 'string', 'max:120'],
            'last_name' => ['required', 'string', 'max:120'],
        ]);

        $user = User::create([
            'name' => trim($validated['first_name'].' '.$validated['last_name']),
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'status' => 'Active',
            'created_by' => $request->user()->id,
        ]);

        return response()->json([
            'user' => $this->userData($user),
        ], 201);
    }

    public function update(Request $request, int $id)
    {
        $user = User::query()
            ->whereIn('role', self::MANAGED_ROLES)
            ->findOrFail($id);

        $this->normalizeInput($request, $user->role);

        $validated = $request->validate([
            'email' => [
                'required',
                'string',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'password' => ['nullable', 'string', 'min:8'],
            'role' => ['required', Rule::in(self::MANAGED_ROLES)],
        ]);

        $user->name = $this->deriveDisplayName($validated['email']);
        $user->email = $validated['email'];
        $user->role = $validated['role'];

        if (! empty($validated['password'])) {
            $user->password = Hash::make($validated['password']);
        }

        $user->save();

        return response()->json([
            'user' => $this->userData($user),
        ]);
    }

    public function destroy(int $id)
    {
        $user = User::query()
            ->whereIn('role', self::MANAGED_ROLES)
            ->findOrFail($id);

        $user->delete();

        return response()->noContent();
    }

    private function normalizeInput(Request $request, ?string $defaultRole = null): void
    {
        $rawEmail = $request->input('email') ?? $request->input('username') ?? '';
        $rawRole = $request->input('role') ?? $defaultRole ?? '';

        $normalizedRole = match (strtolower(trim((string) $rawRole))) {
            'teacher' => 'teacher',
            'student' => 'student',
            default => trim((string) $rawRole),
        };

        $request->merge([
            'email' => strtolower(trim((string) $rawEmail)),
            'role' => $normalizedRole,
        ]);
    }

    private function deriveDisplayName(string $email): string
    {
        $localPart = str_contains($email, '@') ? strstr($email, '@', true) : $email;
        return $localPart !== '' ? $localPart : $email;
    }

    private function userData(User $user): array
    {
        return [
            'id' => $user->id,
            'user_id' => $user->id,
            'email' => $user->email,
            'username' => $user->email,
            'role' => $user->role === 'teacher' ? 'Teacher' : 'Student',
            'created_by' => $user->created_by,
            'updated_at' => $user->updated_at?->toDateString(),
        ];
    }
}
