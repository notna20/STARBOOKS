<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class SchoolAdminController extends Controller
{
    public function index(Request $request)
    {
        $this->authorizeSystemAdmin($request);

        return response()->json([
            'school_admins' => User::query()
                ->where('role', 'school_admin')
                ->orderBy('name')
                ->get()
                ->map(fn (User $admin) => $this->schoolAdminData($admin))
                ->values(),
        ]);
    }

    public function store(Request $request)
    {
        $this->authorizeSystemAdmin($request);
        $this->normalizeEmail($request);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'first_name' => ['required', 'string', 'max:120'],
            'last_name' => ['required', 'string', 'max:120'],
            'school' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:12'],
            'password_confirmation' => ['required', 'same:password'],
        ]);

        $admin = User::create([
            'name' => trim($validated['first_name'].' '.$validated['last_name']),
            'school' => $validated['school'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'school_admin',
            'status' => 'Active',
        ]);

        return response()->json([
            'school_admin' => $this->schoolAdminData($admin),
        ], 201);
    }

    public function update(Request $request, int $id)
    {
        $this->authorizeSystemAdmin($request);
        $this->normalizeEmail($request);

        $admin = User::query()
            ->where('role', 'school_admin')
            ->findOrFail($id);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'school' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($admin->id),
            ],
            'password' => ['nullable', 'string', 'min:12'],
            'status' => ['required', Rule::in(['Active', 'Inactive'])],
        ]);

        $admin->name = $validated['name'];
        $admin->school = $validated['school'];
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

    private function authorizeSystemAdmin(Request $request): void
    {
        abort_unless(
            $request->user()?->role === 'system_admin',
            403,
            'Only System Admins can manage School Admin accounts.'
        );
    }

    private function normalizeEmail(Request $request): void
    {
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
            'email' => $admin->email,
            'status' => $admin->status ?? 'Active',
            'updated_at' => $admin->updated_at?->toDateString(),
        ];
    }
}
