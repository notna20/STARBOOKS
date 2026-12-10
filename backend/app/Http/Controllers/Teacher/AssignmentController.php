<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\Assignment;
use App\Models\AssignmentQuestion;
use App\Models\AssignmentSubmission;
use App\Models\ClassSection;
use App\Models\GradeAssignment;
use App\Models\StudentAssignmentGrade;
use App\Models\StudentGradeSummary;
use App\Models\SubmissionAnswer;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use App\Support\NotificationWriter;

class AssignmentController extends Controller
{
    /** Return assignments scoped to one class, with the caller's role-specific status data. */
    public function classAssignments(Request $request, int $classId)
    {
        abort_if(! $request->user()->school_id, 403, 'Your account is not assigned to a school.');
        $section = ClassSection::findOrFail($classId);
        abort_unless((int) $section->school_id === (int) $request->user()->school_id, 403, 'This class belongs to another school.');
        $isTeacher = $request->user()->role === 'teacher';
        if ($isTeacher) {
            abort_unless((int) $section->created_by === (int) $request->user()->id && (int) $section->school_id === (int) $request->user()->school_id, 403, 'You can only view assignments for your own school classes.');
        } else {
            abort_unless((int) $section->school_id === (int) $request->user()->school_id && $section->students()->where('users.id', $request->user()->id)->where('users.school_id', $request->user()->school_id)->exists(), 403, 'You are not enrolled in this class.');
        }

        $query = Assignment::query()->where('class_id', $section->id)->with('questions')->orderBy('due_date')->orderBy('title');
        if ($isTeacher) {
            $query->withCount('submissions');
        } else {
            $query->where('status', 'published')->with(['submissions' => fn ($submissions) => $submissions->where('student_id', $request->user()->id)]);
        }

        $enrolledCount = $isTeacher ? $section->students()->where('users.school_id', $section->school_id)->count() : null;
        $assignments = $query->get()->map(function (Assignment $assignment) use ($isTeacher, $enrolledCount, $section) {
            $submission = $isTeacher ? null : $assignment->submissions->first();
            $hasEssay = $assignment->questions->contains(fn ($question) => $question->question_type === 'essay');
            $status = ! $submission ? 'not_submitted' : ($submission->raw_score === null && $hasEssay ? 'submitted_pending_review' : 'graded');

            return [
                'id' => $assignment->id,
                'class_id' => $assignment->class_id,
                'class_name' => $section->class_name,
                'title' => $assignment->title,
                'type' => $assignment->type,
                'description' => $assignment->description ?? $assignment->instructions,
                'due_date' => $assignment->due_date?->toIso8601String(),
                'max_score' => (float) $assignment->max_score,
                'status' => $assignment->status,
                'question_count' => $assignment->questions->count(),
                'submission_status' => $isTeacher ? null : $status,
                'submission' => $submission ? [
                    'id' => $submission->id,
                    'status' => $status,
                    'raw_score' => $submission->raw_score === null ? null : (float) $submission->raw_score,
                    'converted_score' => $submission->converted_score === null ? null : (float) $submission->converted_score,
                ] : null,
                'submissions_count' => $isTeacher ? (int) $assignment->submissions_count : null,
                'students_count' => $enrolledCount,
                'questions' => $assignment->questions->map(function ($question) use ($isTeacher) {
                    $item = [
                        'id' => $question->id,
                        'question_text' => $question->question_text ?? $question->prompt,
                        'question_type' => $question->question_type ?? 'multiple_choice',
                        'options' => $question->options_json ?? $question->choices ?? [],
                        'points' => (float) ($question->points ?? $question->max_score),
                    ];
                    if ($isTeacher) $item['correct_option'] = $question->correct_option;
                    return $item;
                })->values(),
            ];
        })->values();

        return response()->json(['assignments' => $assignments]);
    }

