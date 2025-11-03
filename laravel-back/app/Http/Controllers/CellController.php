<?php

namespace App\Http\Controllers;

use App\Models\Cell;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CellController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        try {
            $cells = Cell::withCount('hrInfos as current_occupancy')->get();
            
            // Map the data to ensure current_occupancy is properly set
            $cells = $cells->map(function ($cell) {
                return [
                    'id' => $cell->id,
                    'type_of_cell' => $cell->type_of_cell,
                    'cell_no' => $cell->cell_no,
                    'capacity' => $cell->capacity,
                    'current_occupancy' => $cell->current_occupancy ?? 0,
                    'note' => $cell->note,
                    'created_at' => $cell->created_at,
                    'updated_at' => $cell->updated_at,
                ];
            });
            
            return response()->json([
                'success' => true,
                'data' => $cells
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch cells',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'type_of_cell' => 'required|string|max:50',
            'cell_no' => 'required|string|max:50|unique:no_of_cell,cell_no',
            'capacity' => 'required|integer|min:1',
            'current_occupancy' => 'nullable|integer|min:0',
            'note' => 'nullable|string|max:150'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $cell = Cell::create([
                'type_of_cell' => $request->type_of_cell,
                'cell_no' => $request->cell_no,
                'capacity' => $request->capacity,
                'current_occupancy' => $request->current_occupancy ?? 0,
                'note' => $request->note
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Cell created successfully',
                'data' => $cell
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to create cell',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        try {
            $cell = Cell::withCount('hrInfos as current_occupancy')->findOrFail($id);
            
            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $cell->id,
                    'type_of_cell' => $cell->type_of_cell,
                    'cell_no' => $cell->cell_no,
                    'capacity' => $cell->capacity,
                    'current_occupancy' => $cell->current_occupancy ?? 0,
                    'note' => $cell->note,
                    'created_at' => $cell->created_at,
                    'updated_at' => $cell->updated_at,
                ]
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Cell not found',
                'error' => $e->getMessage()
            ], 404);
        }
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'type_of_cell' => 'sometimes|required|string|max:50',
            'cell_no' => 'sometimes|required|string|max:50|unique:no_of_cell,cell_no,' . $id,
            'capacity' => 'sometimes|required|integer|min:1',
            'current_occupancy' => 'nullable|integer|min:0',
            'note' => 'nullable|string|max:150'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $cell = Cell::findOrFail($id);
            $cell->update($request->all());

            return response()->json([
                'success' => true,
                'message' => 'Cell updated successfully',
                'data' => $cell
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update cell',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        try {
            $cell = Cell::findOrFail($id);
            $cell->delete();

            return response()->json([
                'success' => true,
                'message' => 'Cell deleted successfully'
            ], 200);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete cell',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
