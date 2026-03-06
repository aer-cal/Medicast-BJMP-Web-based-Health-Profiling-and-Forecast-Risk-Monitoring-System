<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Models\HrPresentHealthCondition;

class HrPresentHealthConditionController extends Controller
{
    public function index()
    {
        return response()->json(HrPresentHealthCondition::all());
    }

    public function show($id)
    {
        return response()->json(HrPresentHealthCondition::findOrFail($id));
    }

    /**
     * Get all present health conditions for a specific hr_info_id
     */
    public function getByHrInfoId($hrInfoId)
    {
        $conditions = HrPresentHealthCondition::where('hr_info_id', $hrInfoId)->get();
        return response()->json($conditions);
    }

    /**
     * Bulk store present health conditions for a given hr_info_id.
     * Expects: { hr_info_id: int, conditions: string[] }
     */
    public function bulkStore(Request $request)
    {
        try {
            $validated = $request->validate([
                'hr_info_id' => 'required|exists:hr_info,id',
                'conditions' => 'required|array|min:1',
                'conditions.*' => 'required|string|max:255',
            ]);

            $hrInfoId = $validated['hr_info_id'];

            // Delete existing conditions for this hr_info_id, then re-insert
            HrPresentHealthCondition::where('hr_info_id', $hrInfoId)->delete();

            $records = [];
            foreach ($validated['conditions'] as $condition) {
                $records[] = HrPresentHealthCondition::create([
                    'hr_info_id' => $hrInfoId,
                    'present_health_condition' => $condition,
                ]);
            }

            return response()->json($records, 201);
        } catch (\Exception $e) {
            Log::error('Failed to bulk store present health conditions: ' . $e->getMessage());
            return response()->json(['error' => $e->getMessage()], 400);
        }
    }

    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'hr_info_id' => 'required|exists:hr_info,id',
                'present_health_condition' => 'required|string|max:255',
            ]);

            $record = HrPresentHealthCondition::create($validated);
            return response()->json($record, 201);
        } catch (\Exception $e) {
            Log::error('Failed to store present health condition: ' . $e->getMessage());
            return response()->json(['error' => $e->getMessage()], 400);
        }
    }

    public function destroy($id)
    {
        $record = HrPresentHealthCondition::findOrFail($id);
        $record->delete();
        return response()->json(['message' => 'Deleted']);
    }

    /**
     * Delete all present health conditions for a specific hr_info_id
     */
    public function deleteByHrInfoId($hrInfoId)
    {
        HrPresentHealthCondition::where('hr_info_id', $hrInfoId)->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
