<?php

namespace App\Http\Controllers;

use App\Models\HealthConsult;
use App\Models\HrInfo;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

class HealthConsultController extends Controller
{
    /**
     * Display a listing of health consultations
     */
    public function index(): JsonResponse
    {
        try {
            $consultations = HealthConsult::with(['hrInfo', 'medications'])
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
            $validatedData = $request->validate([
                'hr_info_id' => 'required|integer',
                'date' => 'required|date',
                'cell_dorm' => 'nullable|string|max:255',
                'chief_complaint' => 'required|string|max:255',
                'diagnosis' => 'nullable|string|max:255',
                'diagnostics' => 'nullable|string|max:255',
                'referral' => 'nullable|string|max:255',
                'nod_md' => 'nullable|string|max:255'
            ]);

            $consultation = HealthConsult::create($validatedData);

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
            $consultation = HealthConsult::with(['hrInfo', 'medications'])->find($id);

            if (!$consultation) {
                return response()->json([
                    'success' => false,
                    'message' => 'Health consultation not found'
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $consultation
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
                'nod_md' => 'nullable|string|max:255'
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
}