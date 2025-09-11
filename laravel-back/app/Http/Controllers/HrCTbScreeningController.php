<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Models\HrCTbScreening;

class HrCTbScreeningController extends Controller
{
    public function index() {
        return response()->json(HrCTbScreening::all());
    }
    public function show($id) {
        return response()->json(HrCTbScreening::findOrFail($id));
    }
    public function store(Request $request) {
        $validatedData = $request->validate([
            'hr_info_id' => 'required|integer|exists:hr_info,id',
            'unexplained_cough' => 'nullable|integer|in:0,1',
            'bmi_low' => 'nullable|integer|in:0,1',
            'known_medical_condition' => 'nullable|integer|in:0,1',
            'blood_streaked_sputum' => 'nullable|integer|in:0,1',
            'weight_loss' => 'nullable|integer|in:0,1',
            'persistent_fever' => 'nullable|integer|in:0,1',
            'xray_suggestion' => 'nullable|integer|in:0,1',
            'tb_treatment_history' => 'nullable|integer|in:0,1',
            'tb_tratment_specify' => 'nullable|string|max:255',
            'exposure_to_tb' => 'nullable|integer|in:0,1',
            'exposure_specify' => 'nullable|string|max:255',
            'remarks' => 'nullable|string|max:255',
            'final_result' => 'nullable|string|max:255',
        ]);

        try {
            $record = HrCTbScreening::create($validatedData);
            return response()->json($record, 201);
        } catch (\Exception $e) {
            Log::error('TB Screening Creation Error: ' . $e->getMessage());
            return response()->json(['error' => 'Failed to create TB screening record'], 500);
        }
    }
    public function update(Request $request, $id) {
        $validatedData = $request->validate([
            'hr_info_id' => 'required|integer|exists:hr_info,id',
            'unexplained_cough' => 'nullable|integer|in:0,1',
            'bmi_low' => 'nullable|integer|in:0,1',
            'known_medical_condition' => 'nullable|integer|in:0,1',
            'blood_streaked_sputum' => 'nullable|integer|in:0,1',
            'weight_loss' => 'nullable|integer|in:0,1',
            'persistent_fever' => 'nullable|integer|in:0,1',
            'xray_suggestion' => 'nullable|integer|in:0,1',
            'tb_treatment_history' => 'nullable|integer|in:0,1',
            'tb_tratment_specify' => 'nullable|string|max:255',
            'exposure_to_tb' => 'nullable|integer|in:0,1',
            'exposure_specify' => 'nullable|string|max:255',
            'remarks' => 'nullable|string|max:255',
            'final_result' => 'nullable|string|max:255',
        ]);

        try {
            $record = HrCTbScreening::findOrFail($id);
            $record->update($validatedData);
            return response()->json($record);
        } catch (\Exception $e) {
            Log::error('TB Screening Update Error: ' . $e->getMessage());
            return response()->json(['error' => 'Failed to update TB screening record'], 500);
        }
    }
    public function destroy($id) {
        $record = HrCTbScreening::findOrFail($id);
        $record->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