    /** Return published work for the authenticated student's enrolled classes. */
    public function studentIndex(Request $request)
    {
        abort_if(! $request->user()->school_id, 403, 'Your account is not assigned to a school.');
        $assignments = Assignment::query()
            ->where('status', 'published')
            ->where('school_id', $request->user()->school_id)
            ->whereHas('classSection.students', fn ($query) => $query->where('users.id', $request->user()->id))
            ->with(['classSection:id,class_name', 'questions', 'submissions' => fn ($query) => $query->where('student_id', $request->user()->id)->with('answers')])
            ->orderBy('due_date')->get()
            ->map(function (Assignment $item) {
                $submission = $item->submissions->first();
                return [
                    'id' => $item->id, 'class_id' => $item->class_id, 'class_name' => $item->classSection?->class_name,
                    'title' => $item->title, 'type' => $item->type, 'description' => $item->description ?? $item->instructions,
                    'instructions' => $item->description ?? $item->instructions, 'due_date' => $item->due_date?->toIso8601String(),
                    'max_score' => (float) $item->max_score, 'submission' => $submission ? ['id' => $submission->id, 'status' => $submission->submission_status, 'raw_score' => $submission->raw_score] : null,
                    'questions' => $item->questions->map(fn ($question) => [
                        'id' => $question->id, 'question_text' => $question->question_text ?? $question->prompt,
                        'question_type' => $question->question_type, 'options' => $question->options_json ?? $question->choices ?? [],
                        'points' => (float) ($question->points ?? $question->max_score),
                        'answer' => $submission?->answers->firstWhere('assignment_question_id', $question->id)?->only(['selected_option', 'essay_answer']),
                    ])->values(),
                ];
            });

        return response()->json(['assignments' => $assignments->values()]);
    }

    /** List the current teacher's assignments and their question definitions. */
    public function index(Request $request)
    {
        abort_if(! $request->user()->school_id, 403, 'Your account is not assigned to a school.');
        $assignments = Assignment::where('teacher_id', $request->user()->id)->where('school_id', $request->user()->school_id)
            ->with(['classSection:id,class_name', 'module:id,title', 'questions'])->withCount('submissions')->orderByDesc('updated_at')->get();
        return response()->json(['assignments' => $assignments->map(fn (Assignment $item) => $this->format($item))->values()]);
    }

    /** Create a draft or publish a new assignment for a class owned by this teacher. */
    public function store(Request $request)
    {
        $validated = $this->validatePayload($request);
        $section = ClassSection::findOrFail($validated['class_id']);
        abort_unless((int) $section->created_by === (int) $request->user()->id && (int) $section->school_id === (int) $request->user()->school_id, 403, 'You can only create work for your own school classes.');
        $assignment = DB::transaction(function () use ($validated, $request, $section) {
            $assignment = Assignment::create($this->attributes($validated, $request, $section));
            $this->replaceQuestions($assignment, $validated['questions'] ?? []);
            if ($assignment->status === 'published') $this->publish($assignment, $section, $request);
            return $assignment;
        });
        return response()->json(['assignment' => $this->format($assignment->load(['classSection:id,class_name', 'questions']))], 201);
    }

    /** Update an unpublished assignment owned by the current teacher. */
    public function update(Request $request, int $id)
    {
        $assignment = Assignment::where('teacher_id', $request->user()->id)->where('school_id', $request->user()->school_id)->findOrFail($id);
        $wasPublished = $assignment->status === 'published';
        if ($wasPublished) {
            abort_if($assignment->submissions()->exists(), 409, 'This quiz cannot be edited after students have submitted it.');
        }
        $validated = $this->validatePayload($request);
        $section = ClassSection::findOrFail($validated['class_id']);
        abort_unless((int) $section->created_by === (int) $request->user()->id && (int) $section->school_id === (int) $request->user()->school_id, 403, 'You can only create work for your own school classes.');
        abort_if($wasPublished && (int) $assignment->class_id !== (int) $section->id, 409, 'A published quiz must stay in its original class.');
        DB::transaction(function () use ($assignment, $validated, $request, $section, $wasPublished) {
            $assignment->update($this->attributes($validated, $request, $section));
            $this->replaceQuestions($assignment, $validated['questions'] ?? []);
            if ($wasPublished) {
                GradeAssignment::where('assignment_id', $assignment->id)->update([
                    'title' => $assignment->title,
                    'kind' => $assignment->type,
                    'max_score' => $assignment->max_score,
                    'due_date' => $assignment->due_date?->toDateString(),
                ]);
            } elseif ($assignment->status === 'published') {
                $this->publish($assignment, $section, $request);
            }
        });
        return response()->json(['assignment' => $this->format($assignment->fresh()->load(['classSection:id,class_name', 'questions']))]);
    }

