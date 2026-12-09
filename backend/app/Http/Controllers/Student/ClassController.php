<?php

namespace App\Http\Controllers\Student;

use App\Http\Controllers\Controller;
use App\Models\ClassSection;
use Illuminate\Http\Request;

class ClassController extends Controller
{
    /** List only the classes that the signed-in student is enrolled in. */
    public function index(Request $request)
    {
        $classes = ClassSection::query()
            ->whereHas('students', fn ($query) => $query->where('users.id', $request->user()->id))
            ->with('creator:id,name')
            ->withCount(['modules', 'announcements'])
            ->orderBy('class_name')
            ->get(['id', 'class_name', 'created_by'])
            ->map(fn (ClassSection $section) => [
                'id' => $section->id,
                'class_name' => $section->class_name,
                'teacher_id' => $section->created_by,
                'teacher_name' => $section->creator?->name,
                'modules_count' => $section->modules_count,
                'announcements_count' => $section->announcements_count,
            ])
            ->values();

        return response()->json(['classes' => $classes]);
    }

    /** Return shared modules only when the student is enrolled in the requested class. */
    public function modules(Request $request, int $classId)
    {
        $section = $this->findEnrolledSection($request, $classId);

        return response()->json(['modules' => $this->formatModules($section)]);
    }

    /** Return the enrolled student's class feed and assigned modules. */
    public function show(Request $request, int $classId)
    {
        $section = $this->findEnrolledSection($request, $classId);
        $announcements = $section->announcements()
            ->where(function ($query) {
                $query->whereNull('module_id')->orWhereHas('module', fn ($module) => $module->where('status', 'Approved'));
            })
            ->with([
                'author:id,name,email,role',
                'module',
                'comments' => fn ($query) => $query->orderBy('created_at')->orderBy('id'),
                'comments.user:id,name,email,role',
            ])
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn ($announcement) => \App\Http\Controllers\Teacher\ClassSectionController::formatAnnouncement($announcement))
            ->values();

        return response()->json([
            'class' => [
                'id' => $section->id,
                'class_name' => $section->class_name,
                'teacher_id' => $section->created_by,
                'teacher_name' => $section->creator?->name,
            ],
            'announcements' => $announcements,
            'modules' => $this->formatModules($section),
        ]);
    }

    private function findEnrolledSection(Request $request, int $classId): ClassSection
    {
        return ClassSection::query()
            ->whereKey($classId)
            ->whereHas('students', fn ($query) => $query->where('users.id', $request->user()->id))
            ->with('creator:id,name')
            ->firstOrFail();
    }

    private function formatModules(ClassSection $section)
    {
        return $section->modules()
            ->where('data_modules.status', 'Approved')
            ->orderBy('title')
            ->get()
            ->map(fn ($module) => array_merge($module->toModuleArray(), [
                'assigned_at' => $module->pivot?->assigned_at,
                'assigned_by' => $module->pivot?->assigned_by,
            ]))
            ->values();
    }
}
