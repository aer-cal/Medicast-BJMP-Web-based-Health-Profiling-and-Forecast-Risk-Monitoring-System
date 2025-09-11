<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\HrADrugsHistory;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class HrADrugsHistoryController extends Controller
{
    public function index() {
        return response()->json(HrADrugsHistory::all());
    }
    public function show($id) {
        return response()->json(HrADrugsHistory::findOrFail($id));
    }
    public function store(Request $request) {
        Log::info('Drugs History Store Request:', $request->all());

        $validator = Validator::make($request->all(), [
            'hr_info_id' => 'required|integer|exists:hr_info,id',
            'alcohol_drinker' => 'nullable|boolean',
            'alcohol_age_at_onset' => 'nullable|string|max:150',
            'use_per_week' => 'nullable|string|max:150',
            'type_of_drinks' => 'nullable|string|max:150',
            'volume_of_alcohol' => 'nullable|string|max:150',
            'smoking' => 'nullable|string|max:150',
            'smoking_age_at_onset' => 'nullable|string|max:150',
            'cigarette_a_day' => 'nullable|string|max:150',
            'use_drugs' => 'nullable|boolean',
            'drugs_age_at_onset' => 'nullable|string|max:150',
            'injecting_drugs' => 'nullable|boolean',
            'use_more_than_one_drugs' => 'nullable|boolean',
            'primary_use' => 'nullable|string|max:150',
            'pri_frequency' => 'nullable|string|max:150',
            'pri_last_intake' => 'nullable|string|max:150',
            'secondary_use' => 'nullable|string|max:150',
            'sec_frequency' => 'nullable|string|max:150',
            'sec_last_intake' => 'nullable|string|max:150',
            'other_use' => 'nullable|string|max:150',
            'oth_frequency' => 'nullable|string|max:150',
            'oth_last_intake' => 'nullable|string|max:150',
        ]);

        if ($validator->fails()) {
            Log::error('Drugs History Validation Failed:', $validator->errors()->toArray());
            return response()->json($validator->errors(), 422);
        }

        // Convert empty strings to null for nullable fields
        $validatedData = collect($validator->validated())->map(function ($value) {
            return $value === '' ? null : $value;
        })->all();

        try {
            $record = HrADrugsHistory::create($validatedData);
            return response()->json($record, 201);
        } catch (\Exception $e) {
            Log::error('Error creating Drugs History record: ' . $e->getMessage());
            return response()->json(['message' => 'Error creating record', 'error' => $e->getMessage()], 500);
        }
    }
    public function update(Request $request, $id) {
        Log::info('Drugs History Update Request:', $request->all());

        $validator = Validator::make($request->all(), [
            'hr_info_id' => 'required|integer|exists:hr_info,id',
            'alcohol_drinker' => 'nullable|boolean',
            'alcohol_age_at_onset' => 'nullable|string|max:150',
            'use_per_week' => 'nullable|string|max:150',
            'type_of_drinks' => 'nullable|string|max:150',
            'volume_of_alcohol' => 'nullable|string|max:150',
            'smoking' => 'nullable|string|max:150',
            'smoking_age_at_onset' => 'nullable|string|max:150',
            'cigarette_a_day' => 'nullable|string|max:150',
            'use_drugs' => 'nullable|boolean',
            'drugs_age_at_onset' => 'nullable|string|max:150',
            'injecting_drugs' => 'nullable|boolean',
            'use_more_than_one_drugs' => 'nullable|boolean',
            'primary_use' => 'nullable|string|max:150',
            'pri_frequency' => 'nullable|string|max:150',
            'pri_last_intake' => 'nullable|string|max:150',
            'secondary_use' => 'nullable|string|max:150',
            'sec_frequency' => 'nullable|string|max:150',
            'sec_last_intake' => 'nullable|string|max:150',
            'other_use' => 'nullable|string|max:150',
            'oth_frequency' => 'nullable|string|max:150',
            'oth_last_intake' => 'nullable|string|max:150',
        ]);

        if ($validator->fails()) {
            Log::error('Drugs History Update Validation Failed:', $validator->errors()->toArray());
            return response()->json($validator->errors(), 422);
        }

        // Convert empty strings to null for nullable fields
        $validatedData = collect($validator->validated())->map(function ($value) {
            return $value === '' ? null : $value;
        })->all();

        try {
            $record = HrADrugsHistory::findOrFail($id);
            $record->update($validatedData);
            return response()->json($record);
        } catch (\Exception $e) {
            Log::error('Error updating Drugs History record: ' . $e->getMessage());
            return response()->json(['message' => 'Error updating record', 'error' => $e->getMessage()], 500);
        }
    }
    public function destroy($id) {
        $record = HrADrugsHistory::findOrFail($id);
        $record->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
