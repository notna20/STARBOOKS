<?php

namespace App\Support;

use App\Models\AppNotification;
use App\Models\ClassSection;
use App\Models\User;

class NotificationWriter
{
    public static function send(int $userId, string $type, string $title, string $message, ?string $target = null): void
    {
        AppNotification::create(['user_id' => $userId, 'type' => $type, 'title' => $title, 'message' => $message, 'target_route' => $target]);
    }

    public static function toClassStudents(ClassSection $section, string $type, string $title, string $message, string $target, ?int $exceptUserId = null): void
    {
        foreach ($section->students()->pluck('users.id') as $studentId) {
            if ((int) $studentId !== $exceptUserId) self::send((int) $studentId, $type, $title, $message, $target);
        }
    }

    public static function toClassTeacher(ClassSection $section, string $type, string $title, string $message, string $target): void
    {
        if ($section->created_by) self::send((int) $section->created_by, $type, $title, $message, $target);
    }

    public static function toStudent(User $student, string $type, string $title, string $message, string $target): void
    {
        self::send((int) $student->id, $type, $title, $message, $target);
    }
}
