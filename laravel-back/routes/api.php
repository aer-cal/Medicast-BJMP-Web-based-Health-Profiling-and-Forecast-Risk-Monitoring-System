<?php


use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\JbrInfoController;
use App\Http\Controllers\JbrOffenseController;
use App\Http\Controllers\HrInfoController;
use App\Http\Controllers\HrAMedicalHistoryController;
use App\Http\Controllers\HrAPsychiatricHistoryController;
use App\Http\Controllers\HrADrugsHistoryController;
use App\Http\Controllers\HrBPhysicalExaminationController;
use App\Http\Controllers\HrCTbScreeningController;
use App\Http\Controllers\HrCTbConclusionController;
use App\Http\Controllers\AuthController;

// Authentication routes
Route::post('auth/register', [AuthController::class, 'register']);
Route::post('auth/login', [AuthController::class, 'login']);

Route::apiResource('jbr-info', JbrInfoController::class);
Route::apiResource('jbr-offenses', JbrOffenseController::class);

// HR Health Record API endpoints
Route::get('hr-info/search', [HrInfoController::class, 'search']);
Route::apiResource('hr-info', HrInfoController::class);
Route::apiResource('hr-a-medical-history', HrAMedicalHistoryController::class);
Route::apiResource('hr-a-psychiatric-history', HrAPsychiatricHistoryController::class);
Route::apiResource('hr-a-drugs-history', HrADrugsHistoryController::class);
Route::apiResource('hr-b-physical-examination', HrBPhysicalExaminationController::class);
Route::apiResource('hr-c-tb-screening', HrCTbScreeningController::class);
Route::apiResource('hr-c-tb-conclusion', HrCTbConclusionController::class);

Route::get('jbr/search', [JbrInfoController::class, 'search']);

use App\Http\Controllers\JbrParentController;
use App\Http\Controllers\JbrArrestInfoController;
use App\Http\Controllers\JbrCriminalRecordController;
use App\Http\Controllers\JbrRtcController;

Route::apiResource('jbr-parents', JbrParentController::class);
Route::apiResource('jbr-arrest-info', JbrArrestInfoController::class);
Route::apiResource('jbr-criminal-records', JbrCriminalRecordController::class);
Route::apiResource('jbr-rtc', JbrRtcController::class);

Route::get('/greeting', function () {
    return response()->json(['message' => 'Hello from Laravel!']);
});

// Route to serve stored images
Route::get('storage/{path}', function ($path) {
    $file = storage_path('app/public/' . $path);
    
    if (!file_exists($file)) {
        abort(404);
    }
    
    return response()->file($file);
})->where('path', '.*');
