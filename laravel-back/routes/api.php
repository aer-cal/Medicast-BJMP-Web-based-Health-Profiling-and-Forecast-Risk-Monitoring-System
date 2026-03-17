<?php


use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\JbrOffenseController;
use App\Http\Controllers\HrInfoController;
use App\Http\Controllers\HrAMedicalHistoryController;
use App\Http\Controllers\HrAPsychiatricHistoryController;
use App\Http\Controllers\HrADrugsHistoryController;
use App\Http\Controllers\HrBPhysicalExaminationController;
use App\Http\Controllers\HrCTbScreeningController;
use App\Http\Controllers\HrCTbConclusionController;
use App\Http\Controllers\HrBodyMarkingController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\HealthConsultController;
use App\Http\Controllers\MedicationController;
use App\Http\Controllers\CellController;
use App\Http\Controllers\AuditController;
use App\Http\Controllers\FollowUpConsultController;
use App\Http\Controllers\HrPresentHealthConditionController;

// Authentication routes
Route::post('auth/register', [AuthController::class, 'register']);
Route::post('auth/login', [AuthController::class, 'login']);
Route::post('auth/login-superuser', [AuthController::class, 'loginSuperuser']);
Route::post('auth/login-admin', [AuthController::class, 'loginAdmin']);
Route::post('auth/send-otp', [AuthController::class, 'sendOtp']);
Route::post('auth/verify-otp', [AuthController::class, 'verifyOtp']);
Route::post('auth/send-otp-superuser', [AuthController::class, 'sendOtpSuperuser']);
Route::post('auth/verify-otp-superuser', [AuthController::class, 'verifyOtpSuperuser']);
Route::post('auth/send-otp-admin', [AuthController::class, 'sendOtpAdmin']);
Route::post('auth/verify-otp-admin', [AuthController::class, 'verifyOtpAdmin']);
Route::post('auth/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('auth/verify-reset-otp', [AuthController::class, 'verifyResetOtp']);
Route::post('auth/reset-password', [AuthController::class, 'resetPassword']);
Route::post('auth/forgot-password-admin', [AuthController::class, 'forgotPasswordAdmin']);
Route::post('auth/verify-reset-otp-admin', [AuthController::class, 'verifyResetOtpAdmin']);
Route::post('auth/reset-password-admin', [AuthController::class, 'resetPasswordAdmin']);
Route::post('auth/forgot-password-superuser', [AuthController::class, 'forgotPasswordSuperuser']);
Route::post('auth/verify-reset-otp-superuser', [AuthController::class, 'verifyResetOtpSuperuser']);
Route::post('auth/reset-password-superuser', [AuthController::class, 'resetPasswordSuperuser']);
Route::post('auth/send-otp-jo', [AuthController::class, 'sendOtpJO']);
Route::post('auth/verify-otp-jo', [AuthController::class, 'verifyOtpJO']);
Route::post('auth/forgot-password-jo', [AuthController::class, 'forgotPasswordJO']);
Route::post('auth/verify-reset-otp-jo', [AuthController::class, 'verifyResetOtpJO']);
Route::post('auth/reset-password-jo', [AuthController::class, 'resetPasswordJO']);

// Protected routes - require authentication
Route::middleware('auth:sanctum')->group(function () {
    // Logout
    Route::post('auth/logout', function (Request $request) {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['success' => true, 'message' => 'Logged out']);
    });

    // Verify token & return current user info
    Route::get('auth/me', function (Request $request) {
        $user = $request->user();
        return response()->json([
            'id' => $user->id,
            'role' => $user->user_type,
            'email' => $user->email,
        ]);
    });

    Route::post('change-password', [AuthController::class, 'changePassword']);

    // User management routes
    Route::get('users', [AuthController::class, 'getAllUsers']);
    Route::put('users/{id}', [AuthController::class, 'updateUser']);
    Route::post('users/{id}/reset-password', [AuthController::class, 'resetUserPassword']);
    Route::delete('users/{id}', [AuthController::class, 'deleteUser']);
    Route::patch('users/{id}/toggle-disable', [AuthController::class, 'toggleDisableUser']);
    Route::post('update-theme', [AuthController::class, 'updateTheme']);

    // Audit routes
    Route::get('audit/login-logs', [AuditController::class, 'getLoginLogs']);

    // HR Health Record API endpoints
    Route::get('hr-info/search', [HrInfoController::class, 'search']);
    Route::get('hr-info/search-by-health', [HrInfoController::class, 'searchByHealthCondition']);
    Route::get('hr-info/search-by-bmi', [HrInfoController::class, 'searchByBmiRange']);
    Route::get('hr-info/search-by-age', [HrInfoController::class, 'searchByAgeRange']);
    Route::get('hr-info/search-by-blood-pressure', [HrInfoController::class, 'searchByBloodPressure']);
    Route::get('hr-info/search-by-drug-history', [HrInfoController::class, 'searchByDrugHistory']);
    Route::get('hr-info/search-by-smoking-history', [HrInfoController::class, 'searchBySmokingHistory']);
    Route::get('hr-info/search-by-alcohol-history', [HrInfoController::class, 'searchByAlcoholHistory']);
    Route::get('hr-info/search-by-sex', [HrInfoController::class, 'searchBySex']);
    Route::get('hr-info/search-by-civil-status', [HrInfoController::class, 'searchByCivilStatus']);
    Route::get('hr-info/search-by-education', [HrInfoController::class, 'searchByEducation']);
    Route::get('hr-info/search-by-date-of-commitment', [HrInfoController::class, 'searchByDateOfCommitment']);
    Route::get('hr-info/search-by-blood-type', [HrInfoController::class, 'searchByBloodType']);
    Route::get('hr-info/search-by-body-mark', [HrInfoController::class, 'searchByBodyMark']);
    Route::get('hr-info/search-by-case', [HrInfoController::class, 'searchByCase']);
    Route::get('hr-info/search-by-address', [HrInfoController::class, 'searchByAddress']);
    Route::get('hr-info/search-by-recommendation', [HrInfoController::class, 'searchByRecommendation']);
    Route::get('hr-info/search-by-final-remarks', [HrInfoController::class, 'searchByFinalRemarks']);
    Route::get('hr-final-remarks/logs', [HrInfoController::class, 'getFinalRemarksLogs']);
    Route::get('hr-info/bp-category', [HrInfoController::class, 'getBPCategory']);
    Route::get('hr-info/{id}/tb-conclusion', [HrInfoController::class, 'getTbConclusion']);
    Route::put('hr-info/{id}/assign-cell', [HrInfoController::class, 'assignCell']);
    Route::put('hr-info/{id}/update-remarks', [HrInfoController::class, 'updateRemarks']);
    Route::put('hr-info/{id}/clear-remarks', [HrInfoController::class, 'clearRemarks']);
    Route::apiResource('hr-info', HrInfoController::class);
    Route::apiResource('hr-a-medical-history', HrAMedicalHistoryController::class);
    Route::apiResource('hr-a-psychiatric-history', HrAPsychiatricHistoryController::class);
    Route::apiResource('hr-a-drugs-history', HrADrugsHistoryController::class);
    Route::apiResource('hr-b-physical-examination', HrBPhysicalExaminationController::class);
    Route::apiResource('hr-c-tb-screening', HrCTbScreeningController::class);
    Route::apiResource('hr-c-tb-conclusion', HrCTbConclusionController::class);

    // Present Health Condition API endpoints
    Route::get('hr-present-health-condition/hr-info/{hrInfoId}', [HrPresentHealthConditionController::class, 'getByHrInfoId']);
    Route::post('hr-present-health-condition/bulk', [HrPresentHealthConditionController::class, 'bulkStore']);
    Route::delete('hr-present-health-condition/hr-info/{hrInfoId}', [HrPresentHealthConditionController::class, 'deleteByHrInfoId']);
    Route::apiResource('hr-present-health-condition', HrPresentHealthConditionController::class);

    // Body Markings API endpoints
    Route::get('hr-body-markings/hr-info/{hrInfoId}', [HrBodyMarkingController::class, 'getByHrInfoId']);
    Route::post('hr-body-markings/bulk', [HrBodyMarkingController::class, 'bulkStore']);
    Route::delete('hr-body-markings/hr-info/{hrInfoId}', [HrBodyMarkingController::class, 'deleteByHrInfoId']);
    Route::apiResource('hr-body-markings', HrBodyMarkingController::class);

    // Health Consultation API endpoints
    Route::get('search-consultations', [HealthConsultController::class, 'searchConsultations']);
    Route::apiResource('health-consult', HealthConsultController::class);
    Route::get('health-consult/patient/{hr_info_id}', [HealthConsultController::class, 'getByPatient']);

    // Medications API endpoints
    Route::apiResource('medications', MedicationController::class);

    // Cell Management API endpoints
    Route::apiResource('cells', CellController::class);
    Route::get('medications/consultation/{health_consult_id}', [MedicationController::class, 'getByConsultation']);
    Route::post('medications/batch', [MedicationController::class, 'storeBatch']);
    Route::put('medications/consultation/{health_consult_id}/update-batch', [MedicationController::class, 'updateBatch']);

    // Follow-up Consultation API endpoints
    Route::apiResource('followup-consult', FollowUpConsultController::class);
    Route::get('followup-consult/patient/{hr_info_id}', [FollowUpConsultController::class, 'getByPatient']);
    Route::get('followup-consult-upcoming', [FollowUpConsultController::class, 'getUpcoming']);

    // Analytics API endpoints for dashboard
    Route::prefix('analytics')->group(function () {
        Route::get('kpis', [AnalyticsController::class, 'getKpis']);
        Route::get('population-trends', [AnalyticsController::class, 'getPopulationTrends']);
        Route::get('demographics', [AnalyticsController::class, 'getDemographics']);
        Route::get('age-distribution', [AnalyticsController::class, 'getAgeDistribution']);
        Route::get('gender-distribution', [AnalyticsController::class, 'getGenderDistribution']);
        Route::get('activities', [AnalyticsController::class, 'getSystemActivities']);
        Route::get('facility', [AnalyticsController::class, 'getFacilityAnalytics']);
        Route::get('dashboard', [AnalyticsController::class, 'getDashboardData']);
        Route::get('health-records-count', [AnalyticsController::class, 'getHealthRecordsCount']);
        Route::get('general-dormitory-count', [AnalyticsController::class, 'getGeneralDormitoryCount']);
        Route::get('isolation-count', [AnalyticsController::class, 'getIsolationCount']);
        Route::get('hospital-count', [AnalyticsController::class, 'getHospitalCount']);
        Route::get('daily-consultation-count', [AnalyticsController::class, 'getDailyConsultationCount']);
        Route::get('unassigned-pdls-count', [AnalyticsController::class, 'getUnassignedPdlsCount']);
        Route::get('cell-distribution', [AnalyticsController::class, 'getCellDistribution']);
    });
});

// Route to serve stored images
Route::get('storage/{path}', function ($path) {
    $file = storage_path('app/public/' . $path);
    $realFile = realpath($file);
    $allowedBase = realpath(storage_path('app/public'));

    if (!$realFile || !$allowedBase || !str_starts_with($realFile, $allowedBase)) {
        abort(404);
    }

    if (!file_exists($realFile)) {
        abort(404);
    }
    
    return response()->file($realFile);
})->where('path', '.*');
