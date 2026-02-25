<?php

namespace App\Http\Controllers;

use App\Models\FollowUpConsult;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class FollowUpConsultController extends Controller
{
    /**
     * Display a listing of follow-up consultations.
     */
    public function index()
    {
        $followUps = FollowUpConsult::with(['hrInfo.cell'])->get();
        return response()->json($followUps);
    }

    /**
     * Store newly created follow-up consultation dates in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'hr_info_id' => 'required|integer|exists:hr_info,id',
            'dates' => 'required|array',
            'dates.*' => 'required|date|after:today',
            'nod_md' => 'nullable|integer'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $followUps = [];
        
        foreach ($request->dates as $date) {
            $followUp = FollowUpConsult::create([
                'hr_info_id' => $request->hr_info_id,
                'date' => $date,
                'nod_md' => $request->nod_md
            ]);
            
            $followUps[] = $followUp;
        }

        return response()->json([
            'message' => 'Follow-up consultations created successfully',
            'data' => $followUps
        ], 201);
    }

    /**
     * Display the specified follow-up consultation.
     */
    public function show($id)
    {
        $followUp = FollowUpConsult::with(['hrInfo.cell'])->find($id);

        if (!$followUp) {
            return response()->json([
                'message' => 'Follow-up consultation not found'
            ], 404);
        }

        return response()->json($followUp);
    }

    /**
     * Update the specified follow-up consultation in storage.
     */
    public function update(Request $request, $id)
    {
        $followUp = FollowUpConsult::find($id);

        if (!$followUp) {
            return response()->json([
                'message' => 'Follow-up consultation not found'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'hr_info_id' => 'sometimes|required|integer|exists:hr_info,id',
            'date' => 'sometimes|required|date|after_or_equal:today',
            'nod_md' => 'nullable|integer'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $followUp->update($request->all());

        return response()->json([
            'message' => 'Follow-up consultation updated successfully',
            'data' => $followUp
        ]);
    }

    /**
     * Remove the specified follow-up consultation from storage.
     */
    public function destroy($id)
    {
        $followUp = FollowUpConsult::find($id);

        if (!$followUp) {
            return response()->json([
                'message' => 'Follow-up consultation not found'
            ], 404);
        }

        $followUp->delete();

        return response()->json([
            'message' => 'Follow-up consultation deleted successfully'
        ]);
    }

    /**
     * Get all follow-up consultations for a specific PDL (hr_info_id).
     */
    public function getByPatient($hr_info_id)
    {
        $followUps = FollowUpConsult::where('hr_info_id', $hr_info_id)
            ->orderBy('date', 'asc')
            ->get();

        return response()->json($followUps);
    }

    /**
     * Get upcoming and overdue follow-up consultations.
     */
    public function getUpcoming()
    {
        $today = now()->toDateString();

        $followUps = FollowUpConsult::with(['hrInfo.cell'])
            ->orderByRaw("CASE WHEN date < ? THEN 0 ELSE 1 END", [$today])
            ->orderByRaw("CASE WHEN date < ? THEN date END DESC", [$today])
            ->orderByRaw("CASE WHEN date >= ? THEN date END ASC", [$today])
            ->get()
            ->map(function ($item) use ($today) {
                $item->is_overdue = $item->date && $item->date->toDateString() < $today;
                return $item;
            });

        return response()->json($followUps);
    }
}
