<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\ClassSection;
use App\Models\DataModule;
use App\Models\SectionModule;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SectionModuleController extends Controller
{
    public function store(Request $request, int $id)
    {
        $section = ClassSection::findOrFail($id);

        abort_unless(
            (int) $section->created_by === (int) $request->user()->id && (int) $section->school_id === (int) $request->user()->school_id,
            403,
            'You do not have permission to assign modules to this class.'
        );

        $validated = $request->validate([
            'module_id' => ['required', 'integer', 'exists:data_modules,id'],
        ]);

        $module = DataModule::query()
            ->where('status', 'Approved')
            ->findOrFail($validated['module_id']);

        $alreadyAssigned = SectionModule::query()
            ->where('section_id', $section->id)
            ->where('module_id', $module->id)
            ->exists();

        abort_if($alreadyAssigned, 422, 'This module is already assigned to the class.');

        $teacher = $request->user();

        [$sectionModule, $announcement] = DB::transaction(function () use ($section, $module, $teacher) {
            $attached = SectionModule::create([
                'section_id' => $section->id,
                'school_id' => $section->school_id,
                'module_id' => $module->id,
                'assigned_by' => $teacher->id,
                'assigned_at' => now(),
            ]);

            $autoPost = Announcement::create([
                'section_id' => $section->id,
                'author_id' => $teacher->id,
                'type' => 'module_assigned',
                'module_id' => $module->id,
                'body_text' => "Assigned a new module: {$module->title}",
            ]);

            return [$attached, $autoPost];
        });

        $announcement->load(['author:id,name,email,role', 'module', 'comments.user:id,name,email,role']);

        return response()->json([
            'module' => array_merge($module->toModuleArray(), [
                'assigned_at' => $sectionModule->assigned_at,
                'assigned_by' => $sectionModule->assigned_by,
            ]),
            'announcement' => ClassSectionController::formatAnnouncement($announcement),
        ], 201);
    }

    public function destroy(Request $request, int $id, int $moduleId)
    {
        $section = ClassSection::findOrFail($id);

        abort_unless(
            (int) $section->created_by === (int) $request->user()->id && (int) $section->school_id === (int) $request->user()->school_id,
            403,
            'You do not have permission to remove modules from this class.'
        );

        $entry = SectionModule::query()
            ->where('section_id', $section->id)
            ->where('module_id', $moduleId)
            ->firstOrFail();

        DB::transaction(function () use ($section, $moduleId, $entry) {
            Announcement::query()
                ->where('section_id', $section->id)
                ->where('type', 'module_assigned')
                ->where('module_id', $moduleId)
                ->delete();

            $entry->delete();
        });

        return response()->noContent();
    }
}
