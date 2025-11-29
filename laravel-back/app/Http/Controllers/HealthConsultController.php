<?php

namespace App\Http\Controllers;

use App\Models\HealthConsult;
use App\Models\HrInfo;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class HealthConsultController extends Controller
{
    /**
     * Display a listing of health consultations
     */
    public function index(): JsonResponse
    {
        try {
            $consultations = HealthConsult::with(['hrInfo', 'medications', 'accountCreator', 'accountUpdater'])
                ->orderBy('created_at', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $consultations
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve consultations',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a new health consultation
     */
    public function store(Request $request): JsonResponse
    {
        try {
            // Log the incoming request data
            Log::info('Health Consult Store Request:', $request->all());
            
            $validatedData = $request->validate([
                'hr_info_id' => 'required|integer',
                'date' => 'required|date',
                // 'cell_dorm' => 'nullable|string|max:255', // Column doesn't exist in table
                'chief_complaint' => 'required|string|max:255',
                'diagnosis' => 'nullable|string|max:255',
                'diagnostics' => 'nullable|string|max:255',
                'referral' => 'nullable|string|max:255',
                'nod_md_create' => 'nullable|integer|exists:account,id'
            ]);

            Log::info('Validated Data:', $validatedData);

            // Try using DB::table instead of model to bypass any model events
            $consultationId = DB::table('health_consult')->insertGetId([
                'hr_info_id' => $validatedData['hr_info_id'],
                'date' => $validatedData['date'],
                // 'cell_dorm' => $validatedData['cell_dorm'] ?? null, // Column doesn't exist in table
                'chief_complaint' => $validatedData['chief_complaint'],
                'diagnosis' => $validatedData['diagnosis'] ?? null,
                'diagnostics' => $validatedData['diagnostics'] ?? null,
                'referral' => $validatedData['referral'] ?? null,
                'nod_md_create' => $validatedData['nod_md_create'] ?? null,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            
            $consultation = HealthConsult::find($consultationId);

            Log::info('Created Consultation:', ['id' => $consultation->id]);

            return response()->json([
                'success' => true,
                'message' => 'Health consultation created successfully',
                'data' => $consultation,
                'id' => $consultation->id
            ], 201);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to create health consultation',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified health consultation
     */
    public function show($id): JsonResponse
    {
        try {
            $consultation = HealthConsult::with(['hrInfo.cell', 'medications', 'accountCreator', 'accountUpdater'])->find($id);

            if (!$consultation) {
                return response()->json([
                    'success' => false,
                    'message' => 'Health consultation not found'
                ], 404);
            }

            // Transform the data to match frontend expectations
            $transformedConsultation = [
                'id' => $consultation->id,
                'hr_info_id' => $consultation->hr_info_id,
                'date' => $consultation->date ? $consultation->date->format('Y-m-d') : null,
                'consultationDate' => $consultation->date ? $consultation->date->format('Y-m-d') : null, // Add alternative field name
                'cell_dorm' => $consultation->cell_dorm,
                'chief_complaint' => $consultation->chief_complaint,
                'diagnosis' => $consultation->diagnosis,
                'diagnostics' => $consultation->diagnostics,
                'referral' => $consultation->referral,
                'nod_md_create' => $consultation->nod_md_create,
                'nod_md_update' => $consultation->nod_md_update,
                'is_archive' => $consultation->is_archive ?? false,
                'created_at' => $consultation->created_at,
                'updated_at' => $consultation->updated_at,
                // Patient information from hrInfo relationship
                'lastName' => $consultation->hrInfo->last_name ?? '',
                'firstName' => $consultation->hrInfo->first_name ?? '',
                'middleName' => $consultation->hrInfo->middle_name ?? '',
                'akaNickname' => $consultation->hrInfo->alias_nickname ?? '',
                'date_of_birth' => $consultation->hrInfo->date_of_birth ?? null,
                'patientName' => $consultation->hrInfo ? 
                    $consultation->hrInfo->first_name . ' ' . $consultation->hrInfo->last_name : 'Unknown',
                // Include the full hrInfo and medications relationships
                'hrInfo' => $consultation->hrInfo,
                'medications' => $consultation->medications
            ];

            return response()->json([
                'success' => true,
                'data' => $transformedConsultation
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve consultation',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update the specified health consultation
     */
    public function update(Request $request, $id): JsonResponse
    {
        try {
            $consultation = HealthConsult::find($id);

            if (!$consultation) {
                return response()->json([
                    'success' => false,
                    'message' => 'Health consultation not found'
                ], 404);
            }

            $validatedData = $request->validate([
                'hr_info_id' => 'sometimes|exists:hr_info,id',
                'date' => 'sometimes|date',
                'cell_dorm' => 'nullable|string|max:255',
                'chief_complaint' => 'sometimes|string|max:255',
                'diagnosis' => 'nullable|string|max:255',
                'diagnostics' => 'nullable|string|max:255',
                'referral' => 'nullable|string|max:255',
                'nod_md_update' => 'nullable|integer|exists:account,id'
            ]);

            $consultation->update($validatedData);

            return response()->json([
                'success' => true,
                'message' => 'Health consultation updated successfully',
                'data' => $consultation
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update health consultation',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified health consultation
     */
    public function destroy($id): JsonResponse
    {
        try {
            $consultation = HealthConsult::find($id);

            if (!$consultation) {
                return response()->json([
                    'success' => false,
                    'message' => 'Health consultation not found'
                ], 404);
            }

            // Delete associated medications first
            $consultation->medications()->delete();
            
            // Delete the consultation
            $consultation->delete();

            return response()->json([
                'success' => true,
                'message' => 'Health consultation deleted successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete health consultation',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get consultations by patient (hr_info_id)
     */
    public function getByPatient($hr_info_id): JsonResponse
    {
        try {
            $consultations = HealthConsult::with(['medications'])
                ->where('hr_info_id', $hr_info_id)
                ->orderBy('date', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $consultations
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve patient consultations',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Test method to verify database connectivity and model relationships
     */
    public function testConsultations(): JsonResponse
    {
        try {
            // Test basic query
            $consultationsCount = HealthConsult::count();
            
            // Test relationship query
            $consultationsWithHrInfo = HealthConsult::with('hrInfo')->take(5)->get();
            
            return response()->json([
                'success' => true,
                'message' => 'Database connection successful',
                'total_consultations' => $consultationsCount,
                'sample_data' => $consultationsWithHrInfo,
                'database_info' => [
                    'health_consult_table' => (new HealthConsult())->getTable(),
                    'fillable_fields' => (new HealthConsult())->getFillable()
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Database connection failed',
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ], 500);
        }
    }

    /**
     * Search consultation records by patient information
     */
    public function searchConsultations(Request $request): JsonResponse
    {
        try {
            // Log the incoming request for debugging
            Log::info('Search consultations request', $request->all());
            
            $query = HealthConsult::with(['hrInfo.cell', 'medications', 'accountCreator', 'accountUpdater']);

            // Filter by last name (accept both snake_case and camelCase)
            if ($request->filled('last_name') || $request->filled('lastName')) {
                $lastName = $request->input('last_name') ?? $request->input('lastName');
                $query->whereHas('hrInfo', function ($q) use ($lastName) {
                    $q->where('last_name', 'like', '%' . $lastName . '%');
                });
            }

            // Filter by first name
            if ($request->filled('first_name') || $request->filled('firstName')) {
                $firstName = $request->input('first_name') ?? $request->input('firstName');
                $query->whereHas('hrInfo', function ($q) use ($firstName) {
                    $q->where('first_name', 'like', '%' . $firstName . '%');
                });
            }

            // Filter by middle name
            if ($request->filled('middle_name') || $request->filled('middleName')) {
                $middleName = $request->input('middle_name') ?? $request->input('middleName');
                $query->whereHas('hrInfo', function ($q) use ($middleName) {
                    $q->where('middle_name', 'like', '%' . $middleName . '%');
                });
            }

            // Filter by alias/nickname
            if ($request->filled('alias_nickname') || $request->filled('aka')) {
                $aka = $request->input('alias_nickname') ?? $request->input('aka');
                $query->whereHas('hrInfo', function ($q) use ($aka) {
                    $q->where('alias_nickname', 'like', '%' . $aka . '%');
                });
            }

            // Filter by consultation date (the actual field name in database is 'date')
            if ($request->filled('consultation_date') || $request->filled('consultationDate')) {
                $consultationDate = $request->input('consultation_date') ?? $request->input('consultationDate');
                $query->whereDate('date', $consultationDate);
            }

            $consultations = $query->orderBy('date', 'desc')->get();

            // Log the consultations to check account relationship
            Log::info('Search results count: ' . $consultations->count());
            if ($consultations->count() > 0) {
                $firstConsult = $consultations->first();
                Log::info('First consultation nod_md_create: ' . $firstConsult->nod_md_create);
                Log::info('First consultation accountCreator: ' . json_encode($firstConsult->accountCreator));
            }

            // Transform the data to match frontend expectations
            $transformedData = $consultations->map(function ($consultation) {
                return [
                    'id' => $consultation->id,
                    'patient' => $consultation->hrInfo ? $consultation->hrInfo->first_name . ' ' . $consultation->hrInfo->last_name : 'Unknown',
                    'patientName' => $consultation->hrInfo ? $consultation->hrInfo->first_name . ' ' . $consultation->hrInfo->last_name : 'Unknown',
                    'lastName' => $consultation->hrInfo->last_name ?? '',
                    'firstName' => $consultation->hrInfo->first_name ?? '',
                    'middleName' => $consultation->hrInfo->middle_name ?? '',
                    'aka' => $consultation->hrInfo->alias_nickname ?? '',
                    'akaNickname' => $consultation->hrInfo->alias_nickname ?? '',
                    'date_of_birth' => $consultation->hrInfo->date_of_birth ?? null,
                    'date' => $consultation->date ? $consultation->date->format('Y-m-d') : null,
                    'consultationDate' => $consultation->date ? $consultation->date->format('Y-m-d') : null,
                    'chief_complaint' => $consultation->chief_complaint,
                    'diagnosis' => $consultation->diagnosis,
                    'diagnostics' => $consultation->diagnostics,
                    'referral' => $consultation->referral,
                    'nod_md_create' => $consultation->nod_md_create,
                    'nod_md_update' => $consultation->nod_md_update,
                    'is_archive' => $consultation->is_archive ?? false,
                    'hr_info_id' => $consultation->hr_info_id,
                    'hr_info' => $consultation->hrInfo,
                    'cell' => $consultation->hrInfo && $consultation->hrInfo->cell ? $consultation->hrInfo->cell : null,
                    'accountCreator' => $consultation->accountCreator,
                    'accountUpdater' => $consultation->accountUpdater,
                    'medications' => $consultation->medications
                ];
            });

            return response()->json([
                'success' => true,
                'consultations' => $transformedData
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to search consultations. Please check your connection and try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}