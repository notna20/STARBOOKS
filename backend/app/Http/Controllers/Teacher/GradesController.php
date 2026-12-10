<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\ClassSection;
use App\Models\GradeAssignment;
use App\Models\StudentAssignmentGrade;
use App\Models\StudentGradeSummary;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use App\Support\NotificationWriter;

class GradesController extends Controller
{
    public function index(Request $request, int $sectionId)
    {
        $section = $this->ownedSection($request, $sectionId);
        $students = $section->students()->where('users.school_id', $section->school_id)->orderBy('users.name')->orderBy('users.email')->get();
        $assignments = GradeAssignment::query()->where('section_id', $section->id)->where('school_id', $section->school_id)->orderBy('due_date')->orderBy('title')->get();
        $studentIds = $students->pluck('id');
        $grades = StudentAssignmentGrade::query()
            ->whereIn('student_id', $studentIds)
            ->whereIn('grade_assignment_id', $assignments->pluck('id'))
            ->where('school_id', $section->school_id)
            ->get()
            ->keyBy(fn ($grade) => $grade->student_id . ':' . $grade->grade_assignment_id);
        $summaries = StudentGradeSummary::query()->where('section_id', $section->id)->where('school_id', $section->school_id)->whereIn('student_id', $studentIds)->get()->keyBy('student_id');

        return response()->json([
            'assignments' => $assignments->map(fn (GradeAssignment $assignment) => $this->formatAssignment($assignment))->values(),
            'students' => $students->map(function (User $student) use ($assignments, $grades, $summaries) {
                $studentGrades = $assignments->map(function (GradeAssignment $assignment) use ($grades, $student) {
                    $grade = $grades->get($student->id . ':' . $assignment->id);
                    return $this->formatGrade($grade, $assignment);
                })->values();

                return [
                    'id' => $student->id,
                    'name' => $student->name,
                    'username' => $student->email,
                    'email' => $student->email,
                    'submitted_count' => $studentGrades->where('submission_status', 'submitted')->count(),
                    'total_count' => $assignments->count(),
                    'overall_average' => $summaries->get($student->id)?->overall_average,
                    'grades' => $studentGrades,
                ];
            })->values(),
        ]);
    }

