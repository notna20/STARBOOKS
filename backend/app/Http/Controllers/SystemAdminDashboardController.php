<?php

namespace App\Http\Controllers;

use App\Models\DataModule;
use App\Models\SystemActivityLog;
use App\Models\School;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;

class SystemAdminDashboardController extends Controller
{
    public function overview(): JsonResponse
    {
        $modules = DataModule::query()->whereIn('file_type', ['PDF', 'PPT', 'PPTX'])->get(['id', 'file_path', 'file_size', 'file_type']);
        $storageBytes = $modules->sum(function (DataModule $module): int {
            if ($module->file_path && Storage::disk('public')->exists($module->file_path)) {
                return (int) Storage::disk('public')->size($module->file_path);
            }

            if (preg_match('/^([0-9]+(?:\.[0-9]+)?)\s*(KB|MB|GB)$/i', (string) $module->file_size, $matches) !== 1) {
                return 0;
            }

            $unit = strtoupper($matches[2]);
            $factor = ['KB' => 1024, 'MB' => 1024 ** 2, 'GB' => 1024 ** 3][$unit] ?? 1;
            return (int) round((float) $matches[1] * $factor);
        });

        $provisionedSchools = School::query()->whereHas('users', fn ($query) => $query->where('role', 'school_admin'))->count();
        $activePartnerSchools = School::query()->where('status', 'Active')->whereHas('users', fn ($query) => $query->where('role', 'school_admin')->where('status', 'Active'))->count();

        return response()->json([
            'stats' => [
                'total_schools' => $provisionedSchools,
                'active_partner_schools' => $activePartnerSchools,
                'total_teachers' => User::query()->where('role', 'teacher')->count(),
                'total_students' => User::query()->where('role', 'student')->count(),
                'total_modules' => DataModule::query()->count(),
                'pending_modules' => DataModule::query()->where('status', 'Pending Review')->count(),
                'approved_modules' => DataModule::query()->where('status', 'Approved')->count(),
                'storage_bytes' => $storageBytes,
            ],
            'activities' => SystemActivityLog::query()
                ->latest('created_at')
                ->latest('id')
                ->limit(30)
                ->get(['id', 'message', 'created_at']),
        ]);
    }
}
