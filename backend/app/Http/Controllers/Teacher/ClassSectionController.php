<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\ClassSection;
use App\Models\GradeAssignment;
use App\Models\SectionRoster;
use App\Models\StudentAssignmentGrade;
use App\Models\StudentGradeSummary;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ClassSectionController extends Controller
{
    public function index(Request $request)
    {
        abort_if(! $request->user()->school_id, 403, 'Your account is not assigned to a school.');
        $classes = ClassSection::query()
            ->where('created_by', $request->user()->id)
            ->where('school_id', $request->user()->school_id)
            ->withCount(['students', 'modules', 'announcements'])
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (ClassSection $section) => $this->classSummary($section))
            ->values();

        return response()->json([
            'classes' => $classes,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'class_name' => ['required', 'string', 'max:255'],
            'theme_id' => ['nullable', Rule::in(['dost-cyan-navy', 'sunset-amber', 'emerald-forest', 'royal-indigo', 'crimson-ruby', 'deep-violet', 'ocean-teal', 'warm-coral-rose', 'golden-ochre', 'midnight-slate'])],
            'student_ids' => ['nullable', 'array'],
            'student_ids.*' => ['integer'],
        ]);

        $teacher = $request->user();
        abort_if(! $teacher->school_id, 403, 'Your account is not assigned to a school.');

        $section = DB::transaction(function () use ($validated, $teacher) {
            $created = ClassSection::create([
                'class_name' => trim($validated['class_name']),
                'theme_id' => $validated['theme_id'] ?? 'dost-cyan-navy',
                'created_by' => $teacher->id,
                'school_id' => $teacher->school_id,
            ]);

            $studentIds = $validated['student_ids'] ?? [];
            if (! empty($studentIds)) {
                $validStudentIds = User::query()
                    ->where('role', 'student')
                    ->where('school_id', $teacher->school_id)
                    ->whereIn('id', $studentIds)
                    ->pluck('id');

                foreach ($validStudentIds as $studentId) {
                    SectionRoster::firstOrCreate(
                        [
                            'section_id' => $created->id,
                            'user_id' => $studentId,
                        ],
                        [
                            'enrolled_at' => now(),
                        ]
                    );
                }
            }

            return $created;
        });

        $section->loadCount(['students', 'modules', 'announcements']);

        return response()->json([
            'class' => $this->classSummary($section),
        ], 201);
    }

    public function show(Request $request, int $id)
    {
        $section = $this->findOwnedSection($request, $id);
        $section->loadCount(['students', 'modules', 'announcements']);

        $students = $section->students()->where('users.school_id', $section->school_id)
            ->orderBy('users.email')
            ->get()
            ->map(fn (User $student) => [
                'id' => $student->id,
                'user_id' => $student->id,
                'name' => $student->name,
                'email' => $student->email,
                'username' => $student->email,
                'enrolled_at' => $student->pivot?->enrolled_at,
            ])
            ->values();

        $announcements = Announcement::query()
            ->where('section_id', $section->id)
            ->where('school_id', $section->school_id)
            ->where(function ($query) {
                $query->whereNull('module_id')->orWhereHas('module', fn ($module) => $module->where('status', 'Approved'));
            })
            ->with([
                'author:id,name,email,role',
                'module',
                'comments' => fn ($q) => $q->orderBy('created_at')->orderBy('id'),
                'comments.user:id,name,email,role',
            ])
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Announcement $announcement) => self::formatAnnouncement($announcement))
            ->values();

        $modules = $section->modules()
            ->where('data_modules.status', 'Approved')
            ->orderByDesc('section_module.assigned_at')
            ->orderByDesc('section_module.id')
            ->get()
            ->map(function ($module) {
                return array_merge($module->toModuleArray(), [
                    'assigned_at' => $module->pivot?->assigned_at,
                    'assigned_by' => $module->pivot?->assigned_by,
                ]);
            })
            ->values();

        return response()->json([
            'class' => $this->classSummary($section),
            'students' => $students,
            'announcements' => $announcements,
            'modules' => $modules,
        ]);
    }

    public function update(Request $request, int $id)
    {
        $section = $this->findOwnedSection($request, $id);
        $validated = $request->validate([
            'class_name' => ['required', 'string', 'max:255'],
            'theme_id' => ['nullable', Rule::in(['dost-cyan-navy', 'sunset-amber', 'emerald-forest', 'royal-indigo', 'crimson-ruby', 'deep-violet', 'ocean-teal', 'warm-coral-rose', 'golden-ochre', 'midnight-slate'])],
        ]);

        $section->update([
            'class_name' => trim($validated['class_name']),
            'theme_id' => $validated['theme_id'] ?? $section->theme_id ?? 'dost-cyan-navy',
        ]);
        $section->loadCount(['students', 'modules', 'announcements']);

        return response()->json([
            'class' => $this->classSummary($section),
        ]);
    }

    public function destroy(Request $request, int $id)
    {
        $section = $this->findOwnedSection($request, $id);
        $section->delete();

        return response()->noContent();
    }

    public function attachStudents(Request $request, int $id)
    {
        $section = $this->findOwnedSection($request, $id);

        $validated = $request->validate([
            'student_ids' => ['nullable', 'array'],
            'student_ids.*' => ['integer'],
            'student_id' => ['nullable', 'integer'],
        ]);

        $requestedIds = $validated['student_ids'] ?? [];
        if (! empty($validated['student_id'])) {
            $requestedIds[] = $validated['student_id'];
        }
        $requestedIds = array_values(array_unique(array_filter($requestedIds)));

        abort_if(empty($requestedIds), 422, 'Select at least one student to add.');

        $validStudentIds = User::query()
            ->where('role', 'student')
            ->where('school_id', $request->user()->school_id)
            ->whereIn('id', $requestedIds)
            ->pluck('id');

        foreach ($validStudentIds as $studentId) {
            SectionRoster::firstOrCreate(
                [
                    'section_id' => $section->id,
                    'user_id' => $studentId,
                ],
                [
                    'enrolled_at' => now(),
                ]
            );

            foreach (GradeAssignment::where('section_id', $section->id)->get() as $assignment) {
                StudentAssignmentGrade::firstOrCreate(
                    ['grade_assignment_id' => $assignment->id, 'student_id' => $studentId],
                    ['school_id' => $section->school_id, 'raw_score' => null, 'converted_score' => 0, 'submission_status' => 'not_submitted']
                );
            }

            $gradeCount = GradeAssignment::where('section_id', $section->id)->count();
            $average = $gradeCount === 0 ? null : round(
                (float) StudentAssignmentGrade::query()
                    ->where('student_id', $studentId)
                    ->whereHas('assignment', fn ($query) => $query->where('section_id', $section->id))
                    ->with('assignment')
                    ->get()
                    ->avg(fn (StudentAssignmentGrade $grade) => $grade->raw_score === null
                        ? 0
                        : ((float) $grade->raw_score / (float) $grade->assignment->max_score) * 100),
                2
            );
            StudentGradeSummary::updateOrCreate(
                ['section_id' => $section->id, 'student_id' => $studentId],
                ['overall_average' => $average]
            );
        }

        $students = $section->students()->where('users.school_id', $section->school_id)
            ->orderBy('users.email')
            ->get()
            ->map(fn (User $student) => [
                'id' => $student->id,
                'user_id' => $student->id,
                'name' => $student->name,
                'email' => $student->email,
                'username' => $student->email,
                'enrolled_at' => $student->pivot?->enrolled_at,
            ])
            ->values();

        return response()->json([
            'students' => $students,
        ]);
    }

    public function detachStudent(Request $request, int $id, int $studentId)
    {
        $section = $this->findOwnedSection($request, $id);

        $rosterEntry = SectionRoster::query()
            ->where('section_id', $section->id)
            ->where('user_id', $studentId)
            ->whereHas('student', fn ($query) => $query->where('school_id', $section->school_id))
            ->firstOrFail();

        $rosterEntry->delete();

        return response()->noContent();
    }

    public function availableStudents(Request $request)
    {
        abort_if(! $request->user()->school_id, 403, 'Your account is not assigned to a school.');
        $students = User::query()
            ->where('role', 'student')
            ->where('school_id', $request->user()->school_id)
            ->orderBy('email')
            ->get()
            ->map(fn (User $student) => [
                'id' => $student->id,
                'user_id' => $student->id,
                'name' => $student->name,
                'email' => $student->email,
                'username' => $student->email,
            ])
            ->values();

        return response()->json([
            'students' => $students,
        ]);
    }

    public static function formatAnnouncement(Announcement $announcement): array
    {
        return [
            'id' => $announcement->id,
            'announcement_id' => $announcement->id,
            'section_id' => $announcement->section_id,
            'type' => $announcement->type,
            'body_text' => $announcement->body_text,
            'module_id' => $announcement->module_id,
            'module' => $announcement->module ? $announcement->module->toModuleArray() : null,
            'author' => $announcement->author ? [
                'id' => $announcement->author->id,
                'name' => $announcement->author->name,
                'email' => $announcement->author->email,
                'role' => $announcement->author->role,
            ] : null,
            'created_at' => $announcement->created_at?->diffForHumans(),
            'created_at_iso' => $announcement->created_at?->toIso8601String(),
            'comments' => $announcement->comments->map(fn ($comment) => [
                'id' => $comment->id,
                'comment_id' => $comment->id,
                'announcement_id' => $comment->announcement_id,
                'comment_text' => $comment->comment_text,
                'user' => $comment->user ? [
                    'id' => $comment->user->id,
                    'name' => $comment->user->name,
                    'email' => $comment->user->email,
                    'role' => $comment->user->role,
                ] : null,
                'created_at' => $comment->created_at?->diffForHumans(),
                'created_at_iso' => $comment->created_at?->toIso8601String(),
            ])->values(),
        ];
    }

    private function findOwnedSection(Request $request, int $id): ClassSection
    {
        $section = ClassSection::findOrFail($id);

        abort_unless(
            (int) $section->created_by === (int) $request->user()->id && (int) $section->school_id === (int) $request->user()->school_id,
            403,
            'You do not have permission to manage this class.'
        );

        return $section;
    }

    private function classSummary(ClassSection $section): array
    {
        return [
            'id' => $section->id,
            'section_id' => $section->id,
            'class_name' => $section->class_name,
            'theme_id' => $section->theme_id ?: 'dost-cyan-navy',
            'created_by' => $section->created_by,
            'school_id' => $section->school_id,
            'students_count' => (int) ($section->students_count ?? 0),
            'modules_count' => (int) ($section->modules_count ?? 0),
            'announcements_count' => (int) ($section->announcements_count ?? 0),
            'created_at' => $section->created_at?->toDateString(),
        ];
    }
}
