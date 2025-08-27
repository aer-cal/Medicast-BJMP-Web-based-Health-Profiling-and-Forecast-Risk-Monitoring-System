<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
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
        try {
            $requestData = $request->all();
            
            // Validate the request
            $validatedData = $request->validate([
                'last_name' => 'nullable|string',
                'first_name' => 'nullable|string',
                'middle_name' => 'nullable|string',
                'alias_nickname' => 'nullable|string',
                'photo_of_pdl' => 'nullable|string',
                'sex' => 'required|string',
                'age' => 'nullable|string',
                'civil_status' => 'nullable|string',
                'educ_attainment' => 'nullable|string',
                'date_of_birth' => 'nullable|date',
                'place_of_birth' => 'nullable|string',
                'date_of_commitment' => 'nullable|date',
                'name_of_jail' => 'nullable|string',
                'origin_lock_up' => 'nullable|string',
                'philhealth_no' => 'nullable|string',
                'case_' => 'nullable|string',
                'case_no' => 'nullable|string',
                'name_of_contact_person' => 'nullable|string',
                'relationship' => 'nullable|string',
                'add_of_contact_person' => 'nullable|string',
                'phone_email' => 'nullable|string',
                'final_remarks' => 'nullable|string',
            ]);
            
            // Set default values for required fields if not provided
            if (!isset($validatedData['sex'])) {
                $validatedData['sex'] = 'Not Specified';
            }
            
            // Handle image upload
            if (isset($validatedData['photo_of_pdl']) && preg_match('/^data:image\/(\w+);base64,/', $validatedData['photo_of_pdl'])) {
                try {
                    // Extract the base64 data
                    $imageData = substr($validatedData['photo_of_pdl'], strpos($validatedData['photo_of_pdl'], ',') + 1);
                    $imageData = base64_decode($imageData);
                    
                    if ($imageData === false) {
                        throw new \Exception('Failed to decode base64 image data');
                    }
                    
                    // Generate unique filename
                    $filename = 'pdl_' . time() . '_' . uniqid() . '.png';
                    
                    // Store the file
                    if (!Storage::disk('public')->put('pdl_photos/' . $filename, $imageData)) {
                        throw new \Exception('Failed to save image file');
                    }
                    
                    // Update the data array with the file path
                    $validatedData['photo_of_pdl'] = 'pdl_photos/' . $filename;
                } catch (\Exception $e) {
                    Log::error('Image processing failed: ' . $e->getMessage());
                    // Continue without the image if there's an error
                    $validatedData['photo_of_pdl'] = null;
                }
            }
            
            $hrInfo = HrInfo::create($validatedData);
            return response()->json($hrInfo, 201);
        } catch (\Exception $e) {
            Log::error('Failed to save HR Info: ' . $e->getMessage());
            Log::error($e->getTraceAsString());
            
            // Log the request data for debugging (excluding sensitive/large fields)
            $debugData = $request->except(['photo_of_pdl']);
            Log::error('Request data that caused the error:', $debugData);
            
            // Clean up the error message to remove any file paths
            $errorMessage = $e->getMessage();
            if (strpos($errorMessage, '//') !== false) {
                $errorMessage = substr($errorMessage, strpos($errorMessage, 'SQLSTATE'));
            }
            
            return response()->json([
                'message' => 'Failed to save PDL Information',
                'error' => $errorMessage,
                'request_data' => $request->all()
            ], 500);
        }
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