    /** Validate question structure and make the persisted maximum match its point total. */
    private function validatePayload(Request $request): array
    {
        $validated = $request->validate([
            'class_id' => ['required', 'integer', 'exists:class_sections,id'], 'title' => ['required', 'string', 'max:255'],
            'type' => ['required', 'in:assignment,quiz'], 'description' => ['nullable', 'string', 'max:20000'],
            'instructions' => ['nullable', 'string', 'max:20000'], 'due_date' => ['nullable', 'date'],
            'max_score' => ['required', 'integer', 'min:1', 'max:100000'], 'status' => ['required', 'in:draft,published'],
            'questions' => ['nullable', 'array', 'max:100'], 'questions.*.question_text' => ['nullable', 'string', 'max:5000'],
            'questions.*.question_type' => ['required_with:questions', 'in:multiple_choice,essay'], 'questions.*.options' => ['nullable', 'array', 'max:20'],
            'questions.*.options.*' => ['nullable', 'string', 'max:1000'], 'questions.*.correct_option' => ['nullable', 'integer', 'min:0'],
            'questions.*.points' => ['required_with:questions', 'integer', 'min:1', 'max:100000'],
        ]);
        $questions = $validated['questions'] ?? [];
        if (($validated['status'] ?? null) === 'published' && count($questions) === 0) throw ValidationException::withMessages(['questions' => 'Add at least one question before assigning this work.']);
        foreach ($questions as $index => $question) {
            if (($validated['status'] ?? null) === 'published' && trim($question['question_text'] ?? '') === '') throw ValidationException::withMessages(["questions.$index.question_text" => 'Every question needs a prompt before assigning.']);
            if ($question['question_type'] === 'multiple_choice') {
                $options = $question['options'] ?? [];
                $correct = $question['correct_option'] ?? null;
                if (($validated['status'] ?? null) === 'published' && (count(array_filter($options, fn ($option) => trim($option) !== '')) < 2 || $correct === null || ! isset($options[$correct]) || trim($options[$correct]) === '')) {
                    throw ValidationException::withMessages(["questions.$index" => 'Multiple-choice questions require at least two options and a marked correct answer.']);
                }
            }
        }
        $sum = collect($questions)->sum(fn ($question) => (float) ($question['points'] ?? 0));
        if (count($questions) > 0 && abs($sum - (float) $validated['max_score']) > 0.01) throw ValidationException::withMessages(['max_score' => 'Total points must equal the sum of question points.']);
        return $validated;
    }

    private function attributes(array $data, Request $request, ClassSection $section): array
    {
        return ['class_id' => $section->id, 'teacher_id' => $request->user()->id, 'school_id' => $section->school_id, 'module_id' => null, 'title' => trim($data['title']), 'type' => $data['type'], 'description' => $data['description'] ?? $data['instructions'] ?? null, 'instructions' => $data['description'] ?? $data['instructions'] ?? null, 'due_date' => $data['due_date'] ?? null, 'max_score' => $data['max_score'], 'status' => $data['status']];
    }

