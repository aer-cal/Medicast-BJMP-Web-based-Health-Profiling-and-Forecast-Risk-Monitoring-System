<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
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
        $hrInfos = HrInfo::with(['nurseCreated', 'nurseUpdated'])->get();
        return response()->json($hrInfos);
    }
    public function show($id) {
        $hrInfo = HrInfo::with('cell')->findOrFail($id);
        
        // Fetch related data
        $medicalHistory = HrAMedicalHistory::where('hr_info_id', $id)->first();
        $drugsHistory = HrADrugsHistory::where('hr_info_id', $id)->first();
        $psychiatricHistory = HrAPsychiatricHistory::where('hr_info_id', $id)->first();
        $physicalExamination = HrBPhysicalExamination::where('hr_info_id', $id)->first();
        $tbScreening = HrCTbScreening::where('hr_info_id', $id)->first();
        $tbConclusion = HrCTbConclusion::where('hr_info_id', $id)->first();
        
        // Add related data to the response
        $hrInfo->hr_a_medical_history = $medicalHistory;
        $hrInfo->hr_a_drugs_history = $drugsHistory;
        $hrInfo->hr_a_psychiatric_history = $psychiatricHistory;
        $hrInfo->hr_b_physical_examination = $physicalExamination;
        $hrInfo->hr_c_tb_screening = $tbScreening;
        $hrInfo->hr_c_tb_conclusion = $tbConclusion;
        
        return response()->json($hrInfo);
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
                'pob_municipality' => 'nullable|string',
                'pob_province' => 'nullable|string',
                'pob_region' => 'nullable|string',
                'pob_country' => 'nullable|string',
                'name_of_contact_person' => 'nullable|string',
                'relationship' => 'nullable|string',
                'add_of_contact_person' => 'nullable|string',
                'phone_email' => 'nullable|string',
                'final_remarks' => 'nullable|string',
                'nurse_created' => 'nullable|integer|exists:account,id',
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
        try {
            $hrInfo = HrInfo::findOrFail($id);
            
            // Validate the request with the same rules as store method
            $validatedData = $request->validate([
                'last_name' => 'nullable|string',
                'first_name' => 'nullable|string',
                'middle_name' => 'nullable|string',
                'alias_nickname' => 'nullable|string',
                'photo_of_pdl' => 'nullable|string',
                'sex' => 'nullable|string',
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
                'pob_municipality' => 'nullable|string',
                'pob_province' => 'nullable|string',
                'pob_region' => 'nullable|string',
                'pob_country' => 'nullable|string',
                'name_of_contact_person' => 'nullable|string',
                'relationship' => 'nullable|string',
                'add_of_contact_person' => 'nullable|string',
                'phone_email' => 'nullable|string',
                'final_remarks' => 'nullable|string',
                'nurse_updated' => 'nullable|integer|exists:account,id',
            ]);
            
            // Handle image upload if present
            if (isset($validatedData['photo_of_pdl'])) {
                // If it's a base64 image, process it
                if (preg_match('/^data:image\/(\w+);base64,/', $validatedData['photo_of_pdl'])) {
                    try {
                        // Extract the base64 data
                        $imageData = substr($validatedData['photo_of_pdl'], strpos($validatedData['photo_of_pdl'], ',') + 1);
                        $imageData = base64_decode($imageData);
                        
                        if ($imageData === false) {
                            throw new \Exception('Failed to decode base64 image data');
                        }
                        
                        // Delete old image if exists
                        if ($hrInfo->photo_of_pdl && Storage::disk('public')->exists($hrInfo->photo_of_pdl)) {
                            Storage::disk('public')->delete($hrInfo->photo_of_pdl);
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
                        Log::error('Image processing failed during update: ' . $e->getMessage());
                        // Continue without updating the image if there's an error
                        unset($validatedData['photo_of_pdl']);
                    }
                } 
                // If it's an existing file path and it's the same as the current one, don't change it
                else if (is_string($validatedData['photo_of_pdl']) && $validatedData['photo_of_pdl'] === $hrInfo->photo_of_pdl) {
                    // Keep the existing photo
                    // No need to update
                }
                // If it's null or empty, clear the photo
                else if (empty($validatedData['photo_of_pdl'])) {
                    // Delete old image if exists
                    if ($hrInfo->photo_of_pdl && Storage::disk('public')->exists($hrInfo->photo_of_pdl)) {
                        Storage::disk('public')->delete($hrInfo->photo_of_pdl);
                    }
                    $validatedData['photo_of_pdl'] = null;
                }
            }
            
            // Convert empty strings to null for nullable fields
            foreach ($validatedData as $key => $value) {
                if ($value === '' && $key !== 'sex') { // Keep 'sex' as required field
                    $validatedData[$key] = null;
                }
            }
            
            $hrInfo->update($validatedData);
            return response()->json($hrInfo);
        } catch (\Exception $e) {
            Log::error('Failed to update HR Info: ' . $e->getMessage());
            Log::error($e->getTraceAsString());
            
            return response()->json([
                'message' => 'Failed to update PDL Information',
                'error' => $e->getMessage()
            ], 500);
        }
    }
    public function destroy($id) {
        $hrInfo = HrInfo::findOrFail($id);
        $hrInfo->delete();
        return response()->json(['message' => 'Deleted']);
    }

    // Search for records
    public function search(Request $request)
    {
        $query = HrInfo::with('cell');

        if ($request->has('lastName') && $request->lastName) {
            $query->where('last_name', 'like', '%' . $request->lastName . '%');
        }

        if ($request->has('firstName') && $request->firstName) {
            $query->where('first_name', 'like', '%' . $request->firstName . '%');
        }

        if ($request->has('middleName') && $request->middleName) {
            $query->where('middle_name', 'like', '%' . $request->middleName . '%');
        }

        if ($request->has('akaNickname') && $request->akaNickname) {
            $query->where('alias_nickname', 'like', '%' . $request->akaNickname . '%');
        }

        // Filter by cell
        if ($request->has('cellId') && $request->cellId) {
            if ($request->cellId === 'unassigned') {
                $query->whereNull('cell_id');
            } else {
                $query->where('cell_id', $request->cellId);
            }
        }

        $results = $query->get();

        return response()->json($results);
    }

    /**
     * Search by health condition
     */
    public function searchByHealthCondition(Request $request)
    {
        $healthCondition = $request->healthCondition;

        if (!$healthCondition) {
            return response()->json(['error' => 'Health condition is required'], 400);
        }

        $results = HrInfo::with(['cell', 'hrAMedicalHistory'])
            ->whereHas('hrAMedicalHistory', function ($query) use ($healthCondition) {
                $query->where('present_health_condition', $healthCondition);
            })
            ->get();

        return response()->json($results);
    }

    /**
     * Get TB Conclusion (recommendation) for a specific hr_info record
     */
    public function getTbConclusion($id)
    {
        try {
            // Find the TB conclusion record for this hr_info_id
            $tbConclusion = HrCTbConclusion::where('hr_info_id', $id)->first();

            if (!$tbConclusion) {
                return response()->json([
                    'recommendation' => null,
                    'message' => 'No TB conclusion found for this PDL'
                ], 200);
            }

            return response()->json($tbConclusion, 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch TB conclusion',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Assign a cell to a PDL (hr_info record)
     */
    public function assignCell(Request $request, $id)
    {
        try {
            // Validate the request
            $validated = $request->validate([
                'cell_id' => 'required|integer|exists:no_of_cell,id'
            ]);

            // Find the hr_info record
            $hrInfo = HrInfo::findOrFail($id);

            // Assign the new cell
            $hrInfo->cell_id = $validated['cell_id'];
            $hrInfo->save();

            // Note: current_occupancy is now calculated dynamically via withCount('hrInfos')
            // No need to manually increment/decrement

            return response()->json([
                'success' => true,
                'message' => 'Cell assigned successfully',
                'data' => $hrInfo
            ], 200);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to assign cell',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update final remarks for a PDL (hr_info record)
     */
    public function updateRemarks(Request $request, $id)
    {
        try {
            // Validate the request
            $validated = $request->validate([
                'final_remarks' => 'required|string|in:Release,Transfer,Death',
                'archive_previous' => 'nullable|string',
                'unassign_cell' => 'nullable|boolean'
            ]);

            // Find the hr_info record
            $hrInfo = HrInfo::findOrFail($id);

            // Update the final remarks
            $hrInfo->final_remarks = $validated['final_remarks'];
            
            // Set cell_id to null when unassigning cell (archiving)
            if (isset($validated['unassign_cell']) && $validated['unassign_cell'] === true) {
                $hrInfo->cell_id = null;
            }
            
            $hrInfo->save();

            return response()->json([
                'success' => true,
                'message' => 'Final remarks updated successfully and PDL unassigned from cell',
                'data' => $hrInfo
            ], 200);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update final remarks',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // Add similar CRUD for each related model as needed
}
