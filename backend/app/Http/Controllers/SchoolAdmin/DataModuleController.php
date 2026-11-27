<?php

namespace App\Http\Controllers\SchoolAdmin;

use App\Http\Controllers\Controller;
use App\Models\DataModule;
use Illuminate\Support\Facades\Storage;

class DataModuleController extends Controller
{
    public function index()
    {
        $modules = DataModule::query()
            ->where('status', 'Published')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (DataModule $module) => $module->toModuleArray('/api/school-admin/modules'))
            ->values();

        return response()->json([
            'modules' => $modules,
        ]);
    }

    public function download(int $id)
    {
        $module = DataModule::query()
            ->where('status', 'Published')
            ->findOrFail($id);

        if (! $module->file_path || ! Storage::disk('public')->exists($module->file_path)) {
            abort(404, 'Module file is not available on the server.');
        }

        if (request()->boolean('download')) {
            return Storage::disk('public')->download($module->file_path, $module->file_name);
        }

        return response()->file(Storage::disk('public')->path($module->file_path), [
            'Content-Disposition' => 'inline; filename="'.$module->file_name.'"',
        ]);
    }
}
