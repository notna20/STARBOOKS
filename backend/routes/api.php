<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DirectMessageController;
use App\Http\Controllers\DataModuleController;
use App\Http\Controllers\SystemAdminDashboardController;
use App\Http\Controllers\SystemAdminSchoolsController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\SchoolAdmin\DataModuleController as SchoolAdminDataModuleController;
use App\Http\Controllers\SchoolAdmin\UserController as SchoolAdminUserController;
use App\Http\Controllers\SchoolAdminController;
use App\Http\Controllers\Student\ClassController as StudentClassController;
use App\Http\Controllers\Teacher\AnnouncementController as TeacherAnnouncementController;
use App\Http\Controllers\Teacher\AssignmentController as TeacherAssignmentController;
use App\Http\Controllers\Teacher\ClassSectionController as TeacherClassSectionController;
use App\Http\Controllers\Teacher\GradesController as TeacherGradesController;
use App\Http\Controllers\Teacher\SectionModuleController as TeacherSectionModuleController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:6,1');

Route::middleware('auth:sanctum')->post('/logout', [AuthController::class, 'logout']);

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return response()->json([
        'user' => array_merge($request->user()->only(['id', 'name', 'email', 'role']), [
            'schoolId' => $request->user()->school_id,
            'schoolName' => $request->user()->schoolFolder?->name ?? $request->user()->school,
            'schoolDomain' => $request->user()->schoolFolder?->domain,
        ]),
    ]);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/school-admins', [SchoolAdminController::class, 'index']);
    Route::post('/school-admins', [SchoolAdminController::class, 'store']);
    Route::put('/school-admins/{id}', [SchoolAdminController::class, 'update']);
    Route::delete('/school-admins/{id}', [SchoolAdminController::class, 'destroy']);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/modules/published', [DataModuleController::class, 'published']);
    Route::get('/modules/{id}/download', [DataModuleController::class, 'download']);
});

Route::middleware(['auth:sanctum', 'role:system_admin'])->group(function () {
    Route::get('/modules', [DataModuleController::class, 'index']);
    Route::post('/modules', [DataModuleController::class, 'store']);
    Route::put('/modules/{id}', [DataModuleController::class, 'update']);
    Route::delete('/modules/{id}', [DataModuleController::class, 'destroy']);

    Route::prefix('system-admin')->group(function () {
        Route::get('/overview', [SystemAdminDashboardController::class, 'overview']);
        Route::get('/schools', [SystemAdminSchoolsController::class, 'index']);
        Route::post('/schools', [SystemAdminSchoolsController::class, 'store']);
        Route::put('/schools/{id}', [SystemAdminSchoolsController::class, 'update']);
        Route::delete('/schools/{id}', [SystemAdminSchoolsController::class, 'destroy']);
        Route::get('/schools/{schoolId}/admins', [SchoolAdminController::class, 'index']);
        Route::post('/schools/{schoolId}/admins', [SchoolAdminController::class, 'store']);
        Route::put('/schools/{schoolId}/admins/{id}', [SchoolAdminController::class, 'updateForSchool']);
        Route::delete('/schools/{schoolId}/admins/{id}', [SchoolAdminController::class, 'destroyForSchool']);
        Route::get('/modules', [DataModuleController::class, 'index']);
        Route::post('/modules', [DataModuleController::class, 'store']);
        Route::put('/modules/{id}', [DataModuleController::class, 'update']);
        Route::patch('/modules/{id}/status', [DataModuleController::class, 'updateStatus']);
        Route::delete('/modules/{id}', [DataModuleController::class, 'destroy']);
    });
});

Route::middleware(['auth:sanctum', 'role:school_admin'])
    ->prefix('school-admin')
    ->group(function () {
        Route::get('/users', [SchoolAdminUserController::class, 'index']);
        Route::post('/users', [SchoolAdminUserController::class, 'store']);
        Route::put('/users/{id}', [SchoolAdminUserController::class, 'update']);
        Route::delete('/users/{id}', [SchoolAdminUserController::class, 'destroy']);

        Route::get('/modules', [SchoolAdminDataModuleController::class, 'index']);
        Route::get('/modules/{id}/download', [SchoolAdminDataModuleController::class, 'download']);
    });

