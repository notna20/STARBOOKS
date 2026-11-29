<?php

namespace Tests\Feature;

use App\Models\ClassSection;
use App\Models\SectionRoster;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CollaborationApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_class_updates_notify_enrolled_students_and_can_be_marked_read(): void
    {
        $teacher = User::factory()->create(['role' => 'teacher']);
        $student = User::factory()->create(['role' => 'student']);
        $class = ClassSection::create(['class_name' => 'Science 10', 'created_by' => $teacher->id]);
        SectionRoster::create(['section_id' => $class->id, 'user_id' => $student->id, 'enrolled_at' => now()]);

        $this->actingAs($teacher)->postJson("/api/teacher/classes/{$class->id}/announcements", ['body_text' => 'Review chapter 2.'])->assertCreated();

        $notification = $this->actingAs($student)->getJson('/api/notifications')
            ->assertOk()->assertJsonPath('unread_count', 1)->assertJsonPath('notifications.0.type', 'announcement')
            ->json('notifications.0');

        $this->putJson("/api/notifications/{$notification['id']}/read")->assertOk();
        $this->getJson('/api/notifications/unread-count')->assertOk()->assertJsonPath('unread_count', 0);
    }

    public function test_direct_messages_are_limited_to_class_contacts_and_read_on_open(): void
    {
        $teacher = User::factory()->create(['role' => 'teacher']);
        $student = User::factory()->create(['role' => 'student']);
        $unrelated = User::factory()->create(['role' => 'student']);
        $class = ClassSection::create(['class_name' => 'Science 10', 'created_by' => $teacher->id]);
        SectionRoster::create(['section_id' => $class->id, 'user_id' => $student->id, 'enrolled_at' => now()]);

        $this->actingAs($teacher)->postJson("/api/messages/{$student->id}", ['body' => 'Hello!'])
            ->assertCreated()->assertJsonPath('message.body', 'Hello!');
        $this->actingAs($teacher)->postJson("/api/messages/{$unrelated->id}", ['body' => 'Not allowed'])
            ->assertForbidden();

        $this->actingAs($student)->getJson("/api/messages/{$teacher->id}")
            ->assertOk()->assertJsonCount(1, 'messages')->assertJsonPath('messages.0.is_read', true);
    }
}
