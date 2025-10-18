<?php

namespace App\Http\Controllers;

use App\Models\Medication;
use App\Models\HealthConsult;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Log;

class MedicationController extends Controller
{
    /**
     * Display a listing of medications
     */
    public function index(): JsonResponse
    {
        try {
            $medications = Medication::with('healthConsult')
                ->orderBy('created_at', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $medications
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve medications',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a new medication
     */
    public function store(Request $request): JsonResponse
    {
        try {
            // Handle empty quantity strings by converting to null
            $requestData = $request->all();
            if (isset($requestData['quantity']) && $requestData['quantity'] === '') {
                $requestData['quantity'] = null;
            }

            $request->merge($requestData);

            $validatedData = $request->validate([
                'health_consult_id' => 'required|integer',
                'name_of_medication' => 'required|string|max:255',
                'dosage' => 'required|string|max:255',
                'quantity' => 'nullable|integer|min:0'
            ]);

            $medication = Medication::create($validatedData);

            return response()->json([
                'success' => true,
                'message' => 'Medication created successfully',
                'data' => $medication,
                'id' => $medication->id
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
                'message' => 'Failed to create medication',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified medication
     */
    public function show($id): JsonResponse
    {
        try {
            $medication = Medication::with('healthConsult')->find($id);

            if (!$medication) {
                return response()->json([
                    'success' => false,
                    'message' => 'Medication not found'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $medication
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve medication',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update the specified medication
     */
    public function update(Request $request, $id): JsonResponse
    {
        try {
            $medication = Medication::find($id);

            if (!$medication) {
                return response()->json([
                    'success' => false,
                    'message' => 'Medication not found'
                ], 404);
            }

            $validatedData = $request->validate([
                'health_consult_id' => 'sometimes|exists:health_consult,id',
                'name_of_medication' => 'sometimes|string|max:255',
                'dosage' => 'sometimes|string|max:255',
                'quantity' => 'nullable|integer|min:0'
            ]);

            $medication->update($validatedData);

            return response()->json([
                'success' => true,
                'message' => 'Medication updated successfully',
                'data' => $medication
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
                'message' => 'Failed to update medication',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified medication
     */
    public function destroy($id): JsonResponse
    {
        try {
            $medication = Medication::find($id);

            if (!$medication) {
                return response()->json([
                    'success' => false,
                    'message' => 'Medication not found'
                ], 404);
            }

            $medication->delete();

            return response()->json([
                'success' => true,
                'message' => 'Medication deleted successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete medication',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get medications by consultation
     */
    public function getByConsultation($health_consult_id): JsonResponse
    {
        try {
            Log::info('Fetching medications for consultation ID: ' . $health_consult_id);
            
            $medications = Medication::where('health_consult_id', $health_consult_id)
                ->orderBy('id', 'asc') // Use 'id' instead of 'created_at' since timestamps are disabled
                ->get();

            Log::info('Found medications: ' . $medications->count());
            Log::info('Medications data: ' . $medications->toJson());

            return response()->json([
                'success' => true,
                'data' => $medications,
                'count' => $medications->count()
            ]);
        } catch (\Exception $e) {
            Log::error('Error fetching medications: ' . $e->getMessage());
            Log::error('Stack trace: ' . $e->getTraceAsString());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve consultation medications',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store multiple medications for a consultation
     */
    public function storeBatch(Request $request): JsonResponse
    {
        try {
            $validatedData = $request->validate([
                'health_consult_id' => 'required|exists:health_consult,id',
                'medications' => 'required|array|min:1',
                'medications.*.name_of_medication' => 'required|string|max:255',
                'medications.*.dosage' => 'required|string|max:255',
                'medications.*.quantity' => 'nullable|integer|min:0'
            ]);

            $createdMedications = [];
            
            foreach ($validatedData['medications'] as $medicationData) {
                $medicationData['health_consult_id'] = $validatedData['health_consult_id'];
                $medication = Medication::create($medicationData);
                $createdMedications[] = $medication;
            }

            return response()->json([
                'success' => true,
                'message' => 'Medications created successfully',
                'data' => $createdMedications,
                'count' => count($createdMedications)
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
                'message' => 'Failed to create medications',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}