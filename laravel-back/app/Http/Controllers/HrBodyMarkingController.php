<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\HrBodyMarking;
use App\Models\HrInfo;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class HrBodyMarkingController extends Controller
{
    /**
     * Get all body markings for a specific hr_info_id
     */
    public function getByHrInfoId($hrInfoId)
    {
        try {
            $markings = HrBodyMarking::where('hr_info_id', $hrInfoId)->get();
            
            // Group by body side
            $grouped = [
                'front' => $markings->where('body_side', 'front')->values(),
                'back' => $markings->where('body_side', 'back')->values()
            ];
            
            return response()->json($grouped);
        } catch (\Exception $e) {
            Log::error('Error fetching body markings: ' . $e->getMessage());
            return response()->json(['message' => 'Error fetching body markings', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Store multiple body markings (bulk insert)
     */
    public function bulkStore(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'hr_info_id' => 'required|integer|exists:hr_info,id',
            'markings' => 'required|array',
            'markings.*.body_side' => 'required|in:front,back',
            'markings.*.mark_type' => 'required|in:tattoo,piercing,scar,burn,bruise,wound',
            'markings.*.position_x' => 'required|numeric|min:0|max:100',
            'markings.*.position_y' => 'required|numeric|min:0|max:100',
            'markings.*.description' => 'nullable|string|max:500'
        ]);

        if ($validator->fails()) {
            Log::error('Body Marking Validation Failed:', $validator->errors()->toArray());
            return response()->json($validator->errors(), 422);
        }

        try {
            DB::beginTransaction();

            $hrInfoId = $request->hr_info_id;
            
            // Delete existing markings for this hr_info_id
            HrBodyMarking::where('hr_info_id', $hrInfoId)->delete();

            // Insert new markings
            $markingsToInsert = [];
            foreach ($request->markings as $marking) {
                $markingsToInsert[] = [
                    'hr_info_id' => $hrInfoId,
                    'body_side' => $marking['body_side'],
                    'mark_type' => $marking['mark_type'],
                    'position_x' => $marking['position_x'],
                    'position_y' => $marking['position_y'],
                    'description' => $marking['description'] ?? null,
                    'created_at' => now(),
                    'updated_at' => now()
                ];
            }

            if (!empty($markingsToInsert)) {
                HrBodyMarking::insert($markingsToInsert);
            }

            DB::commit();

            // Fetch and return the updated markings
            $savedMarkings = HrBodyMarking::where('hr_info_id', $hrInfoId)->get();
            
            $grouped = [
                'front' => $savedMarkings->where('body_side', 'front')->values(),
                'back' => $savedMarkings->where('body_side', 'back')->values()
            ];

            return response()->json([
                'message' => 'Body markings saved successfully',
                'data' => $grouped
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Error saving body markings: ' . $e->getMessage());
            return response()->json(['message' => 'Error saving body markings', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Store a single body marking
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'hr_info_id' => 'required|integer|exists:hr_info,id',
            'body_side' => 'required|in:front,back',
            'mark_type' => 'required|in:tattoo,piercing,scar,burn,bruise,wound',
            'position_x' => 'required|numeric|min:0|max:100',
            'position_y' => 'required|numeric|min:0|max:100',
            'description' => 'nullable|string|max:500'
        ]);

        if ($validator->fails()) {
            Log::error('Body Marking Validation Failed:', $validator->errors()->toArray());
            return response()->json($validator->errors(), 422);
        }

        try {
            $marking = HrBodyMarking::create($validator->validated());
            return response()->json($marking, 201);
        } catch (\Exception $e) {
            Log::error('Error creating body marking: ' . $e->getMessage());
            return response()->json(['message' => 'Error creating body marking', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Update a body marking
     */
    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'body_side' => 'sometimes|in:front,back',
            'mark_type' => 'sometimes|in:tattoo,piercing,scar,burn,bruise,wound',
            'position_x' => 'sometimes|numeric|min:0|max:100',
            'position_y' => 'sometimes|numeric|min:0|max:100',
            'description' => 'nullable|string|max:500'
        ]);

        if ($validator->fails()) {
            Log::error('Body Marking Update Validation Failed:', $validator->errors()->toArray());
            return response()->json($validator->errors(), 422);
        }

        try {
            $marking = HrBodyMarking::findOrFail($id);
            $marking->update($validator->validated());
            return response()->json($marking);
        } catch (\Exception $e) {
            Log::error('Error updating body marking: ' . $e->getMessage());
            return response()->json(['message' => 'Error updating body marking', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Delete a body marking
     */
    public function destroy($id)
    {
        try {
            $marking = HrBodyMarking::findOrFail($id);
            $marking->delete();
            return response()->json(['message' => 'Body marking deleted successfully']);
        } catch (\Exception $e) {
            Log::error('Error deleting body marking: ' . $e->getMessage());
            return response()->json(['message' => 'Error deleting body marking', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Delete all body markings for a specific hr_info_id
     */
    public function deleteByHrInfoId($hrInfoId)
    {
        try {
            HrBodyMarking::where('hr_info_id', $hrInfoId)->delete();
            return response()->json(['message' => 'All body markings deleted successfully']);
        } catch (\Exception $e) {
            Log::error('Error deleting body markings: ' . $e->getMessage());
            return response()->json(['message' => 'Error deleting body markings', 'error' => $e->getMessage()], 500);
        }
    }
}
