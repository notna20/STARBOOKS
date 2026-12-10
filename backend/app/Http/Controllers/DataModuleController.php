<?php

namespace App\Http\Controllers;

use App\Models\DataModule;
use App\Models\SystemActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class DataModuleController extends Controller
{
    public function index()
    {
        $modules = DataModule::query()
            ->with('uploader:id,role')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (DataModule $module) => $module->toModuleArray())
            ->values();

        return response()->json([
            'modules' => $modules,
        ]);
    }

    public function published()
    {
        $modules = DataModule::query()
            ->with('uploader:id,role')
            ->where('status', 'Approved')
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (DataModule $module) => $module->toModuleArray())
            ->values();

        return response()->json([
            'modules' => $modules,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'grade_level' => ['nullable', 'string', 'max:50'],
            'subject' => ['nullable', 'string', 'max:255'],
            'file' => ['nullable', 'file', 'max:51200', function ($attribute, $file, $fail) {
                $this->validateModuleUpload($file, $fail);
            }],
            'dost_cloud_url' => ['nullable', 'string', 'max:1000'],
            'slides' => ['nullable', 'string'],
        ]);

        $file = $request->file('file');
        $filePath = $file ? $file->store('modules', 'public') : null;
        $fileName = $file ? $file->getClientOriginalName() : 'module-file.pdf';
        $fileType = $file ? strtoupper($file->getClientOriginalExtension()) : 'PDF';
        $fileSize = $file ? $this->formatBytes($file->getSize()) : '0 KB';

        $slides = null;
        if (! empty($validated['slides'])) {
            $decoded = json_decode($validated['slides'], true);
            if (is_array($decoded)) {
                $slides = $decoded;
            }
        }

        $module = DataModule::create([
            'title' => $validated['title'],
            'description' => $validated['description'] ?? '',
            'grade_level' => $validated['grade_level'] ?? 'General',
            'subject' => $validated['subject'] ?? 'General',
            'file_name' => $fileName,
            'file_type' => $fileType,
            'file_size' => $fileSize,
            'file_path' => $filePath,
            'dost_cloud_url' => $validated['dost_cloud_url'] ?? null,
            'slides' => $slides,
            'status' => 'Pending Review',
            'uploaded_by' => $request->user()->id,
        ]);
        $module->load('uploader:id,role');
        $this->recordActivity($request, "Uploaded new master module '{$module->title}'");

        return response()->json([
            'module' => $module->toModuleArray(),
        ], 201);
    }

    public function update(Request $request, int $id)
    {
        $module = DataModule::findOrFail($id);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'grade_level' => ['nullable', 'string', 'max:50'],
            'subject' => ['nullable', 'string', 'max:255'],
            'status' => ['nullable', Rule::in(['Approved', 'Pending Review', 'Rejected', 'Archived', 'Draft'])],
            'file' => ['nullable', 'file', 'max:51200', function ($attribute, $file, $fail) {
                $this->validateModuleUpload($file, $fail);
            }],
            'dost_cloud_url' => ['nullable', 'string', 'max:1000'],
            'slides' => ['nullable', 'string'],
        ]);

        if ($request->hasFile('file')) {
            if ($module->file_path && Storage::disk('public')->exists($module->file_path)) {
                Storage::disk('public')->delete($module->file_path);
            }
            $file = $request->file('file');
            $module->file_path = $file->store('modules', 'public');
            $module->file_name = $file->getClientOriginalName();
            $module->file_type = strtoupper($file->getClientOriginalExtension());
            $module->file_size = $this->formatBytes($file->getSize());
        }

        if (array_key_exists('slides', $validated) && ! empty($validated['slides'])) {
            $decoded = json_decode($validated['slides'], true);
            if (is_array($decoded)) {
                $module->slides = $decoded;
            }
        }

        $previousStatus = $module->status;
        $module->title = $validated['title'];
        $module->description = $validated['description'] ?? '';
        if (! empty($validated['grade_level'])) {
            $module->grade_level = $validated['grade_level'];
        }
        if (! empty($validated['subject'])) {
            $module->subject = $validated['subject'];
        }
        if (! empty($validated['status'])) {
            $module->status = $validated['status'];
        }
        if (array_key_exists('dost_cloud_url', $validated)) {
            $module->dost_cloud_url = $validated['dost_cloud_url'];
        }
        $module->save();
        $module->load('uploader:id,role');

        if ($previousStatus !== $module->status && in_array($module->status, ['Approved', 'Rejected'], true)) {
            $action = strtolower($module->status === 'Approved' ? 'approved' : 'rejected');
            $this->recordActivity($request, "DOST System Admin {$action} '{$module->title}'");
        }

        return response()->json([
            'module' => $module->toModuleArray(),
        ]);
    }

    public function updateStatus(Request $request, int $id)
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['Approved', 'Pending Review', 'Rejected', 'Archived'])],
        ]);

        $module = DataModule::findOrFail($id);
        $previousStatus = $module->status;
        $module->status = $validated['status'];
        $module->save();
        $module->load('uploader:id,role');

        if ($previousStatus !== $module->status && in_array($module->status, ['Approved', 'Rejected'], true)) {
            $action = strtolower($module->status === 'Approved' ? 'approved' : 'rejected');
            $this->recordActivity($request, "DOST System Admin {$action} '{$module->title}'");
        }

        return response()->json(['module' => $module->toModuleArray()]);
    }

    public function destroy(Request $request, int $id)
    {
        $module = DataModule::findOrFail($id);

        if ($module->file_path && Storage::disk('public')->exists($module->file_path)) {
            Storage::disk('public')->delete($module->file_path);
        }

        $moduleTitle = $module->title;
        $module->delete();
        $this->recordActivity($request, "Deleted master module '{$moduleTitle}'");

        return response()->noContent();
    }

    private function recordActivity(Request $request, string $message): void
    {
        SystemActivityLog::create([
            'actor_id' => $request->user()?->id,
            'message' => $message,
        ]);
    }

    public function download(Request $request, int $id)
    {
        $module = DataModule::findOrFail($id);

        if ($request->user()?->role !== 'system_admin' && $module->status !== 'Approved') {
            abort(403, 'You do not have permission to access this module.');
        }

        if (! $module->file_path || ! Storage::disk('public')->exists($module->file_path)) {
            abort(404, 'Module file is not available on the server.');
        }

        if ($request->boolean('download')) {
            return Storage::disk('public')->download($module->file_path, $module->file_name);
        }

        $fullPath = Storage::disk('public')->path($module->file_path);

        return response()->file($fullPath, [
            'Content-Disposition' => 'inline; filename="'.$module->file_name.'"',
        ]);
    }

    private function formatBytes(int $bytes): string
    {
        if ($bytes <= 0) {
            return '0 KB';
        }
        if ($bytes < 1024 * 1024) {
            return max(1, (int) round($bytes / 1024)).' KB';
        }

        return number_format($bytes / (1024 * 1024), 1).' MB';
    }

    private function validateModuleUpload($file, callable $fail): void
    {
        $extension = strtolower($file->getClientOriginalExtension());
        $mimeType = strtolower((string) $file->getMimeType());
        $valid = false;

        if ($extension === 'pdf') {
            $valid = $mimeType === 'application/pdf';
        } elseif ($extension === 'ppt') {
            $valid = in_array($mimeType, [
                'application/vnd.ms-powerpoint',
                'application/mspowerpoint',
                'application/powerpoint',
                'application/x-mspowerpoint',
            ], true);

            if (! $valid) {
                $handle = fopen($file->getRealPath(), 'rb');
                $signature = $handle ? fread($handle, 8) : '';
                if ($handle) fclose($handle);
                $valid = bin2hex($signature) === 'd0cf11e0a1b11ae1';
            }
        } elseif ($extension === 'pptx') {
            $valid = $mimeType === 'application/vnd.openxmlformats-officedocument.presentationml.presentation';

            // MIME detection varies across browsers, Windows installations, and
            // PHP fileinfo databases. A PPTX is an OOXML ZIP package, so inspect
            // the package itself instead of trusting the detected MIME type.
            if (class_exists(\ZipArchive::class)) {
                $archive = new \ZipArchive();
                if ($archive->open($file->getRealPath(), \ZipArchive::RDONLY) === true) {
                    $hasContentTypes = false;
                    $hasPresentation = false;

                    for ($index = 0; $index < $archive->numFiles; $index++) {
                        $entryName = strtolower((string) $archive->getNameIndex($index));
                        $hasContentTypes = $hasContentTypes || $entryName === '[content_types].xml';
                        $hasPresentation = $hasPresentation || $entryName === 'ppt/presentation.xml';
                    }

                    $valid = $hasContentTypes && $hasPresentation;
                    $archive->close();
                }
            }
        }

        if (! $valid) {
            $fail('The module file must be a valid PDF, PPT, or PPTX file.');
        }
    }
}
