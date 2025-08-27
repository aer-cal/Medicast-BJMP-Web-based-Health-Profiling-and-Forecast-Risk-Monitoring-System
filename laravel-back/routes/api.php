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


Route::apiResource('jbr-info', JbrInfoController::class);
Route::apiResource('jbr-offenses', JbrOffenseController::class);

// HR Health Record API endpoints
Route::apiResource('hr-info', HrInfoController::class);
Route::apiResource('hr-a-medical-history', HrAMedicalHistoryController::class);
Route::apiResource('hr-a-psychiatric-history', HrAPsychiatricHistoryController::class);
Route::apiResource('hr-a-drugs-history', HrADrugsHistoryController::class);
Route::apiResource('hr-b-physical-examination', HrBPhysicalExaminationController::class);
Route::apiResource('hr-c-tb-screening', HrCTbScreeningController::class);
Route::apiResource('hr-c-tb-conclusion', HrCTbConclusionController::class);

use App\Http\Controllers\JbrParentController;
use App\Http\Controllers\JbrArrestInfoController;
use App\Http\Controllers\JbrCriminalRecordController;

Route::apiResource('jbr-parents', JbrParentController::class);
Route::apiResource('jbr-arrest-info', JbrArrestInfoController::class);
Route::apiResource('jbr-criminal-records', JbrCriminalRecordController::class);

Route::get('/greeting', function () {
    return response()->json(['message' => 'Hello from Laravel!']);
});
