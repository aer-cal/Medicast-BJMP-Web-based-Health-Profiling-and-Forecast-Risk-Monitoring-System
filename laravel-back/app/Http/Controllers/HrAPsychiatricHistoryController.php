<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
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
        $data = $request->all();
        $record = HrAPsychiatricHistory::create($data);
        return response()->json($record, 201);
    }
    public function update(Request $request, $id) {
        $record = HrAPsychiatricHistory::findOrFail($id);
        $record->update($request->all());
        return response()->json($record);
    }
    public function destroy($id) {
        $record = HrAPsychiatricHistory::findOrFail($id);
        $record->delete();
        return response()->json(['message' => 'Deleted']);
    }
}
