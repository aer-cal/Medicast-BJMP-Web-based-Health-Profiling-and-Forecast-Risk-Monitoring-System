<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use App\Models\HrInfo;
use App\Models\HrFinalRemarks;
use App\Models\HrAMedicalHistory;
use App\Models\HrADrugsHistory;
use App\Models\HrAPsychiatricHistory;
use App\Models\HrBPhysicalExamination;
use App\Models\HrCTbScreening;
use App\Models\HrCTbConclusion;
use App\Models\HrPresentHealthCondition;

class HrInfoController extends Controller
{
    /**
     * Categorize blood pressure based on systolic/diastolic values
     * Format: "systolic/diastolic" (e.g., "120/80")
     * 
     * @param string $bp Blood pressure string
     * @return string Category: 'Normal', 'Low', or 'High'
     */
    private function categorizeBP($bp)
    {
        if (!$bp || strpos($bp, '/') === false) {
            return null;
        }

        $parts = explode('/', $bp);
        if (count($parts) !== 2) {
            return null;
        }

        $systolic = (int)trim($parts[0]);
        $diastolic = (int)trim($parts[1]);

        // Normal: Systolic 90-120 AND Diastolic 60-80
        if ($systolic >= 90 && $systolic <= 120 && $diastolic >= 60 && $diastolic <= 80) {
            return 'Normal';
        }
        // High: Systolic > 120 OR Diastolic > 80
        elseif ($systolic > 120 || $diastolic > 80) {
            return 'High';
        }
        // Low: Systolic < 90 OR Diastolic < 60
        else {
            return 'Low';
        }
    }

