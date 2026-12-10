<?php

namespace App\Http\Controllers;

use App\Models\AppNotification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $items = AppNotification::where('school_id', $request->user()->school_id)->where('user_id', $request->user()->id)->latest()->limit(100)->get();
        return response()->json(['notifications' => $items, 'unread_count' => AppNotification::where('school_id', $request->user()->school_id)->where('user_id', $request->user()->id)->where('is_read', false)->count()]);
    }

    public function unreadCount(Request $request)
    {
        return response()->json(['unread_count' => AppNotification::where('school_id', $request->user()->school_id)->where('user_id', $request->user()->id)->where('is_read', false)->count()]);
    }

    public function markRead(Request $request, int $id)
    {
        $notification = AppNotification::where('school_id', $request->user()->school_id)->where('user_id', $request->user()->id)->findOrFail($id);
        $notification->update(['is_read' => true]);
        return response()->json(['notification' => $notification->fresh()]);
    }

    public function markAllRead(Request $request)
    {
        AppNotification::where('school_id', $request->user()->school_id)->where('user_id', $request->user()->id)->where('is_read', false)->update(['is_read' => true]);
        return response()->json(['message' => 'Notifications marked as read.']);
    }
}
