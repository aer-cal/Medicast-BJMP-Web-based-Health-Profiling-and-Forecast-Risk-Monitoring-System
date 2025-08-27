<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\HrInfo;
use App\Models\HrAMedicalHistory;
use App\Models\HrADrugsHistory;
use App\Models\HrAPsychiatricHistory;
use App\Models\HrBPhysicalExamination;
use App\Models\HrCTbScreening;
use App\Models\HrCTbConclusion;

class HrInfoController extends Controller
{
    // CRUD for hr_info
    public function index() {
        return response()->json(HrInfo::all());
    }
    public function show($id) {
        return response()->json(HrInfo::findOrFail($id));
    }
    public function store(Request $request) {
        $data = $request->all();
        $hrInfo = HrInfo::create($data);
        return response()->json($hrInfo, 201);
    }
    public function update(Request $request, $id) {
        $hrInfo = HrInfo::findOrFail($id);
        $hrInfo->update($request->all());
        return response()->json($hrInfo);
    }
    public function destroy($id) {
        $hrInfo = HrInfo::findOrFail($id);
        $hrInfo->delete();
        return response()->json(['message' => 'Deleted']);
    }

    // Add similar CRUD for each related model as needed
}
