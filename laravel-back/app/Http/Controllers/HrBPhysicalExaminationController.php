<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\HrBPhysicalExamination;

class HrBPhysicalExaminationController extends Controller
{
    public function index() {
        return response()->json(HrBPhysicalExamination::all());
    }
    public function show($id) {
        return response()->json(HrBPhysicalExamination::findOrFail($id));
    }
    public function store(Request $request) {
        $data = $request->all();
        $record = HrBPhysicalExamination::create($data);
        return response()->json($record, 201);
    }
    public function update(Request $request, $id) {
        $record = HrBPhysicalExamination::findOrFail($id);
        $record->update($request->all());
        return response()->json($record);
    }
    public function destroy($id) {
        $record = HrBPhysicalExamination::findOrFail($id);
        $record->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
