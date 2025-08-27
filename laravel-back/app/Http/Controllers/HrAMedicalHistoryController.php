<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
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
        $data = $request->all();
        $record = HrAMedicalHistory::create($data);
        return response()->json($record, 201);
    }
    public function update(Request $request, $id) {
        $record = HrAMedicalHistory::findOrFail($id);
        $record->update($request->all());
        return response()->json($record);
    }
    public function destroy($id) {
        $record = HrAMedicalHistory::findOrFail($id);
        $record->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
