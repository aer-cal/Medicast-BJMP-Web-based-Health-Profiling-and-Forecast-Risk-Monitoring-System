<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\HrCTbConclusion;

class HrCTbConclusionController extends Controller
{
    public function index() {
        return response()->json(HrCTbConclusion::all());
    }
    public function show($id) {
        return response()->json(HrCTbConclusion::findOrFail($id));
    }
    public function store(Request $request) {
        $data = $request->all();
        $record = HrCTbConclusion::create($data);
        return response()->json($record, 201);
    }
    public function update(Request $request, $id) {
        $record = HrCTbConclusion::findOrFail($id);
        $record->update($request->all());
        return response()->json($record);
    }
    public function destroy($id) {
        $record = HrCTbConclusion::findOrFail($id);
        $record->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
