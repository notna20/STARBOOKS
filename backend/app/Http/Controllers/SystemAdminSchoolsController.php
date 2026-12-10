<?php

namespace App\Http\Controllers;

use App\Models\School;
use App\Models\SystemActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class SystemAdminSchoolsController extends Controller
{
    public function index(Request $request)
    {
        $this->authorizeSystemAdmin($request);
        return response()->json(['schools' => School::query()->withCount(['users as school_admins_count' => fn ($q) => $q->where('role', 'school_admin')])->orderBy('name')->get()]);
    }

    public function store(Request $request)
    {
        $this->authorizeSystemAdmin($request);
        $request->merge(['domain' => $this->normalizeDomain((string) $request->input('domain'))]);
        $data = $request->validate(['name' => ['required', 'string', 'max:255', 'unique:schools,name'], 'domain' => ['required', 'string', 'max:190', 'regex:/^@[a-z0-9.-]+$/', 'unique:schools,domain']]);
        $school = School::create(['name' => trim($data['name']), 'domain' => substr($data['domain'], 1), 'status' => 'Active']);
        SystemActivityLog::create(['actor_id' => $request->user()->id, 'message' => "Created school folder '{$school->name}'"]);
        return response()->json(['school' => $school], 201);
    }

    public function update(Request $request, int $id)
    {
        $this->authorizeSystemAdmin($request);
        $school = School::findOrFail($id);
        $request->merge(['domain' => $this->normalizeDomain((string) $request->input('domain'))]);
        $data = $request->validate(['name' => ['required', 'string', 'max:255', Rule::unique('schools', 'name')->ignore($school->id)], 'domain' => ['required', 'string', 'max:190', 'regex:/^@[a-z0-9.-]+$/', Rule::unique('schools', 'domain')->ignore($school->id)], 'status' => ['sometimes', Rule::in(['Active', 'Inactive'])]]);
        $newDomain = substr($data['domain'], 1);
        $users = $school->users()->get();
        if ($newDomain !== $school->domain) {
            $candidateEmails = $users->map(fn ($user) => strstr($user->email, '@', true).'@'.$newDomain)->all();
            if (DB::table('users')->whereIn('email', $candidateEmails)->whereNotIn('school_id', [$school->id])->exists()) {
                throw ValidationException::withMessages(['domain' => 'That domain would create a duplicate account email.']);
            }
        }
        DB::transaction(function () use ($school, $data, $newDomain, $users) {
            $school->update(['name' => trim($data['name']), 'domain' => $newDomain, 'status' => $data['status'] ?? $school->status]);
            foreach ($users as $user) {
                $prefix = strstr($user->email, '@', true);
                $user->email = $prefix.'@'.$newDomain;
                $user->school = $school->name;
                $user->save();
            }
        });
        return response()->json(['school' => $school->fresh()]);
    }

    public function destroy(Request $request, int $id)
    {
        $this->authorizeSystemAdmin($request);
        $school = School::findOrFail($id);
        if ($school->users()->exists() || \Illuminate\Support\Facades\DB::table('class_sections')->where('school_id', $school->id)->exists()) {
            return response()->json(['message' => 'This school folder still has accounts or classes. Remove those records before deleting it.'], 409);
        }
        $school->delete();
        return response()->noContent();
    }

    private function normalizeDomain(string $domain): string
    {
        $domain = strtolower(trim($domain));
        $domain = ltrim($domain, '@');
        return '@'.$domain;
    }

    private function authorizeSystemAdmin(Request $request): void
    {
        abort_unless($request->user()?->role === 'system_admin', 403, 'Only System Admins can manage school folders.');
    }
}
