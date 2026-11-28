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
            ->withCount(['modules', 'announcements'])
            ->orderBy('class_name')
            ->get(['id', 'class_name', 'created_by'])
            ->map(fn (ClassSection $section) => [
                'id' => $section->id,
                'class_name' => $section->class_name,
                'teacher_id' => $section->created_by,
                'modules_count' => $section->modules_count,
                'announcements_count' => $section->announcements_count,
            ])
            ->values();

        return response()->json(['classes' => $classes]);
    }

    /** Return shared modules only when the student is enrolled in the requested class. */
    public function modules(Request $request, int $classId)
    {
        $section = ClassSection::query()
            ->whereKey($classId)
            ->whereHas('students', fn ($query) => $query->where('users.id', $request->user()->id))
            ->firstOrFail();

        return response()->json(['modules' => $section->modules()->orderBy('title')->get()]);
    }
}
