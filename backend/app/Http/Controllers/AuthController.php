<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'username' => ['required', 'string'],
            'password' => ['required', 'string'],
        ]);
        $credentials = [
            'email' => strtolower(trim($credentials['username'])),
            'password' => $credentials['password'],
        ];

        if (! Auth::attempt($credentials)) {
            return response()->json([
                'message' => 'The provided credentials are incorrect.',
            ], 422);
        }

        $user = $request->user();
        if (($user->role === 'school_admin' && $user->status === 'Inactive') || ($user->school_id && $user->schoolFolder?->status === 'Inactive')) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return response()->json([
                'message' => 'The provided credentials are incorrect.',
            ], 422);
        }

        $request->session()->regenerate();

        return response()->json([
            'user' => array_merge($user->only(['id', 'name', 'email', 'role']), [
                'schoolId' => $user->school_id,
                'schoolName' => $user->schoolFolder?->name ?? $user->school,
                'schoolDomain' => $user->schoolFolder?->domain,
            ]),
        ]);
    }

    public function logout(Request $request)
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }
}
