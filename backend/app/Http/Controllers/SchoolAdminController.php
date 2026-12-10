<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\SystemActivityLog;
use App\Models\School;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class SchoolAdminController extends Controller
{
    public function index(Request $request, ?int $schoolId = null)
    {
        $this->authorizeSystemAdmin($request);

        return response()->json([
            'school_admins' => User::query()
                ->where('role', 'school_admin')
                ->when($schoolId, fn ($q) => $q->where('school_id', $schoolId))
                ->orderBy('name')
                ->get()
                ->map(fn (User $admin) => $this->schoolAdminData($admin))
                ->values(),
        ]);
    }

    public function store(Request $request, ?int $schoolId = null)
    {
        $this->authorizeSystemAdmin($request);
        $school = School::findOrFail($schoolId ?? (int) $request->input('school_id'));
        abort_if($school->status !== 'Active', 422, 'School Admin accounts can only be added to active schools.');
        $this->normalizeEmail($request, $school);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'first_name' => ['required', 'string', 'max:120'],
            'last_name' => ['required', 'string', 'max:120'],
            'username' => ['required', 'string', 'max:190', 'regex:/^[a-zA-Z0-9._-]+$/'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email', function ($attribute, $value, $fail) use ($school) { if (! str_ends_with(strtolower($value), '@'.strtolower($school->domain))) $fail('The username must use this school folder domain.'); }],
            'password' => ['required', 'string', 'min:12'],
            'password_confirmation' => ['required', 'same:password'],
        ]);

        $admin = User::create([
            'name' => trim($validated['first_name'].' '.$validated['last_name']),
            'school' => $school->name,
            'school_id' => $school->id,
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'school_admin',
            'status' => 'Active',
        ]);
        SystemActivityLog::create([
            'actor_id' => $request->user()?->id,
            'message' => "Provisioned School Admin account for {$admin->school}",
        ]);

        return response()->json([
            'school_admin' => $this->schoolAdminData($admin),
        ], 201);
    }

    public function update(Request $request, int $id)
    {
        $this->authorizeSystemAdmin($request);
        $admin = User::query()
            ->where('role', 'school_admin')
            ->findOrFail($id);
        $school = School::findOrFail($admin->school_id);
        $this->normalizeEmail($request, $school);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'school' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($admin->id),
                function ($attribute, $value, $fail) use ($school) { if (! str_ends_with(strtolower($value), '@'.strtolower($school->domain))) $fail('The username must use this school folder domain.'); },
            ],
            'password' => ['nullable', 'string', 'min:12'],
            'status' => ['required', Rule::in(['Active', 'Inactive'])],
        ]);

        $admin->name = $validated['name'];
        $admin->school = $school->name;
        $admin->school_id = $school->id;
        $admin->email = $validated['email'];
        $admin->status = $validated['status'];
        if (! empty($validated['password'])) {
            $admin->password = Hash::make($validated['password']);
        }
        $admin->save();

        return response()->json([
            'school_admin' => $this->schoolAdminData($admin),
        ]);
    }

    public function destroy(Request $request, int $id)
    {
        $this->authorizeSystemAdmin($request);

        $admin = User::query()
            ->where('role', 'school_admin')
            ->findOrFail($id);
        $admin->delete();

        return response()->noContent();
    }

    public function updateForSchool(Request $request, int $schoolId, int $id)
    {
        $this->authorizeSystemAdmin($request);
        $school = School::findOrFail($schoolId);
        $admin = User::query()->where('role', 'school_admin')->where('school_id', $school->id)->findOrFail($id);
        $username = trim((string) $request->input('username', ''));
        $username = strtolower(strstr($username, '@', true) ?: $username);
        $email = $username.'@'.strtolower($school->domain);
        $request->merge(['email' => $email]);
        $validated = $request->validate([
            'first_name' => ['required', 'string', 'max:120'],
            'last_name' => ['required', 'string', 'max:120'],
            'username' => ['required', 'string', 'max:190', 'regex:/^[a-z0-9._-]+$/'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($admin->id)],
            'status' => ['required', Rule::in(['Active', 'Inactive'])],
            'password' => ['nullable', 'string', 'min:12'],
        ]);
        $admin->name = trim($validated['first_name'].' '.$validated['last_name']);
        $admin->email = $validated['email'];
        $admin->school_id = $school->id;
        $admin->school = $school->name;
        $admin->status = $validated['status'];
        if (! empty($validated['password'])) $admin->password = Hash::make($validated['password']);
        $admin->save();
        return response()->json(['school_admin' => $this->schoolAdminData($admin)]);
    }

    public function destroyForSchool(Request $request, int $schoolId, int $id)
    {
        $this->authorizeSystemAdmin($request);
        $admin = User::query()->where('role', 'school_admin')->where('school_id', $schoolId)->findOrFail($id);
        $admin->delete();
        return response()->noContent();
    }

    private function authorizeSystemAdmin(Request $request): void
    {
        abort_unless(
            $request->user()?->role === 'system_admin',
            403,
            'Only System Admins can manage School Admin accounts.'
        );
    }

    private function normalizeEmail(Request $request, ?School $school = null): void
    {
        if ($school) {
            $username = trim((string) $request->input('username', $request->input('email', '')));
            $username = strstr($username, '@', true) ?: $username;
            $request->merge(['username' => $username, 'email' => strtolower($username.'@'.$school->domain)]);
        }
        $request->merge([
            'email' => strtolower(trim((string) $request->input('email'))),
        ]);
    }

    private function schoolAdminData(User $admin): array
    {
        return [
            'id' => $admin->id,
            'name' => $admin->name,
            'school' => $admin->school ?? '',
            'school_id' => $admin->school_id,
            'school_domain' => $admin->schoolFolder()->value('domain'),
            'email' => $admin->email,
            'status' => $admin->status ?? 'Active',
            'updated_at' => $admin->updated_at?->toDateString(),
        ];
    }
}