Route::middleware(['auth:sanctum', 'role:teacher'])
    ->prefix('teacher')
    ->group(function () {
        Route::get('/modules', [DataModuleController::class, 'published']);
        Route::get('/assignments', [TeacherAssignmentController::class, 'index']);
        Route::post('/assignments', [TeacherAssignmentController::class, 'store']);
        Route::put('/assignments/{id}', [TeacherAssignmentController::class, 'update']);
        Route::get('/assignments/{id}/submissions', [TeacherAssignmentController::class, 'submissions']);
        Route::put('/assignments/{id}/submissions/{submissionId}/grade', [TeacherAssignmentController::class, 'gradeSubmission']);
        Route::get('/available-students', [TeacherClassSectionController::class, 'availableStudents']);

        Route::get('/classes', [TeacherClassSectionController::class, 'index']);
        Route::post('/classes', [TeacherClassSectionController::class, 'store']);
        Route::get('/classes/{id}', [TeacherClassSectionController::class, 'show']);
        Route::get('/classes/{id}/grades', [TeacherGradesController::class, 'index']);
        Route::post('/classes/{id}/grades/assignments', [TeacherGradesController::class, 'storeAssignment']);
        Route::put('/classes/{id}/grades/students/{studentId}', [TeacherGradesController::class, 'saveStudentGrades']);
        Route::put('/classes/{id}', [TeacherClassSectionController::class, 'update']);
        Route::delete('/classes/{id}', [TeacherClassSectionController::class, 'destroy']);
        Route::post('/classes/{id}/students', [TeacherClassSectionController::class, 'attachStudents']);
        Route::delete('/classes/{id}/students/{studentId}', [TeacherClassSectionController::class, 'detachStudent']);

        Route::post('/classes/{id}/announcements', [TeacherAnnouncementController::class, 'store']);
        Route::post('/classes/{id}/modules', [TeacherSectionModuleController::class, 'store']);
        Route::delete('/classes/{id}/modules/{moduleId}', [TeacherSectionModuleController::class, 'destroy']);
    });

Route::middleware(['auth:sanctum', 'role:student'])
    ->prefix('student')
    ->group(function () {
        Route::get('/assignments', [TeacherAssignmentController::class, 'studentIndex']);
        Route::post('/assignments/{id}/submissions', [TeacherAssignmentController::class, 'submit']);
    });

Route::middleware(['auth:sanctum', 'role:student'])
    ->get('/student/classes', [StudentClassController::class, 'index']);

Route::middleware(['auth:sanctum', 'role:student'])
    ->get('/student/classes/{classId}/modules', [StudentClassController::class, 'modules']);

Route::middleware(['auth:sanctum', 'role:student'])
    ->get('/student/classes/{classId}', [StudentClassController::class, 'show']);

Route::middleware(['auth:sanctum', 'role:teacher,student'])
    ->get('/classes/{classId}/assignments', [TeacherAssignmentController::class, 'classAssignments']);

Route::middleware(['auth:sanctum', 'role:teacher,student'])
    ->post('/announcements/{id}/comments', [TeacherAnnouncementController::class, 'storeComment']);

Route::middleware(['auth:sanctum', 'role:teacher,student'])->group(function () {
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount']);
    Route::put('/notifications/{id}/read', [NotificationController::class, 'markRead']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead']);
    Route::get('/messages/contacts', [DirectMessageController::class, 'contacts']);
    Route::get('/messages', [DirectMessageController::class, 'conversations']);
    Route::get('/messages/unread-count', [DirectMessageController::class, 'unreadCount']);
    Route::get('/messages/{contactId}', [DirectMessageController::class, 'thread']);
    Route::post('/messages/{contactId}', [DirectMessageController::class, 'send']);
});