    private function replaceQuestions(Assignment $assignment, array $questions): void
    {
        $assignment->questions()->delete();
        foreach ($questions as $order => $question) {
            $assignment->questions()->create([
                'position' => $order, 'question_order' => $order, 'prompt' => $question['question_text'] ?? '', 'question_text' => $question['question_text'] ?? '',
                'question_type' => $question['question_type'], 'choices' => $question['options'] ?? [], 'options_json' => $question['options'] ?? [],
                'answer_key' => isset($question['correct_option']) ? ($question['options'][$question['correct_option']] ?? null) : null,
                'correct_option' => $question['correct_option'] ?? null, 'max_score' => $question['points'], 'points' => $question['points'],
            ]);
        }
    }

    /** Publish to the class feed and initialize each enrolled student's gradebook row. */
    private function publish(Assignment $assignment, ClassSection $section, Request $request): void
    {
        $gradeAssignment = GradeAssignment::create(['section_id' => $section->id, 'assignment_id' => $assignment->id, 'school_id' => $section->school_id, 'title' => $assignment->title, 'kind' => $assignment->type, 'max_score' => $assignment->max_score, 'due_date' => $assignment->due_date?->toDateString()]);
        foreach ($section->students()->where('users.school_id', $section->school_id)->pluck('users.id') as $studentId) {
            StudentAssignmentGrade::create(['grade_assignment_id' => $gradeAssignment->id, 'student_id' => $studentId, 'school_id' => $section->school_id, 'raw_score' => null, 'converted_score' => 0, 'submission_status' => 'not_submitted']);
            $this->recalculateAverage($section->id, $studentId);
        }
        Announcement::create(['section_id' => $section->id, 'school_id' => $section->school_id, 'author_id' => $request->user()->id, 'type' => 'announcement', 'module_id' => null, 'body_text' => ($assignment->type === 'quiz' ? 'New quiz assigned: ' : 'New assignment assigned: ') . $assignment->title]);
        NotificationWriter::toClassStudents($section, 'assignment', $assignment->type === 'quiz' ? 'New quiz assigned' : 'New assignment assigned', $assignment->title, '/classes/' . $section->id . '/assignments');
    }

    /** Accept a student's answers and automatically score objective questions only. */
    public function submit(Request $request, int $id)
    {
        $assignment = Assignment::where('status', 'published')->where('school_id', $request->user()->school_id)->with('questions')->findOrFail($id);
        abort_unless($assignment->classSection()->where('school_id', $request->user()->school_id)->whereHas('students', fn ($query) => $query->where('users.id', $request->user()->id)->where('users.school_id', $request->user()->school_id))->exists(), 403, 'You are not enrolled in this class.');
        if (AssignmentSubmission::where('assignment_id', $id)->where('student_id', $request->user()->id)->exists()) abort(409, 'A submission has already been recorded.');
        $validated = $request->validate(['answers' => ['required', 'array'], 'answers.*.question_id' => ['required', 'integer'], 'answers.*.selected_option' => ['nullable', 'integer', 'min:0'], 'answers.*.essay_answer' => ['nullable', 'string', 'max:50000']]);
        $answerMap = collect($validated['answers'])->keyBy('question_id');
        if ($assignment->questions->contains(fn ($question) => ! $answerMap->has($question->id))) throw ValidationException::withMessages(['answers' => 'Answer every question before submitting.']);

        $submission = DB::transaction(function () use ($assignment, $request, $answerMap) {
            $submission = AssignmentSubmission::create(['assignment_id' => $assignment->id, 'student_id' => $request->user()->id, 'school_id' => $assignment->school_id, 'submission_status' => 'submitted', 'submitted_at' => now()]);
            $autoTotal = 0.0; $hasEssay = false;
            foreach ($assignment->questions as $question) {
                $answer = $answerMap->get($question->id); $isEssay = $question->question_type === 'essay'; $hasEssay = $hasEssay || $isEssay;
                $score = $isEssay ? null : ((int) ($answer['selected_option'] ?? -1) === (int) $question->correct_option ? (float) $question->points : 0.0);
                if ($score !== null) $autoTotal += $score;
                $submission->answers()->create(['assignment_question_id' => $question->id, 'selected_option' => $isEssay ? null : ($answer['selected_option'] ?? null), 'essay_answer' => $isEssay ? ($answer['essay_answer'] ?? '') : null, 'auto_score' => $score, 'manual_score' => null, 'raw_score' => $score, 'converted_score' => $score === null ? null : round($score / (float) $question->points * 100, 2)]);
            }
            $submission->auto_score = $autoTotal;
            $submission->manual_score = $hasEssay ? null : 0;
            if (! $hasEssay) { $submission->raw_score = $autoTotal; $submission->converted_score = round($autoTotal / (float) $assignment->max_score * 100, 2); }
            $submission->save();
            if ($hasEssay) {
                $gradeAssignment = GradeAssignment::where('assignment_id', $assignment->id)->first();
                if ($gradeAssignment) StudentAssignmentGrade::updateOrCreate(['grade_assignment_id' => $gradeAssignment->id, 'student_id' => $request->user()->id], ['school_id' => $assignment->school_id, 'raw_score' => null, 'converted_score' => 0, 'submission_status' => 'submitted']);
                $this->recalculateAverage($assignment->class_id, $request->user()->id);
            } else $this->syncGrade($assignment, $request->user()->id, $submission);
            return $submission;
        });
        NotificationWriter::toClassTeacher($assignment->classSection, 'submission', 'New submission', $request->user()->name . ' submitted ' . $assignment->title, '/classes/' . $assignment->class_id . '/assignments');
        return response()->json(['submission' => ['id' => $submission->id, 'status' => $submission->submission_status, 'raw_score' => $submission->raw_score]], 201);
    }

