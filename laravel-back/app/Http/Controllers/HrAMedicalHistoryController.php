<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Models\HrAMedicalHistory;

class HrAMedicalHistoryController extends Controller
{
    public function index() {
        return response()->json(HrAMedicalHistory::all());
    }
    public function show($id) {
        return response()->json(HrAMedicalHistory::findOrFail($id));
    }
    public function store(Request $request) {
        try {
            // Validate the request
            $validatedData = $request->validate([
                'hr_info_id' => 'required|exists:hr_info,id',
                'present_health_condition' => 'nullable|string',
                'pediatric_history' => 'nullable|string',
                'major_adult_illnesses' => 'nullable|string',
                'major_surgeries' => 'nullable|string',
                'serious_physical_injuries' => 'nullable|string',
                'limit_in_range_of_motion' => 'nullable|string',
                'medications_history' => 'nullable|string',
                'history_of_transfussions' => 'nullable|string',
                'mental_emotional_problems' => 'nullable|string',
                'blood_type' => 'nullable|string',
                'allergies' => 'nullable|string',
                'fm_hypertension' => 'nullable|integer|in:0,1',
                'fm_stroke' => 'nullable|integer|in:0,1',
                'fm_heartAttack' => 'nullable|integer|in:0,1',
                'fm_diabetes' => 'nullable|integer|in:0,1',
                'fm_asthma' => 'nullable|integer|in:0,1',
                'fm_kidneyDisease' => 'nullable|integer|in:0,1',
                'fm_cancer' => 'nullable|integer|in:0,1',
                'fm_others' => 'nullable|string'
            ]);
            
            // Convert Yes/No strings to 1/0 for database
            $dataToSave = $validatedData;
            
            // Set default value for fm_others if not provided
            if (!isset($dataToSave['fm_others'])) {
                $dataToSave['fm_others'] = '';  // or any other default value you prefer
            }

            // Ensure all string fields have at least an empty string
            $stringFields = [
                'present_health_condition',
                'pediatric_history',
                'major_adult_illnesses',
                'major_surgeries',
                'serious_physical_injuries',
                'limit_in_range_of_motion',
                'medications_history',
                'history_of_transfussions',
                'mental_emotional_problems',
                'blood_type',
                'allergies',
                'fm_others'
            ];
            
            foreach ($stringFields as $field) {
                if (!isset($dataToSave[$field])) {
                    $dataToSave[$field] = '';
                }
            }

            // Handle boolean fields - they should already be 0/1 from frontend
            $booleanFields = [
                'fm_hypertension',
                'fm_stroke',
                'fm_heartAttack',
                'fm_diabetes',
                'fm_asthma',
                'fm_kidneyDisease',
                'fm_cancer'
            ];
            
            foreach ($booleanFields as $field) {
                if (!isset($dataToSave[$field])) {
                    $dataToSave[$field] = 0;
                }
                // Convert to integer to ensure proper type
                $dataToSave[$field] = (int)$dataToSave[$field];
            }

            $record = new HrAMedicalHistory();
            foreach ($dataToSave as $key => $value) {
                $record->$key = $value;
            }
            $record->save(['timestamps' => false]);
            return response()->json($record, 201);
        } catch (\Exception $e) {
            Log::error('Failed to save Medical History: ' . $e->getMessage());
            return response()->json(['error' => $e->getMessage()], 400);
        }
    }
    public function update(Request $request, $id) {
        try {
            // Validate the request with same rules as store
            $validatedData = $request->validate([
                'hr_info_id' => 'required|exists:hr_info,id',
                'present_health_condition' => 'nullable|string',
                'pediatric_history' => 'nullable|string',
                'major_adult_illnesses' => 'nullable|string',
                'major_surgeries' => 'nullable|string',
                'serious_physical_injuries' => 'nullable|string',
                'limit_in_range_of_motion' => 'nullable|string',
                'medications_history' => 'nullable|string',
                'history_of_transfussions' => 'nullable|string',
                'mental_emotional_problems' => 'nullable|string',
                'blood_type' => 'nullable|string',
                'allergies' => 'nullable|string',
                'fm_hypertension' => 'nullable|integer|in:0,1',
                'fm_stroke' => 'nullable|integer|in:0,1',
                'fm_heartAttack' => 'nullable|integer|in:0,1',
                'fm_diabetes' => 'nullable|integer|in:0,1',
                'fm_asthma' => 'nullable|integer|in:0,1',
                'fm_kidneyDisease' => 'nullable|integer|in:0,1',
                'fm_cancer' => 'nullable|integer|in:0,1',
                'fm_others' => 'nullable|string'
            ]);
            
            // Set default value for fm_others if not provided
            if (!isset($validatedData['fm_others'])) {
                $validatedData['fm_others'] = '';
            }
            
            $record = HrAMedicalHistory::findOrFail($id);
            $record->update($validatedData);
            return response()->json($record);
        } catch (\Exception $e) {
            Log::error('Failed to update Medical History: ' . $e->getMessage());
            return response()->json(['error' => $e->getMessage()], 400);
        }
    }
    public function destroy($id) {
        $record = HrAMedicalHistory::findOrFail($id);
        $record->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
