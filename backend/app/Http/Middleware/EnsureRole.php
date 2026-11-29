<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class EnsureRole
{
    public function handle(Request $request, Closure $next, string ...$roles)
    {
        $userRole = $request->user()?->role;

        abort_unless(
            $userRole && in_array($userRole, $roles, true),
            403,
            'You do not have permission to access this resource.'
        );

        return $next($request);
    }
}
