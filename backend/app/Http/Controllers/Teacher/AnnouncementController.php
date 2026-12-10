<?php

namespace App\Http\Controllers\Teacher;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\ClassSection;
use App\Models\CommentThread;
use Illuminate\Http\Request;
use App\Support\NotificationWriter;

class AnnouncementController extends Controller
{
    public function store(Request $request, int $id)
    {
        $section = ClassSection::findOrFail($id);

        abort_unless(
            (int) $section->created_by === (int) $request->user()->id && (int) $section->school_id === (int) $request->user()->school_id,
            403,
            'You do not have permission to post announcements in this class.'
        );

        $validated = $request->validate([
            'body_text' => ['required', 'string'],
        ]);

        $announcement = Announcement::create([
            'section_id' => $section->id,
            'school_id' => $section->school_id,
            'author_id' => $request->user()->id,
            'type' => 'announcement',
            'module_id' => null,
            'body_text' => trim($validated['body_text']),
        ]);

        $announcement->load(['author:id,name,email,role', 'module', 'comments.user:id,name,email,role']);
        NotificationWriter::toClassStudents($section, 'announcement', 'Class announcement', $request->user()->name . ' posted an update in ' . $section->class_name, '/classes/' . $section->id);

        return response()->json([
            'announcement' => ClassSectionController::formatAnnouncement($announcement),
        ], 201);
    }

    public function storeComment(Request $request, int $id)
    {
        $announcement = Announcement::with('section')->findOrFail($id);
        $user = $request->user();
        $section = $announcement->section;

        abort_unless((int) $section->school_id === (int) $user->school_id, 403, 'This class belongs to another school.');
        $isOwnerTeacher = $user->role === 'teacher' && (int) $section->created_by === (int) $user->id;
        $isEnrolledStudent = $user->role === 'student'
            && $section->roster()->where('user_id', $user->id)->whereHas('student', fn ($query) => $query->where('school_id', $section->school_id))->exists();

        abort_unless(
            $isOwnerTeacher || $isEnrolledStudent,
            403,
            'You do not have permission to comment on this announcement.'
        );

        $validated = $request->validate([
            'comment_text' => ['required', 'string'],
        ]);

        $comment = CommentThread::create([
            'announcement_id' => $announcement->id,
            'school_id' => $section->school_id,
            'user_id' => $user->id,
            'comment_text' => trim($validated['comment_text']),
        ]);

        if ($user->role === 'teacher') {
            NotificationWriter::toClassStudents($section, 'comment', 'New class reply', $user->name . ' replied to a class post.', '/classes/' . $section->id, (int) $user->id);
        } else {
            NotificationWriter::toClassTeacher($section, 'comment', 'New student comment', $user->name . ' commented on a class post.', '/classes/' . $section->id);
        }

        $comments = $announcement->comments()
            ->with('user:id,name,email,role')
            ->orderBy('created_at')
            ->orderBy('id')
            ->get()
            ->map(fn (CommentThread $item) => [
                'id' => $item->id,
                'comment_id' => $item->id,
                'announcement_id' => $item->announcement_id,
                'comment_text' => $item->comment_text,
                'user' => $item->user ? [
                    'id' => $item->user->id,
                    'name' => $item->user->name,
                    'email' => $item->user->email,
                    'role' => $item->user->role,
                ] : null,
                'created_at' => $item->created_at?->diffForHumans(),
                'created_at_iso' => $item->created_at?->toIso8601String(),
            ])
            ->values();

        return response()->json([
            'comment' => [
                'id' => $comment->id,
                'comment_id' => $comment->id,
                'announcement_id' => $comment->announcement_id,
                'comment_text' => $comment->comment_text,
            ],
            'comments' => $comments,
        ], 201);
    }
}
