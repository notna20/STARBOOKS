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
        abort_if(! request()->user()->school_id, 403, 'Your account is not assigned to a school.');
        $users = User::query()
            ->whereIn('role', self::MANAGED_ROLES)
            ->where('school_id', request()->user()->school_id)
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
        abort_if(! $request->user()->school_id, 403, 'Your account is not assigned to a school.');
        $this->normalizeInput($request, $request->user()->schoolFolder?->domain);

        $validated = $request->validate([
            'email' => ['required', 'string', 'max:255', 'unique:users,email', function ($attribute, $value, $fail) use ($request) { if (! $request->user()->school_id || ! str_ends_with(strtolower($value), '@'.strtolower((string) $request->user()->schoolFolder?->domain))) $fail('Use the username suffix assigned to your school.'); }],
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
            'school_id' => $request->user()->school_id,
            'school' => $request->user()->schoolFolder?->name ?? $request->user()->school,
        ]);

        return response()->json([
            'user' => $this->userData($user),
        ], 201);
    }

    public function update(Request $request, int $id)
    {
        abort_if(! $request->user()->school_id, 403, 'Your account is not assigned to a school.');
        $user = User::query()
            ->whereIn('role', self::MANAGED_ROLES)
            ->where('school_id', $request->user()->school_id)
            ->findOrFail($id);

        $this->normalizeInput($request, $user->role, $request->user()->schoolFolder?->domain);

        $validated = $request->validate([
            'email' => [
                'required',
                'string',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
                function ($attribute, $value, $fail) use ($request) { if (! str_ends_with(strtolower($value), '@'.strtolower((string) $request->user()->schoolFolder?->domain))) $fail('Use the username suffix assigned to your school.'); },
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
        abort_if(! request()->user()->school_id, 403, 'Your account is not assigned to a school.');
        $user = User::query()
            ->whereIn('role', self::MANAGED_ROLES)
            ->where('school_id', request()->user()->school_id)
            ->findOrFail($id);

        $user->delete();

        return response()->noContent();
    }

    private function normalizeInput(Request $request, ?string $defaultRole = null, ?string $domain = null): void
    {
        $rawEmail = $request->input('email') ?? $request->input('username') ?? '';
        $rawRole = $request->input('role') ?? $defaultRole ?? '';

        $normalizedRole = match (strtolower(trim((string) $rawRole))) {
            'teacher' => 'teacher',
            'student' => 'student',
            default => trim((string) $rawRole),
        };

        $email = strtolower(trim((string) $rawEmail));
        if ($domain) {
            $username = strstr($email, '@', true) ?: $email;
            $email = $username.'@'.strtolower($domain);
        }
        $request->merge([
            'email' => $email,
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
            'name' => $user->name,
            'email' => $user->email,
            'username' => $user->email,
            'role' => $user->role === 'teacher' ? 'Teacher' : 'Student',
            'created_by' => $user->created_by,
            'school_id' => $user->school_id,
            'school' => $user->school,
            'updated_at' => $user->updated_at?->toDateString(),
        ];
    }
}
