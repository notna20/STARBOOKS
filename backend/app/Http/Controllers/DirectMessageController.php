<?php

namespace App\Http\Controllers;

use App\Models\ClassSection;
use App\Models\DirectMessage;
use App\Models\User;
use Illuminate\Http\Request;

class DirectMessageController extends Controller
{
    public function contacts(Request $request)
    {
        $user = $request->user();
        $ids = $this->eligibleContactIds($user);
        $contacts = User::whereIn('id', $ids)->where('school_id', $user->school_id)->orderBy('name')->get(['id', 'name', 'email', 'role']);
        return response()->json(['contacts' => $contacts]);
    }

    public function conversations(Request $request)
    {
        $user = $request->user();
        $eligible = $this->eligibleContactIds($user);
        $messages = DirectMessage::query()->where('school_id', $user->school_id)->where(function ($query) use ($user, $eligible) {
            $query->where(fn ($q) => $q->where('sender_id', $user->id)->whereIn('receiver_id', $eligible))
                ->orWhere(fn ($q) => $q->where('receiver_id', $user->id)->whereIn('sender_id', $eligible));
        })->with(['sender:id,name,email,role', 'receiver:id,name,email,role'])->latest()->get();

        $conversations = $messages->groupBy(fn (DirectMessage $message) => $message->sender_id == $user->id ? $message->receiver_id : $message->sender_id)
            ->map(function ($thread, $contactId) use ($user) {
                $latest = $thread->first();
                $contact = $latest->sender_id == $user->id ? $latest->receiver : $latest->sender;
                return ['contact' => $contact, 'last_message' => $latest, 'unread_count' => $thread->where('receiver_id', $user->id)->where('is_read', false)->count()];
            })->values();

        return response()->json(['conversations' => $conversations]);
    }

    public function unreadCount(Request $request)
    {
        return response()->json(['unread_count' => DirectMessage::where('school_id', $request->user()->school_id)->where('receiver_id', $request->user()->id)->where('is_read', false)->count()]);
    }

    public function thread(Request $request, int $contactId)
    {
        abort_unless(in_array($contactId, $this->eligibleContactIds($request->user())), 403, 'You can only message a teacher or student connected through your classes.');
        DirectMessage::where('school_id', $request->user()->school_id)->where('sender_id', $contactId)->where('receiver_id', $request->user()->id)->where('is_read', false)->update(['is_read' => true]);
        $messages = DirectMessage::query()->where('school_id', $request->user()->school_id)->where(fn ($query) => $query
            ->where(fn ($q) => $q->where('sender_id', $request->user()->id)->where('receiver_id', $contactId))
            ->orWhere(fn ($q) => $q->where('sender_id', $contactId)->where('receiver_id', $request->user()->id)))
            ->orderBy('created_at')->orderBy('id')->get();
        return response()->json(['messages' => $messages]);
    }

    public function send(Request $request, int $contactId)
    {
        abort_unless(in_array($contactId, $this->eligibleContactIds($request->user())), 403, 'You can only message a teacher or student connected through your classes.');
        $validated = $request->validate(['body' => ['required', 'string', 'max:5000']]);
        $body = trim($validated['body']);
        abort_if($body === '', 422, 'Message cannot be empty.');
        $message = DirectMessage::create(['sender_id' => $request->user()->id, 'receiver_id' => $contactId, 'school_id' => $request->user()->school_id, 'body' => $body]);
        return response()->json(['message' => $message], 201);
    }

    private function eligibleContactIds(User $user): array
    {
        if (! $user->school_id) return [];
        if ($user->role === 'teacher') {
            return ClassSection::where('created_by', $user->id)->where('school_id', $user->school_id)->with(['students' => fn ($q) => $q->where('users.school_id', $user->school_id)])->get()->flatMap(fn ($class) => $class->students->pluck('id'))->unique()->values()->all();
        }
        if ($user->role === 'student') {
            return $user->enrolledClasses()->where('class_sections.school_id', $user->school_id)->with('creator:id')->get()->pluck('created_by')->filter()->unique()->values()->all();
        }
        return [];
    }
}