    public function storeAssignment(Request $request, int $sectionId)
    {
        $section = $this->ownedSection($request, $sectionId);
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'kind' => ['required', 'in:assignment,quiz,activity'],
            'max_score' => ['required', 'numeric', 'gt:0', 'max:100000'],
            'due_date' => ['nullable', 'date'],
        ]);

        DB::transaction(function () use ($validated, $section) {
            $assignment = GradeAssignment::create([
                'section_id' => $section->id,
                'school_id' => $section->school_id,
                'title' => trim($validated['title']),
                'kind' => $validated['kind'],
                'max_score' => $validated['max_score'],
                'due_date' => $validated['due_date'] ?? null,
            ]);

            foreach ($section->students()->where('users.school_id', $section->school_id)->pluck('users.id') as $studentId) {
                StudentAssignmentGrade::create([
                    'grade_assignment_id' => $assignment->id,
                    'student_id' => $studentId,
                    'school_id' => $section->school_id,
                    'raw_score' => null,
                    'converted_score' => 0,
                    'submission_status' => 'not_submitted',
                ]);
                $this->recalculateAverage($section->id, $studentId);
            }
        });

        return response()->json(['message' => 'Gradebook assignment created.'], 201);
    }

    public function saveStudentGrades(Request $request, int $sectionId, int $studentId)
    {
        $section = $this->ownedSection($request, $sectionId);
        abort_unless((int) User::whereKey($studentId)->value('school_id') === (int) $section->school_id && $section->students()->where('users.id', $studentId)->where('users.school_id', $section->school_id)->exists(), 404);

        $validated = $request->validate([
            'grades' => ['required', 'array'],
            'grades.*.assignment_id' => ['required', 'integer', 'distinct'],
            'grades.*.raw_score' => ['nullable', 'numeric', 'min:0'],
            'grades.*.submission_status' => ['required', 'in:submitted,not_submitted'],
        ]);

        $assignments = GradeAssignment::query()->where('section_id', $section->id)->where('school_id', $section->school_id)->get()->keyBy('id');
        $submittedIds = collect($validated['grades'])->pluck('assignment_id')->map(fn ($id) => (int) $id)->sort()->values();
        if ($submittedIds->all() !== $assignments->keys()->map(fn ($id) => (int) $id)->sort()->values()->all()) {
            throw ValidationException::withMessages(['grades' => 'Provide a grade and submission status for every class assignment.']);
        }

        DB::transaction(function () use ($validated, $assignments, $section, $studentId) {
            foreach ($validated['grades'] as $item) {
                $assignment = $assignments->get((int) $item['assignment_id']);
                if (! $assignment) {
                    throw ValidationException::withMessages(['grades' => 'An assignment does not belong to this class.']);
                }

                $rawScore = $item['raw_score'] ?? null;
                if ($rawScore !== null && (float) $rawScore > (float) $assignment->max_score) {
                    throw ValidationException::withMessages(['grades' => "The score for {$assignment->title} cannot exceed {$assignment->max_score}."]);
                }

                StudentAssignmentGrade::updateOrCreate(
                    ['grade_assignment_id' => $assignment->id, 'student_id' => $studentId],
                    [
                        'raw_score' => $rawScore,
                        'converted_score' => $rawScore === null ? 0 : round(((float) $rawScore / (float) $assignment->max_score) * 100, 2),
                        'submission_status' => $item['submission_status'],
                        'school_id' => $section->school_id,
                    ]
                );
            }

            $this->recalculateAverage($section->id, $studentId);
        });

        NotificationWriter::toStudent(User::findOrFail($studentId), 'grade', 'Grades updated', 'Your teacher updated your grades for ' . $section->class_name . '.', '/classes/' . $section->id . '/assignments');

        return response()->json(['message' => 'Grades saved.']);
    }

    private function ownedSection(Request $request, int $sectionId): ClassSection
    {
        abort_if(! $request->user()->school_id, 403, 'Your account is not assigned to a school.');
        $section = ClassSection::findOrFail($sectionId);
        abort_unless((int) $section->created_by === (int) $request->user()->id && (int) $section->school_id === (int) $request->user()->school_id, 403, 'You do not have permission to manage this class gradebook.');
        return $section;
    }

    private function recalculateAverage(int $sectionId, int $studentId): void
    {
        $schoolId = ClassSection::whereKey($sectionId)->value('school_id');
        $assignmentCount = GradeAssignment::where('section_id', $sectionId)->where('school_id', $schoolId)->count();
        $average = $assignmentCount === 0 ? null : round(
            (float) StudentAssignmentGrade::query()
                ->where('student_id', $studentId)
                ->where('school_id', $schoolId)
                ->whereHas('assignment', fn ($query) => $query->where('section_id', $sectionId))
                ->with('assignment')
                ->get()
                ->avg(fn (StudentAssignmentGrade $grade) => $grade->raw_score === null
                    ? 0
                    : ((float) $grade->raw_score / (float) $grade->assignment->max_score) * 100),
            2
        );

        StudentGradeSummary::updateOrCreate(
            ['section_id' => $sectionId, 'student_id' => $studentId],
            ['overall_average' => $average, 'school_id' => $schoolId]
        );
    }

    private function formatAssignment(GradeAssignment $assignment): array
    {
        return [
            'id' => $assignment->id,
            'title' => $assignment->title,
            'kind' => $assignment->kind,
            'max_score' => (float) $assignment->max_score,
            'due_date' => $assignment->due_date?->format('Y-m-d'),
        ];
    }

    private function formatGrade(?StudentAssignmentGrade $grade, GradeAssignment $assignment): array
    {
        return [
            'assignment_id' => $assignment->id,
            'raw_score' => $grade?->raw_score === null ? null : (float) $grade->raw_score,
            'converted_score' => (float) ($grade?->converted_score ?? 0),
            'submission_status' => $grade?->submission_status ?? 'not_submitted',
        ];
    }
}
