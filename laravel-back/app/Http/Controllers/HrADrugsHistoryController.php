<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\HrADrugsHistory;

class HrADrugsHistoryController extends Controller
{
    public function index() {
        return response()->json(HrADrugsHistory::all());
    }
    public function show($id) {
        return response()->json(HrADrugsHistory::findOrFail($id));
    }
    public function store(Request $request) {
        $data = $request->all();
        $record = HrADrugsHistory::create($data);
        return response()->json($record, 201);
    }
    public function update(Request $request, $id) {
        $record = HrADrugsHistory::findOrFail($id);
        $record->update($request->all());
        return response()->json($record);
    }
    public function destroy($id) {
        $record = HrADrugsHistory::findOrFail($id);
        $record->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
