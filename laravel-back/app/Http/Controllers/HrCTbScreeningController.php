<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\HrCTbScreening;

class HrCTbScreeningController extends Controller
{
    public function index() {
        return response()->json(HrCTbScreening::all());
    }
    public function show($id) {
        return response()->json(HrCTbScreening::findOrFail($id));
    }
    public function store(Request $request) {
        $data = $request->all();
        $record = HrCTbScreening::create($data);
        return response()->json($record, 201);
    }
    public function update(Request $request, $id) {
        $record = HrCTbScreening::findOrFail($id);
        $record->update($request->all());
        return response()->json($record);
    }
    public function destroy($id) {
        $record = HrCTbScreening::findOrFail($id);
        $record->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