    // CRUD for hr_info
    public function index() {
        $hrInfos = HrInfo::with(['nurseCreated', 'nurseUpdated'])->get();
        return response()->json($hrInfos);
    }
    public function show($id) {
        $hrInfo = HrInfo::with(['cell', 'nurseCreated', 'nurseUpdated'])->findOrFail($id);
        
        // Fetch related data
        $medicalHistory = HrAMedicalHistory::where('hr_info_id', $id)->first();
        $drugsHistory = HrADrugsHistory::where('hr_info_id', $id)->first();
        $psychiatricHistory = HrAPsychiatricHistory::where('hr_info_id', $id)->first();
        $physicalExamination = HrBPhysicalExamination::where('hr_info_id', $id)->first();
        $tbScreening = HrCTbScreening::where('hr_info_id', $id)->first();
        $tbConclusion = HrCTbConclusion::where('hr_info_id', $id)->first();
        $presentHealthConditions = HrPresentHealthCondition::where('hr_info_id', $id)->get();
        
        // Add related data to the response
        $hrInfo->hr_a_medical_history = $medicalHistory;
        $hrInfo->hr_a_drugs_history = $drugsHistory;
        $hrInfo->hr_a_psychiatric_history = $psychiatricHistory;
        $hrInfo->hr_b_physical_examination = $physicalExamination;
        $hrInfo->hr_c_tb_screening = $tbScreening;
        $hrInfo->hr_c_tb_conclusion = $tbConclusion;
        $hrInfo->hr_present_health_conditions = $presentHealthConditions;
        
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
                'photo_of_pdl' => 'nullable|string|max:5242880',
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
                'nurse_created' => 'nullable|integer|exists:account,id',
            ]);
            
            // Set default values for required fields if not provided
            if (!isset($validatedData['sex'])) {
                $validatedData['sex'] = 'Not Specified';
            }
            
            // Handle image upload
            if (isset($validatedData['photo_of_pdl'])) {
                if (preg_match('/^data:image\/(jpeg|jpg|png|gif|webp);base64,/', $validatedData['photo_of_pdl'], $matches)) {
                    try {
                        // Extract the base64 data
                        $imageData = substr($validatedData['photo_of_pdl'], strpos($validatedData['photo_of_pdl'], ',') + 1);
                        $imageData = base64_decode($imageData);
                        
                        if ($imageData === false) {
                            throw new \Exception('Failed to decode base64 image data');
                        }

                        // Verify the decoded data is actually a valid image
                        $imageInfo = @getimagesizefromstring($imageData);
                        if ($imageInfo === false) {
                            throw new \Exception('Uploaded data is not a valid image');
                        }

                        // Check decoded file size (max 5MB)
                        if (strlen($imageData) > 5 * 1024 * 1024) {
                            throw new \Exception('Image file size exceeds 5MB limit');
                        }
                        
                        // Generate unique filename with correct extension
                        $ext = $matches[1] === 'jpeg' ? 'jpg' : $matches[1];
                        $filename = 'pdl_' . time() . '_' . uniqid() . '.' . $ext;
                        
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
                // If it's an existing file path (from copy mode), copy the file to a new one
                else if (is_string($validatedData['photo_of_pdl']) && str_starts_with($validatedData['photo_of_pdl'], 'pdl_photos/')) {
                    try {
                        $sourcePath = $validatedData['photo_of_pdl'];
                        if (Storage::disk('public')->exists($sourcePath)) {
                            // Copy to a new filename so each record has its own file
                            $newFilename = 'pdl_' . time() . '_' . uniqid() . '.png';
                            Storage::disk('public')->copy($sourcePath, 'pdl_photos/' . $newFilename);
                            $validatedData['photo_of_pdl'] = 'pdl_photos/' . $newFilename;
                        }
                        // If source file doesn't exist, keep the path as-is (might be migrated data)
                    } catch (\Exception $e) {
                        Log::error('Failed to copy photo for new record: ' . $e->getMessage());
                        // Keep the original path reference
                    }
                }
                // Any other string value that's not base64 or a valid path - set to null
                else if (is_string($validatedData['photo_of_pdl']) && !empty($validatedData['photo_of_pdl'])) {
                    Log::warning('Unexpected photo_of_pdl value in store: ' . substr($validatedData['photo_of_pdl'], 0, 100));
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
                'photo_of_pdl' => 'nullable|string|max:5242880',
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
                'cell_id' => 'nullable|integer',
                'nurse_updated' => 'nullable|integer|exists:account,id',
            ]);
            
            // Handle image upload if present
            $oldPhotoToDelete = null; // Track old photo for deletion AFTER successful DB update
            if (isset($validatedData['photo_of_pdl'])) {
                // If it's a base64 image, process it
                if (preg_match('/^data:image\/(jpeg|jpg|png|gif|webp);base64,/', $validatedData['photo_of_pdl'], $matches)) {
                    try {
                        // Extract the base64 data
                        $imageData = substr($validatedData['photo_of_pdl'], strpos($validatedData['photo_of_pdl'], ',') + 1);
                        $imageData = base64_decode($imageData);
                        
                        if ($imageData === false) {
                            throw new \Exception('Failed to decode base64 image data');
                        }

                        // Verify the decoded data is actually a valid image
                        $imageInfo = @getimagesizefromstring($imageData);
                        if ($imageInfo === false) {
                            throw new \Exception('Uploaded data is not a valid image');
                        }

                        // Check decoded file size (max 5MB)
                        if (strlen($imageData) > 5 * 1024 * 1024) {
                            throw new \Exception('Image file size exceeds 5MB limit');
                        }
                        
                        // Generate unique filename with correct extension
                        $ext = $matches[1] === 'jpeg' ? 'jpg' : $matches[1];
                        $filename = 'pdl_' . time() . '_' . uniqid() . '.' . $ext;
                        
                        // Store the new file first (before deleting old)
                        if (!Storage::disk('public')->put('pdl_photos/' . $filename, $imageData)) {
                            throw new \Exception('Failed to save image file');
                        }
                        
                        // Mark old photo for deletion after successful DB update
                        if ($hrInfo->photo_of_pdl && $hrInfo->photo_of_pdl !== 'pdl_photos/' . $filename) {
                            $oldPhotoToDelete = $hrInfo->photo_of_pdl;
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
                    // Keep the existing photo - no need to update
                    unset($validatedData['photo_of_pdl']);
                }
                // If it's null or empty, clear the photo
                else if (empty($validatedData['photo_of_pdl'])) {
                    // Mark old photo for deletion after successful DB update
                    if ($hrInfo->photo_of_pdl) {
                        $oldPhotoToDelete = $hrInfo->photo_of_pdl;
                    }
                    $validatedData['photo_of_pdl'] = null;
                }
                // Unexpected value (not base64, not same path, not empty) - ignore it
                else {
                    Log::warning('Unexpected photo_of_pdl value during update: ' . substr($validatedData['photo_of_pdl'], 0, 100));
                    unset($validatedData['photo_of_pdl']);
                }
            }
            
            // Convert empty strings to null for nullable fields
            foreach ($validatedData as $key => $value) {
                if ($value === '' && $key !== 'sex') { // Keep 'sex' as required field
                    $validatedData[$key] = null;
                }
            }
            
            $hrInfo->update($validatedData);
            
            // Delete old photo AFTER successful DB update to prevent orphaned files
            if ($oldPhotoToDelete && Storage::disk('public')->exists($oldPhotoToDelete)) {
                Storage::disk('public')->delete($oldPhotoToDelete);
            }
            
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
        
        // Delete photo file if exists
        if ($hrInfo->photo_of_pdl && Storage::disk('public')->exists($hrInfo->photo_of_pdl)) {
            Storage::disk('public')->delete($hrInfo->photo_of_pdl);
        }
        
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

        $results = HrInfo::with(['cell', 'presentHealthConditions'])
            ->whereHas('presentHealthConditions', function ($query) use ($healthCondition) {
                $query->where('present_health_condition', $healthCondition);
            })
            ->get();

        return response()->json($results);
    }

    /**
     * Search by BMI range
     */
    public function searchByBmiRange(Request $request)
    {
        $min = $request->query('min');
        $max = $request->query('max');

        if (($min === null || $min === '') && ($max === null || $max === '')) {
            return response()->json(['error' => 'Provide min or max BMI'], 400);
        }

        $query = HrInfo::with(['cell', 'physicalExamination'])
            ->whereHas('physicalExamination', function ($q) use ($min, $max) {
                if ($min !== null && $min !== '') {
                    $q->where('bmi', '>=', (float)$min);
                }
                if ($max !== null && $max !== '') {
                    $q->where('bmi', '<=', (float)$max);
                }
            });

        return response()->json($query->get());
    }

    /**
     * Search by age range (calculated from date_of_birth)
     */
    public function searchByAgeRange(Request $request)
    {
        $minAge = $request->query('min');
        $maxAge = $request->query('max');

        if (($minAge === null || $minAge === '') && ($maxAge === null || $maxAge === '')) {
            return response()->json(['error' => 'Provide min or max age'], 400);
        }

        $minAge = $minAge !== null && $minAge !== '' ? (int)$minAge : null;
        $maxAge = $maxAge !== null && $maxAge !== '' ? (int)$maxAge : null;

        // Get all records with cell relation
        $records = HrInfo::with('cell')->get();

        // Filter by age (calculated from date_of_birth)
        $results = $records->filter(function ($record) use ($minAge, $maxAge) {
            if (!$record->date_of_birth) {
                return false;
            }

            $birthDate = new \DateTime($record->date_of_birth);
            $today = new \DateTime();
            $age = $today->diff($birthDate)->y;

            $meetsMin = $minAge === null || $age >= $minAge;
            $meetsMax = $maxAge === null || $age <= $maxAge;

            return $meetsMin && $meetsMax;
        })->values();

        return response()->json($results);
    }

    /**
     * Search by blood pressure category
     */
    public function searchByBloodPressure(Request $request)
    {
        $category = $request->query('category');

        if (!$category) {
            return response()->json(['error' => 'Provide blood pressure category'], 400);
        }

        // Get all records with physical examination data
        $records = HrInfo::with(['cell', 'physicalExamination'])->get();

        // Filter by blood pressure category
        $results = $records->filter(function ($record) use ($category) {
            if (!$record->physicalExamination || !$record->physicalExamination->bp) {
                return false;
            }

            $bp = $record->physicalExamination->bp;
            $bpCategory = $this->categorizeBP($bp);

            return $bpCategory === $category;
        })->values();

        return response()->json($results);
    }

    /**
     * Get blood pressure category for a specific BP reading
     * Endpoint: GET /api/hr-info/bp-category?bp=120/80
     */
    public function getBPCategory(Request $request)
    {
        $bp = $request->query('bp');

        if (!$bp) {
            return response()->json(['error' => 'Provide blood pressure value'], 400);
        }

        $category = $this->categorizeBP($bp);

        if (!$category) {
            return response()->json(['error' => 'Invalid blood pressure format'], 400);
        }

        return response()->json([
            'bp' => $bp,
            'category' => $category
        ]);
    }

    /**
     * Search by drug history
     */
    public function searchByDrugHistory(Request $request)
    {
        $hasHistory = $request->query('hasHistory');

        if ($hasHistory === null || $hasHistory === '') {
            return response()->json(['error' => 'Provide hasHistory value (yes or no)'], 400);
        }

        $results = HrInfo::with(['cell', 'drugsHistory'])
            ->whereHas('drugsHistory', function ($q) use ($hasHistory) {
                if ($hasHistory === 'yes') {
                    $q->where('use_drugs', 1);
                } else {
                    $q->where('use_drugs', 0);
                }
            })
            ->get();

        return response()->json($results);
    }

    /**
     * Search by smoking history
     */
    public function searchBySmokingHistory(Request $request)
    {
        $hasHistory = $request->query('hasHistory');

        if ($hasHistory === null || $hasHistory === '') {
            return response()->json(['error' => 'Provide hasHistory value (yes or no)'], 400);
        }

        $results = HrInfo::with(['cell', 'drugsHistory'])
            ->whereHas('drugsHistory', function ($q) use ($hasHistory) {
                if ($hasHistory === 'yes') {
                    $q->where('smoking', 1);
                } else {
                    $q->where('smoking', 0);
                }
            })
            ->get();

        return response()->json($results);
    }

    /**
     * Search by alcohol history
     */
    public function searchByAlcoholHistory(Request $request)
    {
        $hasHistory = $request->query('hasHistory');

        if ($hasHistory === null || $hasHistory === '') {
            return response()->json(['error' => 'Provide hasHistory value (yes or no)'], 400);
        }

        $results = HrInfo::with(['cell', 'drugsHistory'])
            ->whereHas('drugsHistory', function ($q) use ($hasHistory) {
                if ($hasHistory === 'yes') {
                    $q->where('alcohol_drinker', 1);
                } else {
                    $q->where('alcohol_drinker', 0);
                }
            })
            ->get();

        return response()->json($results);
    }

    /**
     * Search by sex
     */
    public function searchBySex(Request $request)
    {
        $sex = $request->query('sex');

        if (!$sex) {
            return response()->json(['error' => 'Provide sex value'], 400);
        }

        $results = HrInfo::with('cell')
            ->where('sex', $sex)
            ->get();

        return response()->json($results);
    }

    /**
     * Search by civil status
     */
    public function searchByCivilStatus(Request $request)
    {
        $civilStatus = $request->query('civilStatus');

        if (!$civilStatus) {
            return response()->json(['error' => 'Provide civil status value'], 400);
        }

        $results = HrInfo::with('cell')
            ->where('civil_status', $civilStatus)
            ->get();

        return response()->json($results);
    }

    /**
     * Search by educational attainment
     */
    public function searchByEducation(Request $request)
    {
        $education = $request->query('education');

        if (!$education) {
            return response()->json(['error' => 'Provide education value'], 400);
        }

        $results = HrInfo::with('cell')
            ->where('educ_attainment', $education)
            ->get();

        return response()->json($results);
    }

    /**
     * Search by Date of Commitment range
     */
    public function searchByDateOfCommitment(Request $request)
    {
        $dateFrom = $request->query('dateFrom');
        $dateTo = $request->query('dateTo');

        if (($dateFrom === null || $dateFrom === '') && ($dateTo === null || $dateTo === '')) {
            return response()->json(['error' => 'Provide dateFrom or dateTo'], 400);
        }

        $query = HrInfo::with('cell');

        if ($dateFrom && $dateTo) {
            $query->whereBetween('date_of_commitment', [$dateFrom, $dateTo]);
        } elseif ($dateFrom) {
            $query->where('date_of_commitment', '>=', $dateFrom);
        } else {
            $query->where('date_of_commitment', '<=', $dateTo);
        }

        return response()->json($query->get());
    }

    /**
     * Search by Blood Type (from hr_a_medical_history)
     */
    public function searchByBloodType(Request $request)
    {
        $bloodType = $request->query('bloodType');

        if ($bloodType === null || $bloodType === '') {
            return response()->json(['error' => 'Provide bloodType'], 400);
        }

        $results = HrInfo::with(['cell', 'medicalHistory'])
            ->whereHas('medicalHistory', function ($query) use ($bloodType) {
                $query->where('blood_type', $bloodType);
            })
            ->get();

        return response()->json($results);
    }

    /**
     * Search by Body Mark Type (from hr_body_markings)
     */
    public function searchByBodyMark(Request $request)
    {
        $markType = $request->query('markType');

        if ($markType === null || $markType === '') {
            return response()->json(['error' => 'Provide markType'], 400);
        }

        $normalized = strtolower($markType);

        $results = HrInfo::with(['cell', 'bodyMarkings'])
            ->whereHas('bodyMarkings', function ($query) use ($normalized) {
                $query->whereRaw('LOWER(mark_type) = ?', [$normalized]);
            })
            ->get();

        return response()->json($results);
    }

    /**
     * Search by Case
     */
    public function searchByCase(Request $request)
    {
        $case = $request->query('case');

        if ($case === null || $case === '') {
            return response()->json(['error' => 'Provide case'], 400);
        }

        $results = HrInfo::with('cell')
            ->where('case_', 'like', '%' . $case . '%')
            ->get();

        return response()->json($results);
    }

    /**
     * Search by address (place of birth - country, region, province, municipality)
     */
    public function searchByAddress(Request $request)
    {
        $country = $request->query('country');
        $region = $request->query('region');
        $province = $request->query('province');
        $municipality = $request->query('municipality');

        if (!$country && !$region && !$province && !$municipality) {
            return response()->json(['error' => 'Provide at least one address field'], 400);
        }

        $query = HrInfo::with('cell');

        if ($country) {
            $query->where('pob_country', 'like', '%' . $country . '%');
        }
        if ($region) {
            // Map region names to their codes for matching
            $regionMappings = [
                'REGION I (ILOCOS REGION)' => ['1', 'I', 'ILOCOS'],
                'REGION II (CAGAYAN VALLEY)' => ['2', 'II', 'CAGAYAN VALLEY'],
                'REGION III (CENTRAL LUZON)' => ['3', 'III', 'CENTRAL LUZON'],
                'REGION IV-A (CALABARZON)' => ['4-A', 'IV-A', 'CALABARZON'],
                'REGION IV-B (MIMAROPA)' => ['4-B', 'IV-B', 'MIMAROPA'],
                'REGION V (BICOL REGION)' => ['5', 'V', 'BICOL'],
                'REGION VI (WESTERN VISAYAS)' => ['6', 'VI', 'WESTERN VISAYAS'],
                'REGION VII (CENTRAL VISAYAS)' => ['7', 'VII', 'CENTRAL VISAYAS'],
                'REGION VIII (EASTERN VISAYAS)' => ['8', 'VIII', 'EASTERN VISAYAS'],
                'REGION IX (ZAMBOANGA PENINSULA)' => ['9', 'IX', 'ZAMBOANGA'],
                'REGION X (NORTHERN MINDANAO)' => ['10', 'X', 'NORTHERN MINDANAO'],
                'REGION XI (DAVAO REGION)' => ['11', 'XI', 'DAVAO'],
                'REGION XII (SOCCSKSARGEN)' => ['12', 'XII', 'SOCCSKSARGEN'],
                'REGION XIII (CARAGA)' => ['13', 'XIII', 'CARAGA'],
                'NATIONAL CAPITAL REGION (NCR)' => ['NCR', 'METRO MANILA', 'NATIONAL CAPITAL'],
                'CORDILLERA ADMINISTRATIVE REGION (CAR)' => ['CAR', 'CORDILLERA'],
                'BANGSAMORO AUTONOMOUS REGION IN MUSLIM MINDANAO (BARMM)' => ['BARMM', 'ARMM']
            ];

            // Find matching aliases for the selected region
            $searchTerms = [$region];
            foreach ($regionMappings as $fullName => $aliases) {
                if (stripos($fullName, $region) !== false || in_array($region, $aliases)) {
                    $searchTerms = array_merge($searchTerms, $aliases);
                    break;
                }
            }

            $query->where(function($q) use ($searchTerms) {
                foreach ($searchTerms as $term) {
                    $q->orWhere('pob_region', 'like', '%' . $term . '%');
                }
            });
        }
        if ($province) {
            $query->where('pob_province', 'like', '%' . $province . '%');
        }
        if ($municipality) {
            $query->where('pob_municipality', 'like', '%' . $municipality . '%');
        }

        $results = $query->get();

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
                'final_remarks_date' => 'nullable|date',
                'archive_previous' => 'nullable|string',
                'unassign_cell' => 'nullable|boolean'
            ]);

            // Find the hr_info record
            $hrInfo = HrInfo::findOrFail($id);

            // Create or update the final remarks in hr_final_remarks table
            HrFinalRemarks::updateOrCreate(
                ['hr_info_id' => $id],
                [
                    'final_remarks' => $validated['final_remarks'],
                    'final_remarks_date' => $validated['final_remarks_date'] ?? null,
                ]
            );
            
            // Set cell_id to null when unassigning cell (archiving)
            if (isset($validated['unassign_cell']) && $validated['unassign_cell'] === true) {
                $hrInfo->cell_id = null;
                $hrInfo->save();
            }

            // Reload the relationship
            $hrInfo->load('hrFinalRemarks');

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

    public function clearRemarks($id)
    {
        try {
            // Find the hr_info record
            $hrInfo = HrInfo::findOrFail($id);

            // Delete the final remarks from hr_final_remarks table
            HrFinalRemarks::where('hr_info_id', $id)->delete();

            // Reload the relationship
            $hrInfo->load('hrFinalRemarks');

            return response()->json([
                'success' => true,
                'message' => 'Final remarks cleared successfully and PDL unarchived',
                'data' => $hrInfo
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to clear final remarks',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Search by final remarks with optional name and date filters
     */
    /**
     * Search by TB Conclusion Recommendation
     */
    public function searchByRecommendation(Request $request)
    {
        $recommendation = $request->query('recommendation');

        if ($recommendation === null || $recommendation === '') {
            return response()->json(['error' => 'Provide recommendation value'], 400);
        }

        $normalized = strtolower($recommendation);

        $results = HrInfo::with(['cell', 'tbConclusion'])
            
            ->whereHas('tbConclusion', function ($query) use ($normalized) {
                $query->whereRaw('LOWER(recommendation) = ?', [$normalized]);
            })
            ->get();

        return response()->json($results);
    }

    public function searchByFinalRemarks(Request $request)
    {
        $query = HrInfo::with('cell')->whereHas('hrFinalRemarks');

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

        // Single date filter
        if ($request->has('remarksDate') && $request->remarksDate) {
            $query->whereHas('hrFinalRemarks', function ($q) use ($request) {
                $q->whereDate('final_remarks_date', $request->remarksDate);
            });
        }

        // Date range filter
        if ($request->has('startDate') && $request->startDate) {
            $query->whereHas('hrFinalRemarks', function ($q) use ($request) {
                $q->whereDate('final_remarks_date', '>=', $request->startDate);
            });
        }

        if ($request->has('endDate') && $request->endDate) {
            $query->whereHas('hrFinalRemarks', function ($q) use ($request) {
                $q->whereDate('final_remarks_date', '<=', $request->endDate);
            });
        }

        $results = $query->get();

        return response()->json($results);
    }

    /**
     * Get all final remarks for activity logs
     */
    public function getFinalRemarksLogs()
    {
        $remarks = HrFinalRemarks::with(['hrInfo' => function ($query) {
            $query->without('hrFinalRemarks')->with(['nurseCreated', 'nurseUpdated']);
        }])->orderBy('created_at', 'desc')->get();

        return response()->json($remarks);
    }

    // Add similar CRUD for each related model as needed
}
