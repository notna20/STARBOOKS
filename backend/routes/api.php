<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\SchoolAdminController;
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
