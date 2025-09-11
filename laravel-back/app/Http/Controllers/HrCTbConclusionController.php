<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\HrCTbConclusion;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class HrCTbConclusionController extends Controller
{
    public function index() {
        return response()->json(HrCTbConclusion::all());
    }
    public function show($id) {
        return response()->json(HrCTbConclusion::findOrFail($id));
    }
    public function store(Request $request) {
        $validator = Validator::make($request->all(), [
            'hr_info_id' => 'required|integer|exists:hr_info,id',
            'no_physical_injury' => 'nullable|integer|in:0,1',
            'no_skin_markings' => 'nullable|integer|in:0,1',
            'practically_healthy' => 'nullable|integer|in:0,1',
            'require_sbirt' => 'nullable|integer|in:0,1',
            'require_philpen' => 'nullable|integer|in:0,1',
            'require_neuro_eval' => 'nullable|integer|in:0,1',
            'require_ill_treatment_doc' => 'nullable|integer|in:0,1',
            'other_impressions' => 'nullable|string|max:255',
            'recommendation' => 'nullable|string|max:100'
        ]);

        if ($validator->fails()) {
            Log::error('TB Conclusion Validation Failed:', $validator->errors()->toArray());
            return response()->json($validator->errors(), 422);
        }

        // Convert empty strings to null for nullable fields
        $validatedData = collect($validator->validated())->map(function ($value) {
            return $value === '' ? null : $value;
        })->all();

        try {
            $record = HrCTbConclusion::create($validatedData);
            return response()->json($record, 201);
        } catch (\Exception $e) {
            Log::error('Error creating TB Conclusion record: ' . $e->getMessage());
            return response()->json(['message' => 'Error creating record', 'error' => $e->getMessage()], 500);
        }
    }
    public function update(Request $request, $id) {
        $validator = Validator::make($request->all(), [
            'hr_info_id' => 'required|integer|exists:hr_info,id',
            'no_physical_injury' => 'nullable|integer|in:0,1',
            'no_skin_markings' => 'nullable|integer|in:0,1',
            'practically_healthy' => 'nullable|integer|in:0,1',
            'require_sbirt' => 'nullable|integer|in:0,1',
            'require_philpen' => 'nullable|integer|in:0,1',
            'require_neuro_eval' => 'nullable|integer|in:0,1',
            'require_ill_treatment_doc' => 'nullable|integer|in:0,1',
            'other_impressions' => 'nullable|string|max:255',
            'recommendation' => 'nullable|string|max:100'
        ]);

        if ($validator->fails()) {
            Log::error('TB Conclusion Update Validation Failed:', $validator->errors()->toArray());
            return response()->json($validator->errors(), 422);
        }

        // Convert empty strings to null for nullable fields
        $validatedData = collect($validator->validated())->map(function ($value) {
            return $value === '' ? null : $value;
        })->all();

        try {
            $record = HrCTbConclusion::findOrFail($id);
            $record->update($validatedData);
            return response()->json($record);
        } catch (\Exception $e) {
            Log::error('Error updating TB Conclusion record: ' . $e->getMessage());
            return response()->json(['message' => 'Error updating record', 'error' => $e->getMessage()], 500);
        }
    }
    public function destroy($id) {
        $record = HrCTbConclusion::findOrFail($id);
        $record->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