    /** Return student work and answer details to the assignment's owning teacher. */
    public function submissions(Request $request, int $id)
    {
        $assignment = Assignment::where('teacher_id', $request->user()->id)->where('school_id', $request->user()->school_id)->with(['questions', 'submissions' => fn ($query) => $query->where('school_id', $request->user()->school_id)->whereHas('student', fn ($student) => $student->where('school_id', $request->user()->school_id))->with(['student', 'answers.question'])])->findOrFail($id);
        return response()->json(['submissions' => $assignment->submissions->map(fn ($submission) => [
            'id' => $submission->id, 'student' => ['name' => $submission->student->name, 'email' => $submission->student->email], 'raw_score' => $submission->raw_score,
            'answers' => $submission->answers->map(fn ($answer) => ['question_id' => $answer->assignment_question_id, 'question_text' => $answer->question->question_text, 'question_type' => $answer->question->question_type, 'essay_answer' => $answer->essay_answer, 'selected_text' => $answer->question->options_json[$answer->selected_option] ?? null, 'auto_score' => $answer->auto_score, 'manual_score' => $answer->manual_score, 'points' => (float) $answer->question->points])->values(),
        ])->values()]);
    }

    /** Save teacher-entered essay scores and sync the combined result into Grades. */
    public function gradeSubmission(Request $request, int $id, int $submissionId)
    {
        $assignment = Assignment::where('teacher_id', $request->user()->id)->where('school_id', $request->user()->school_id)->with('classSection')->findOrFail($id);
        $submission = AssignmentSubmission::where('school_id', $request->user()->school_id)->where('assignment_id', $assignment->id)->whereHas('student', fn ($query) => $query->where('school_id', $request->user()->school_id))->with('answers.question')->findOrFail($submissionId);
        $validated = $request->validate(['scores' => ['required', 'array'], 'scores.*.question_id' => ['required', 'integer'], 'scores.*.manual_score' => ['nullable', 'numeric', 'min:0'], 'scores.*.auto_score' => ['nullable', 'numeric', 'min:0']]);
        DB::transaction(function () use ($validated, $submission, $assignment) {
            $manualTotal = 0.0; $allEssaysGraded = true; $autoTotal = 0.0;
            foreach ($submission->answers as $answer) {
                if ($answer->question->question_type === 'essay') {
                    $item = collect($validated['scores'])->firstWhere('question_id', $answer->assignment_question_id);
                    $score = isset($item['manual_score']) && $item['manual_score'] !== '' ? (float) $item['manual_score'] : null;
                    if ($score !== null && $score > (float) $answer->question->points) throw ValidationException::withMessages(['scores' => 'A manual score cannot exceed the question points.']);
                    $answer->manual_score = $score; $answer->raw_score = $score; $answer->converted_score = $score === null ? null : round($score / (float) $answer->question->points * 100, 2); $answer->save();
                    if ($score === null) $allEssaysGraded = false; else $manualTotal += $score;
                } else { $answer->raw_score = $answer->auto_score; $answer->save(); $autoTotal += (float) $answer->auto_score; }
            }
            $submission->auto_score = $autoTotal; $submission->manual_score = $manualTotal;
            if ($allEssaysGraded) { $submission->raw_score = $autoTotal + $manualTotal; $submission->converted_score = round((float) $submission->raw_score / (float) $assignment->max_score * 100, 2); $submission->save(); $this->syncGrade($assignment, $submission->student_id, $submission); }
            else $submission->save();
        });
        NotificationWriter::toStudent($submission->student, 'grade', 'Assignment graded', 'Your submission for ' . $assignment->title . ' has been graded.', '/classes/' . $assignment->class_id . '/assignments');
        return response()->json(['message' => 'Submission grade saved.', 'raw_score' => $submission->fresh()->raw_score, 'converted_score' => $submission->fresh()->converted_score]);
    }

