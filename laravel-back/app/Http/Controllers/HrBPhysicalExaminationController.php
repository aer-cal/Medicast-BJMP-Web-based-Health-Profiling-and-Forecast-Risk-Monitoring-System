<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\HrBPhysicalExamination;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class HrBPhysicalExaminationController extends Controller
{
    public function index() {
        return response()->json(HrBPhysicalExamination::all());
    }
    public function show($id) {
        return response()->json(HrBPhysicalExamination::findOrFail($id));
    }
    public function store(Request $request) {
        $validator = Validator::make($request->all(), [
            'hr_info_id' => 'required|integer|exists:hr_info,id',
            'temp' => 'nullable|string|max:20',
            'bp' => 'nullable|string|max:20',
            'hr' => 'nullable|string|max:11',
            'rr' => 'nullable|string|max:11',
            'height' => 'nullable|string',
            'weight' => 'nullable|string',
            'bmi' => 'nullable|string',
            'general_appearance' => 'nullable|integer|in:0,1',
            'head' => 'nullable|integer|in:0,1',
            'neck' => 'nullable|integer|in:0,1',
            'chest' => 'nullable|integer|in:0,1',
            'heart' => 'nullable|integer|in:0,1',
            'abdomen' => 'nullable|integer|in:0,1',
            'genito_urinary' => 'nullable|integer|in:0,1',
            'musculo_skeletal' => 'nullable|integer|in:0,1',
            'extremities' => 'nullable|integer|in:0,1',
            'other_findings' => 'nullable|string|max:150',
            'detailed_findings' => 'nullable|string|max:255'
        ]);

        if ($validator->fails()) {
            Log::error('Physical Examination Validation Failed:', $validator->errors()->toArray());
            return response()->json($validator->errors(), 422);
        }

        // Convert empty strings to null for nullable fields
        $validatedData = collect($validator->validated())->map(function ($value) {
            return $value === '' ? null : $value;
        })->all();

        try {
            $record = HrBPhysicalExamination::create($validatedData);
            return response()->json($record, 201);
        } catch (\Exception $e) {
            Log::error('Error creating Physical Examination record: ' . $e->getMessage());
            return response()->json(['message' => 'Error creating record', 'error' => $e->getMessage()], 500);
        }
    }
    public function update(Request $request, $id) {
        $validator = Validator::make($request->all(), [
            'hr_info_id' => 'required|integer|exists:hr_info,id',
            'temp' => 'nullable|string|max:20',
            'bp' => 'nullable|string|max:20',
            'hr' => 'nullable|string|max:11',
            'rr' => 'nullable|string|max:11',
            'height' => 'nullable|string',
            'weight' => 'nullable|string',
            'bmi' => 'nullable|string',
            'general_appearance' => 'nullable|integer|in:0,1',
            'head' => 'nullable|integer|in:0,1',
            'neck' => 'nullable|integer|in:0,1',
            'chest' => 'nullable|integer|in:0,1',
            'heart' => 'nullable|integer|in:0,1',
            'abdomen' => 'nullable|integer|in:0,1',
            'genito_urinary' => 'nullable|integer|in:0,1',
            'musculo_skeletal' => 'nullable|integer|in:0,1',
            'extremities' => 'nullable|integer|in:0,1',
            'other_findings' => 'nullable|string|max:150',
            'detailed_findings' => 'nullable|string|max:255'
        ]);

        if ($validator->fails()) {
            Log::error('Physical Examination Update Validation Failed:', $validator->errors()->toArray());
            return response()->json($validator->errors(), 422);
        }

        // Convert empty strings to null for nullable fields
        $validatedData = collect($validator->validated())->map(function ($value) {
            return $value === '' ? null : $value;
        })->all();

        try {
            $record = HrBPhysicalExamination::findOrFail($id);
            $record->update($validatedData);
            return response()->json($record);
        } catch (\Exception $e) {
            Log::error('Error updating Physical Examination record: ' . $e->getMessage());
            return response()->json(['message' => 'Error updating record', 'error' => $e->getMessage()], 500);
        }
    }
    public function destroy($id) {
        $record = HrBPhysicalExamination::findOrFail($id);
        $record->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
