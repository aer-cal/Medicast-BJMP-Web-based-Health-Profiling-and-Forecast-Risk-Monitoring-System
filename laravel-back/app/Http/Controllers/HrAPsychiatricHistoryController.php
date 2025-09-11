<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Models\HrAPsychiatricHistory;

class HrAPsychiatricHistoryController extends Controller
{
    public function index() {
        return response()->json(HrAPsychiatricHistory::all());
    }
    public function show($id) {
        return response()->json(HrAPsychiatricHistory::findOrFail($id));
    }
    public function store(Request $request) {
        try {
            $validatedData = $request->validate([
                'hr_info_id' => 'required|exists:hr_info,id',
                'consulted_psychiatrist' => 'nullable|integer|in:0,1',
                'consultation_date' => 'nullable|date',
                'confined' => 'nullable|integer|in:0,1',
                'confinement_date' => 'nullable|date',
                'confinement_place' => 'nullable|string|max:150',
                'diagnosis' => 'nullable|string|max:150',
                'medication' => 'nullable|string|max:150',
                'arv_treatment' => 'nullable|integer|in:0,1',
                'arv_start' => 'nullable|date',
                'arv_place' => 'nullable|string|max:150',
                'obgyne' => 'nullable|integer|in:0,1',
                'lmp' => 'nullable|date',
                'g_gravida' => 'nullable|string|max:150',
                'p_para' => 'nullable|string|max:150',
                'vaccines' => 'nullable|string|max:150'
            ]);
            
            $record = HrAPsychiatricHistory::create($validatedData);
            return response()->json($record, 201);
        } catch (\Exception $e) {
            Log::error('Failed to save Psychiatric History: ' . $e->getMessage());
            return response()->json(['error' => $e->getMessage()], 400);
        }
    }
    public function update(Request $request, $id) {
        try {
            $validatedData = $request->validate([
                'hr_info_id' => 'required|exists:hr_info,id',
                'consulted_psychiatrist' => 'nullable|integer|in:0,1',
                'consultation_date' => 'nullable|date',
                'confined' => 'nullable|integer|in:0,1',
                'confinement_date' => 'nullable|date',
                'confinement_place' => 'nullable|string|max:150',
                'diagnosis' => 'nullable|string|max:150',
                'medication' => 'nullable|string|max:150',
                'arv_treatment' => 'nullable|integer|in:0,1',
                'arv_start' => 'nullable|date',
                'arv_place' => 'nullable|string|max:150',
                'obgyne' => 'nullable|integer|in:0,1',
                'lmp' => 'nullable|date',
                'g_gravida' => 'nullable|string|max:150',
                'p_para' => 'nullable|string|max:150',
                'vaccines' => 'nullable|string|max:150'
            ]);
            
            $record = HrAPsychiatricHistory::findOrFail($id);
            $record->update($validatedData);
            return response()->json($record);
        } catch (\Exception $e) {
            Log::error('Failed to update Psychiatric History: ' . $e->getMessage());
            return response()->json(['error' => $e->getMessage()], 400);
        }
    }
    public function destroy($id) {
        $record = HrAPsychiatricHistory::findOrFail($id);
        $record->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