    private function syncGrade(Assignment $assignment, int $studentId, AssignmentSubmission $submission): void
    {
        $gradeAssignment = GradeAssignment::where('assignment_id', $assignment->id)->first();
        if ($gradeAssignment) StudentAssignmentGrade::updateOrCreate(['grade_assignment_id' => $gradeAssignment->id, 'student_id' => $studentId], ['school_id' => $assignment->school_id, 'raw_score' => $submission->raw_score, 'converted_score' => $submission->converted_score, 'submission_status' => 'submitted']);
        $this->recalculateAverage($assignment->class_id, $studentId);
    }

    private function recalculateAverage(int $classId, int $studentId): void
    {
        $grades = StudentAssignmentGrade::where('student_id', $studentId)->whereHas('assignment', fn ($query) => $query->where('section_id', $classId))->with('assignment')->get();
        $average = $grades->isEmpty() ? null : round($grades->avg(fn ($grade) => $grade->raw_score === null ? 0 : (float) $grade->raw_score / (float) $grade->assignment->max_score * 100), 2);
        StudentGradeSummary::updateOrCreate(['section_id' => $classId, 'student_id' => $studentId], ['overall_average' => $average]);
    }

    private function format(Assignment $assignment): array
    {
        return ['id' => $assignment->id, 'class_id' => $assignment->class_id, 'class_name' => $assignment->classSection?->class_name, 'teacher_id' => $assignment->teacher_id, 'title' => $assignment->title, 'type' => $assignment->type, 'description' => $assignment->description ?? $assignment->instructions, 'instructions' => $assignment->description ?? $assignment->instructions, 'due_date' => $assignment->due_date?->toIso8601String(), 'max_score' => (float) $assignment->max_score, 'status' => $assignment->status, 'submissions_count' => $assignment->submissions_count ?? $assignment->submissions()->count(), 'questions' => $assignment->questions->map(fn ($q) => ['id' => $q->id, 'question_text' => $q->question_text ?? $q->prompt, 'question_type' => $q->question_type ?? 'multiple_choice', 'options_json' => $q->options_json ?? $q->choices ?? [], 'correct_option' => $q->correct_option, 'points' => (float) ($q->points ?? $q->max_score)])->values(), 'updated_at' => $assignment->updated_at?->toIso8601String()];
    }
}
