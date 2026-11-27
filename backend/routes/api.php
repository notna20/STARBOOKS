<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\DataModuleController;
use App\Http\Controllers\SchoolAdmin\DataModuleController as SchoolAdminDataModuleController;
use App\Http\Controllers\SchoolAdmin\UserController as SchoolAdminUserController;
use App\Http\Controllers\SchoolAdminController;
use App\Http\Controllers\Teacher\AnnouncementController as TeacherAnnouncementController;
use App\Http\Controllers\Teacher\ClassSectionController as TeacherClassSectionController;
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
        'user' => $request->user()->only(['id', 'name', 'email', 'role']),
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
        Route::get('/modules', [DataModuleController::class, 'index']);
        Route::post('/modules', [DataModuleController::class, 'store']);
        Route::put('/modules/{id}', [DataModuleController::class, 'update']);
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
        Route::get('/available-students', [TeacherClassSectionController::class, 'availableStudents']);

        Route::get('/classes', [TeacherClassSectionController::class, 'index']);
        Route::post('/classes', [TeacherClassSectionController::class, 'store']);
        Route::get('/classes/{id}', [TeacherClassSectionController::class, 'show']);
        Route::post('/classes/{id}/students', [TeacherClassSectionController::class, 'attachStudents']);
        Route::delete('/classes/{id}/students/{studentId}', [TeacherClassSectionController::class, 'detachStudent']);

        Route::post('/classes/{id}/announcements', [TeacherAnnouncementController::class, 'store']);
        Route::post('/classes/{id}/modules', [TeacherSectionModuleController::class, 'store']);
        Route::delete('/classes/{id}/modules/{moduleId}', [TeacherSectionModuleController::class, 'destroy']);
    });

Route::middleware(['auth:sanctum', 'role:teacher,student'])
    ->post('/announcements/{id}/comments', [TeacherAnnouncementController::class, 'storeComment']);
