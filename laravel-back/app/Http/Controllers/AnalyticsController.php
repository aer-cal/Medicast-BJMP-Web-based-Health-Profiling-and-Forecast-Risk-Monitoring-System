<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\HrInfo;
use App\Models\HrCTbConclusion;
use App\Models\HealthConsult;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class AnalyticsController extends Controller
{
    /**
     * Get key performance indicators for the dashboard
     */
    public function getKpis()
    {
        try {
            // Health Records - count from hr_info table (exclude archived PDLs)
            $healthRecords = HrInfo::whereDoesntHave('hrFinalRemarks')->count();
            
            // Daily Consultation - count today's health consultations from hr_info table (using date_of_commitment)
            $dailyConsultation = HrInfo::whereDoesntHave('hrFinalRemarks')->whereDate('date_of_commitment', Carbon::today())->count();
            
            // General Dormitory - count from hr_c_tb_conclusion where recommendation = 'dorm' (exclude archived)
            $generalDormitory = HrCTbConclusion::where('recommendation', 'dorm')
                ->whereHas('hrInfo', fn($q) => $q->whereDoesntHave('hrFinalRemarks'))->count();
            
            // Isolation - count from hr_c_tb_conclusion where recommendation = 'isolated' (exclude archived)
            $isolation = HrCTbConclusion::where('recommendation', 'isolated')
                ->whereHas('hrInfo', fn($q) => $q->whereDoesntHave('hrFinalRemarks'))->count();
            
            // Hospital - count from hr_c_tb_conclusion where recommendation = 'hospitalized' (exclude archived)
            $hospital = HrCTbConclusion::where('recommendation', 'hospitalized')
                ->whereHas('hrInfo', fn($q) => $q->whereDoesntHave('hrFinalRemarks'))->count();
            
            // Calculate trends (comparing to previous period - 7 days ago)
            $previousHealthRecords = HrInfo::whereDoesntHave('hrFinalRemarks')->where('created_at', '<', Carbon::now()->subDays(7))->count();
            $healthRecordsTrend = $previousHealthRecords > 0 ? (($healthRecords - $previousHealthRecords) / $previousHealthRecords) * 100 : 0;
            
            $previousDailyConsultation = HrInfo::whereDoesntHave('hrFinalRemarks')->whereDate('date_of_commitment', Carbon::yesterday())->count();
            $dailyConsultationTrend = $previousDailyConsultation > 0 ? (($dailyConsultation - $previousDailyConsultation) / $previousDailyConsultation) * 100 : 0;
            
            $previousGeneralDormitory = HrCTbConclusion::where('recommendation', 'dorm')
                ->whereHas('hrInfo', fn($q) => $q->whereDoesntHave('hrFinalRemarks'))
                ->where('created_at', '<', Carbon::now()->subDays(7))
                ->count();
            $generalDormitoryTrend = $previousGeneralDormitory > 0 ? (($generalDormitory - $previousGeneralDormitory) / $previousGeneralDormitory) * 100 : 0;
            
            $previousIsolation = HrCTbConclusion::where('recommendation', 'isolated')
                ->whereHas('hrInfo', fn($q) => $q->whereDoesntHave('hrFinalRemarks'))
                ->where('created_at', '<', Carbon::now()->subDays(7))
                ->count();
            $isolationTrend = $previousIsolation > 0 ? (($isolation - $previousIsolation) / $previousIsolation) * 100 : 0;
            
            $previousHospital = HrCTbConclusion::where('recommendation', 'hospitalized')
                ->whereHas('hrInfo', fn($q) => $q->whereDoesntHave('hrFinalRemarks'))
                ->where('created_at', '<', Carbon::now()->subDays(7))
                ->count();
            $hospitalTrend = $previousHospital > 0 ? (($hospital - $previousHospital) / $previousHospital) * 100 : 0;

            return response()->json([
                'healthRecords' => [
                    'value' => $healthRecords,
                    'trend' => round($healthRecordsTrend, 1),
                    'trendDirection' => $healthRecordsTrend >= 0 ? 'positive' : 'negative'
                ],
                'dailyConsultation' => [
                    'value' => $dailyConsultation,
                    'trend' => round($dailyConsultationTrend, 1),
                    'trendDirection' => $dailyConsultationTrend >= 0 ? 'positive' : 'negative'
                ],
                'generalDormitory' => [
                    'value' => $generalDormitory,
                    'trend' => round($generalDormitoryTrend, 1),
                    'trendDirection' => $generalDormitoryTrend >= 0 ? 'positive' : 'negative'
                ],
                'isolation' => [
                    'value' => $isolation,
                    'trend' => round($isolationTrend, 1),
                    'trendDirection' => $isolationTrend >= 0 ? 'positive' : 'negative'
                ],
                'hospital' => [
                    'value' => $hospital,
                    'trend' => round($hospitalTrend, 1),
                    'trendDirection' => $hospitalTrend >= 0 ? 'positive' : 'negative'
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to fetch KPIs'], 500);
        }
    }

    /**
     * Get population trends data for charts
     */
    public function getPopulationTrends(Request $request)
    {
        try {
            $period = $request->get('period', '7d');
            
            $days = match($period) {
                '30d' => 30,
                '90d' => 90,
                '1y' => 365,
                default => 7
            };

            $startDate = Carbon::now()->subDays($days);
            
            $trends = [];
            for ($i = $days; $i >= 0; $i--) {
                $date = Carbon::now()->subDays($i);
                $count = HrInfo::whereDoesntHave('hrFinalRemarks')->whereDate('created_at', '<=', $date)->count();
                
                $trends[] = [
                    'date' => $date->format('Y-m-d'),
                    'value' => $count,
                    'projected' => $i < 3 // Mark last 3 days as projected for demo
                ];
            }

            return response()->json(['trends' => $trends]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to fetch population trends'], 500);
        }
    }

    /**
     * Get demographics data (age and gender distribution)
     */
    public function getDemographics()
    {
        try {
            // Age distribution - calculated from date_of_birth using proper SQL
            // Use CAST to ensure proper numeric comparison and filter out invalid dates
            $ageGroups = HrInfo::whereDoesntHave('hrFinalRemarks')
                ->where('date_of_birth', '!=', '0000-00-00')
                ->whereNotNull('date_of_birth')
                ->where('date_of_birth', '<=', DB::raw('CURDATE()'))  // Ensure birth date is not in future
                ->selectRaw('
                    CASE 
                        WHEN CAST(TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) AS SIGNED) BETWEEN 0 AND 17 THEN "0-17"
                        WHEN CAST(TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) AS SIGNED) BETWEEN 18 AND 25 THEN "18-25"
                        WHEN CAST(TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) AS SIGNED) BETWEEN 26 AND 35 THEN "26-35"
                        WHEN CAST(TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) AS SIGNED) BETWEEN 36 AND 45 THEN "36-45"
                        WHEN CAST(TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) AS SIGNED) >= 46 THEN "46+"
                        ELSE "Unknown"
                    END as age_group, COUNT(*) as count
                ')
                ->groupByRaw('
                    CASE 
                        WHEN CAST(TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) AS SIGNED) BETWEEN 0 AND 17 THEN "0-17"
                        WHEN CAST(TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) AS SIGNED) BETWEEN 18 AND 25 THEN "18-25"
                        WHEN CAST(TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) AS SIGNED) BETWEEN 26 AND 35 THEN "26-35"
                        WHEN CAST(TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) AS SIGNED) BETWEEN 36 AND 45 THEN "36-45"
                        WHEN CAST(TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) AS SIGNED) >= 46 THEN "46+"
                        ELSE "Unknown"
                    END
                ')
                ->get();

            // Gender distribution - using hr_info table (exclude archived)
            $genderDistribution = HrInfo::whereDoesntHave('hrFinalRemarks')
                ->select('sex', DB::raw('COUNT(*) as count'))
                ->whereIn('sex', ['Male', 'Female', 'M', 'F'])
                ->groupBy('sex')
                ->get();

            // Normalize gender data
            $male = $genderDistribution->where('sex', 'Male')->first()->count ?? 0;
            $male += $genderDistribution->where('sex', 'M')->first()->count ?? 0;
            
            $female = $genderDistribution->where('sex', 'Female')->first()->count ?? 0;
            $female += $genderDistribution->where('sex', 'F')->first()->count ?? 0;

            $total = $male + $female;

            // Ensure all age groups always appear (even if count is 0)
            $allAgeGroups = ['0-17', '18-25', '26-35', '36-45', '46+'];  // Removed 'Unknown'
            $ageGroupMap = $ageGroups->keyBy('age_group');
            $ageTotal = $ageGroups->sum('count');

            return response()->json([
                'ageGroups' => collect($allAgeGroups)->map(function ($label) use ($ageGroupMap, $ageTotal) {
                    $count = $ageGroupMap->has($label) ? $ageGroupMap[$label]->count : 0;
                    return [
                        'label' => $label,
                        'count' => $count,
                        'percentage' => $ageTotal > 0 ? round(($count / $ageTotal) * 100, 1) : 0
                    ];
                }),
                'genderDistribution' => [
                    'male' => [
                        'count' => $male,
                        'percentage' => $total > 0 ? round(($male / $total) * 100) : 0
                    ],
                    'female' => [
                        'count' => $female,
                        'percentage' => $total > 0 ? round(($female / $total) * 100) : 0
                    ]
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to fetch demographics'], 500);
        }
    }

    /**
     * Get recent system activities timeline
     */
    public function getSystemActivities()
    {
        try {
            $activities = collect();

            // Recent bookings from HrInfo
            $recentBookings = HrInfo::with(['arrestInfo'])
                ->latest()
                ->limit(5)
                ->get()
                ->map(function ($booking) {
                    return [
                        'type' => 'New Booking',
                        'description' => ($booking->first_name ?? 'Unknown') . ' ' . ($booking->last_name ?? ''),
                        'details' => 'Case #' . ($booking->case_no ?? 'N/A'),
                        'time' => $booking->created_at,
                        'priority' => 'high'
                    ];
                });

            // Recent health records from HrInfo
            $recentHealth = HrInfo::whereNotNull('date_of_commitment')
                ->latest('updated_at')
                ->limit(3)
                ->get()
                ->map(function ($record) {
                    return [
                        'type' => 'Health Update',
                        'description' => 'Medical examination completed',
                        'details' => 'Patient: ' . ($record->first_name ?? 'Unknown') . ' ' . ($record->last_name ?? ''),
                        'time' => $record->updated_at,
                        'priority' => 'medium'
                    ];
                });

            // Combine and sort activities
            $activities = $recentBookings->concat($recentHealth)
                ->sortByDesc('time')
                ->take(10)
                ->values()
                ->map(function ($activity) {
                    return [
                        'type' => $activity['type'],
                        'description' => $activity['description'],
                        'details' => $activity['details'],
                        'time' => Carbon::parse($activity['time'])->diffForHumans(),
                        'priority' => $activity['priority']
                    ];
                });

            return response()->json(['activities' => $activities]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to fetch system activities'], 500);
        }
    }

    /**
     * Get facility analytics (capacity by blocks)
     */
    public function getFacilityAnalytics()
    {
        try {
            // Get gender distribution for facility layout - using hr_info table (exclude archived)
            $maleCount = HrInfo::whereDoesntHave('hrFinalRemarks')->whereIn('sex', ['Male', 'M'])->count();
            $femaleCount = HrInfo::whereDoesntHave('hrFinalRemarks')->whereIn('sex', ['Female', 'F'])->count();

            // Assumed capacities
            $maleCapacity = 650;
            $femaleCapacity = 200;
            $totalCapacity = $maleCapacity + $femaleCapacity;
            $totalOccupied = $maleCount + $femaleCount;

            return response()->json([
                'blocks' => [
                    'male' => [
                        'name' => 'Male Block',
                        'occupied' => $maleCount,
                        'capacity' => $maleCapacity,
                        'utilization' => round(($maleCount / $maleCapacity) * 100, 1)
                    ],
                    'female' => [
                        'name' => 'Female Block',
                        'occupied' => $femaleCount,
                        'capacity' => $femaleCapacity,
                        'utilization' => round(($femaleCount / $femaleCapacity) * 100, 1)
                    ]
                ],
                'overall' => [
                    'totalCapacity' => $totalCapacity,
                    'totalOccupied' => $totalOccupied,
                    'availableBeds' => $totalCapacity - $totalOccupied,
                    'utilizationRate' => round(($totalOccupied / $totalCapacity) * 100, 1),
                    'criticalThreshold' => 90
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to fetch facility analytics'], 500);
        }
    }

    /**
     * Get age distribution data calculated from date of birth
     */
    public function getAgeDistribution()
    {
        try {
            // Calculate age from date_of_birth and group by age ranges
            $ageGroups = HrInfo::select(
                DB::raw('
                    CASE 
                        WHEN TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) BETWEEN 0 AND 17 THEN "0-17"
                        WHEN TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) BETWEEN 18 AND 25 THEN "18-25"
                        WHEN TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) BETWEEN 26 AND 35 THEN "26-35"
                        WHEN TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) BETWEEN 36 AND 45 THEN "36-45"
                        WHEN TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE()) >= 46 THEN "46+"
                        ELSE "Unknown"
                    END as age_group
                '),
                DB::raw('COUNT(*) as count')
            )
            ->whereDoesntHave('hrFinalRemarks')
            ->whereNotNull('date_of_birth')
            ->where('date_of_birth', '!=', '0000-00-00')
            ->groupBy('age_group')
            ->orderByRaw('
                CASE age_group
                    WHEN "0-17" THEN 0
                    WHEN "18-25" THEN 1
                    WHEN "26-35" THEN 2
                    WHEN "36-45" THEN 3
                    WHEN "46+" THEN 4
                    ELSE 5
                END
            ')
            ->get();

            $totalCount = $ageGroups->sum('count');
            $maxCount = $ageGroups->max('count');

            $distributionData = $ageGroups->map(function ($group) use ($totalCount, $maxCount) {
                $percentage = $totalCount > 0 ? round(($group->count / $totalCount) * 100, 1) : 0;
                return [
                    'label' => $group->age_group,
                    'count' => $group->count,
                    'percentage' => $percentage,
                    'width' => $maxCount > 0 ? round(($group->count / $maxCount) * 100, 1) : 0 // For bar width calculation
                ];
            });

            return response()->json([
                'ageGroups' => $distributionData,
                'total' => $totalCount,
                'summary' => [
                    'youngestGroup' => $distributionData->where('label', '0-17')->first(),
                    'largestGroup' => $distributionData->sortByDesc('count')->first(),
                    'averageAge' => $this->calculateAverageAgeFromDOB()
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to fetch age distribution'], 500);
        }
    }

    /**
     * Get gender distribution data from hr_info table
     */
    public function getGenderDistribution()
    {
        try {
            $genderData = HrInfo::whereDoesntHave('hrFinalRemarks')
                ->select('sex', DB::raw('COUNT(*) as count'))
                ->whereNotNull('sex')
                ->groupBy('sex')
                ->get();

            // Normalize gender values (handle M/Male, F/Female variations)
            $maleCount = 0;
            $femaleCount = 0;
            $unknownCount = 0;

            foreach ($genderData as $record) {
                $sex = strtolower(trim($record->sex));
                if (in_array($sex, ['male', 'm'])) {
                    $maleCount += $record->count;
                } elseif (in_array($sex, ['female', 'f'])) {
                    $femaleCount += $record->count;
                } else {
                    $unknownCount += $record->count;
                }
            }

            $total = $maleCount + $femaleCount + $unknownCount;
            $malePercentage = $total > 0 ? round(($maleCount / $total) * 100, 1) : 0;
            $femalePercentage = $total > 0 ? round(($femaleCount / $total) * 100, 1) : 0;

            return response()->json([
                'distribution' => [
                    'male' => [
                        'count' => $maleCount,
                        'percentage' => $malePercentage,
                        'color' => '#3b82f6'
                    ],
                    'female' => [
                        'count' => $femaleCount,
                        'percentage' => $femalePercentage,
                        'color' => '#ef4444'
                    ],
                    'unknown' => [
                        'count' => $unknownCount,
                        'percentage' => $total > 0 ? round(($unknownCount / $total) * 100, 1) : 0,
                        'color' => '#6b7280'
                    ]
                ],
                'total' => $total,
                'summary' => [
                    'totalMale' => $maleCount,
                    'totalFemale' => $femaleCount,
                    'majorityGender' => $maleCount > $femaleCount ? 'male' : 'female',
                    'ratio' => $femaleCount > 0 ? round($maleCount / $femaleCount, 2) : null,
                    'diversity' => [
                        'maleRatio' => $malePercentage,
                        'femaleRatio' => $femalePercentage
                    ]
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to fetch gender distribution'], 500);
        }
    }

    /**
     * Calculate average age from date of birth in hr_info table
     */
    private function calculateAverageAge()
    {
        try {
            $averageAge = HrInfo::whereDoesntHave('hrFinalRemarks')
                ->whereNotNull('age')
                ->where('age', '>', 0)
                ->avg('age');
            
            return $averageAge ? round($averageAge, 1) : null;
        } catch (\Exception $e) {
            return null;
        }
    }

    /**
     * Calculate average age from date of birth field
     */
    private function calculateAverageAgeFromDOB()
    {
        try {
            $averageAge = HrInfo::whereDoesntHave('hrFinalRemarks')
                ->whereNotNull('date_of_birth')
                ->where('date_of_birth', '!=', '0000-00-00')
                ->selectRaw('AVG(TIMESTAMPDIFF(YEAR, date_of_birth, CURDATE())) as avg_age')
                ->value('avg_age');
            
            return $averageAge ? round($averageAge, 1) : null;
        } catch (\Exception $e) {
            return null;
        }
    }

    /**
     * Get total count of all health records in hr_info table
     */
    public function getHealthRecordsCount()
    {
        try {
            $totalRecords = HrInfo::whereDoesntHave('hrFinalRemarks')->count();
            
            // Get additional stats
            $todayRecords = HrInfo::whereDoesntHave('hrFinalRemarks')->whereDate('created_at', Carbon::today())->count();
            $thisWeekRecords = HrInfo::whereDoesntHave('hrFinalRemarks')->whereBetween('created_at', [
                Carbon::now()->startOfWeek(),
                Carbon::now()->endOfWeek()
            ])->count();
            $thisMonthRecords = HrInfo::whereDoesntHave('hrFinalRemarks')->whereBetween('created_at', [
                Carbon::now()->startOfMonth(),
                Carbon::now()->endOfMonth()
            ])->count();
            
            // Calculate growth trend (compared to last month)
            $lastMonthRecords = HrInfo::whereDoesntHave('hrFinalRemarks')->whereBetween('created_at', [
                Carbon::now()->subMonth()->startOfMonth(),
                Carbon::now()->subMonth()->endOfMonth()
            ])->count();
            
            $growthTrend = $lastMonthRecords > 0 ? 
                round((($thisMonthRecords - $lastMonthRecords) / $lastMonthRecords) * 100, 1) : 0;

            return response()->json([
                'success' => true,
                'data' => [
                    'total' => $totalRecords,
                    'today' => $todayRecords,
                    'thisWeek' => $thisWeekRecords,
                    'thisMonth' => $thisMonthRecords,
                    'lastMonth' => $lastMonthRecords,
                    'growthTrend' => $growthTrend,
                    'trendDirection' => $growthTrend >= 0 ? 'positive' : 'negative'
                ],
                'message' => "Successfully retrieved health records count: {$totalRecords} total records"
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => 'Failed to fetch health records count',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get total count of general dormitory recommendations from hr_c_tb_conclusion table
     */
    public function getGeneralDormitoryCount()
    {
        try {
            $totalRecords = HrCTbConclusion::where('recommendation', 'dorm')
                ->whereHas('hrInfo', fn($q) => $q->whereDoesntHave('hrFinalRemarks'))->count();
            
            // Since this table doesn't have timestamps, we'll use simplified stats
            // We can join with hr_info table to get creation dates if needed
            $recentRecords = HrCTbConclusion::join('hr_info', 'hr_c_tb_conclusion.hr_info_id', '=', 'hr_info.id')
                ->where('hr_c_tb_conclusion.recommendation', 'dorm')
                ->whereNotExists(function ($query) {
                    $query->select(DB::raw(1))
                        ->from('hr_final_remarks')
                        ->whereColumn('hr_final_remarks.hr_info_id', 'hr_info.id');
                })
                ->whereDate('hr_info.created_at', '>=', Carbon::now()->subDays(30))
                ->count();

            return response()->json([
                'success' => true,
                'data' => [
                    'total' => $totalRecords,
                    'today' => 0, // Not available without timestamps in this table
                    'thisWeek' => 0, // Not available without timestamps in this table
                    'thisMonth' => $recentRecords,
                    'lastMonth' => 0, // Not available without timestamps in this table
                    'growthTrend' => 0, // Cannot calculate without historical data
                    'trendDirection' => 'neutral'
                ],
                'message' => "Successfully retrieved general dormitory count: {$totalRecords} total inmates"
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => 'Failed to fetch general dormitory count',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get total count of isolation recommendations from hr_c_tb_conclusion table
     */
    public function getIsolationCount()
    {
        try {
            $totalRecords = HrCTbConclusion::where('recommendation', 'isolated')
                ->whereHas('hrInfo', fn($q) => $q->whereDoesntHave('hrFinalRemarks'))->count();
            
            // Since this table doesn't have timestamps, we'll use simplified stats
            // We can join with hr_info table to get creation dates if needed
            $recentRecords = HrCTbConclusion::join('hr_info', 'hr_c_tb_conclusion.hr_info_id', '=', 'hr_info.id')
                ->where('hr_c_tb_conclusion.recommendation', 'isolated')
                ->whereNotExists(function ($query) {
                    $query->select(DB::raw(1))
                        ->from('hr_final_remarks')
                        ->whereColumn('hr_final_remarks.hr_info_id', 'hr_info.id');
                })
                ->whereDate('hr_info.created_at', '>=', Carbon::now()->subDays(30))
                ->count();

            return response()->json([
                'success' => true,
                'data' => [
                    'total' => $totalRecords,
                    'today' => 0, // Not available without timestamps in this table
                    'thisWeek' => 0, // Not available without timestamps in this table
                    'thisMonth' => $recentRecords,
                    'lastMonth' => 0, // Not available without timestamps in this table
                    'growthTrend' => 0, // Cannot calculate without historical data
                    'trendDirection' => 'neutral'
                ],
                'message' => "Successfully retrieved isolation count: {$totalRecords} total inmates in isolation"
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => 'Failed to fetch isolation count',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get total count of hospital recommendations from hr_c_tb_conclusion table
     */
    public function getHospitalCount()
    {
        try {
            $totalRecords = HrCTbConclusion::where('recommendation', 'hospitalized')
                ->whereHas('hrInfo', fn($q) => $q->whereDoesntHave('hrFinalRemarks'))->count();
            
            // Since this table doesn't have timestamps, we'll use simplified stats
            // We can join with hr_info table to get creation dates if needed
            $recentRecords = HrCTbConclusion::join('hr_info', 'hr_c_tb_conclusion.hr_info_id', '=', 'hr_info.id')
                ->where('hr_c_tb_conclusion.recommendation', 'hospitalized')
                ->whereNotExists(function ($query) {
                    $query->select(DB::raw(1))
                        ->from('hr_final_remarks')
                        ->whereColumn('hr_final_remarks.hr_info_id', 'hr_info.id');
                })
                ->whereDate('hr_info.created_at', '>=', Carbon::now()->subDays(30))
                ->count();

            return response()->json([
                'success' => true,
                'data' => [
                    'total' => $totalRecords,
                    'today' => 0, // Not available without timestamps in this table
                    'thisWeek' => 0, // Not available without timestamps in this table
                    'thisMonth' => $recentRecords,
                    'lastMonth' => 0, // Not available without timestamps in this table
                    'growthTrend' => 0, // Cannot calculate without historical data
                    'trendDirection' => 'neutral'
                ],
                'message' => "Successfully retrieved hospital count: {$totalRecords} total inmates in medical facility"
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => 'Failed to fetch hospital count',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get total count of unassigned PDLs (cell_id is NULL),
     * excluding records with hospitalized recommendation.
     */
    public function getUnassignedPdlsCount()
    {
        try {
            $query = HrInfo::whereNull('cell_id')
                ->whereDoesntHave('hrFinalRemarks')
                ->whereDoesntHave('tbConclusion', function ($q) {
                    $q->whereRaw('LOWER(TRIM(recommendation)) = ?', ['hospitalized']);
                });
            $totalRecords = $query->count();

            // Time based stats
            $todayRecords = (clone $query)->whereDate('created_at', Carbon::today())->count();
            $thisWeekRecords = (clone $query)->whereBetween('created_at', [
                Carbon::now()->startOfWeek(),
                Carbon::now()->endOfWeek()
            ])->count();
            $thisMonthRecords = (clone $query)->whereBetween('created_at', [
                Carbon::now()->startOfMonth(),
                Carbon::now()->endOfMonth()
            ])->count();
            $lastMonthRecords = (clone $query)->whereBetween('created_at', [
                Carbon::now()->subMonth()->startOfMonth(),
                Carbon::now()->subMonth()->endOfMonth()
            ])->count();

            $growthTrend = $lastMonthRecords > 0 ?
                round((($thisMonthRecords - $lastMonthRecords) / $lastMonthRecords) * 100, 1) : 0;

            return response()->json([
                'success' => true,
                'data' => [
                    'total' => $totalRecords,
                    'today' => $todayRecords,
                    'thisWeek' => $thisWeekRecords,
                    'thisMonth' => $thisMonthRecords,
                    'lastMonth' => $lastMonthRecords,
                    'growthTrend' => $growthTrend,
                    'trendDirection' => $growthTrend >= 0 ? 'positive' : 'negative'
                ],
                'message' => "Successfully retrieved unassigned PDLs count: {$totalRecords} total unassigned"
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => 'Failed to fetch unassigned PDLs count',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get total count of all consultations in health_consult table
     */
    public function getDailyConsultationCount()
    {
        try {
            $totalRecords = HealthConsult::count();
            
            // Get additional stats with timestamps
            $todayRecords = HealthConsult::whereDate('created_at', Carbon::today())->count();
            $thisWeekRecords = HealthConsult::whereBetween('created_at', [
                Carbon::now()->startOfWeek(),
                Carbon::now()->endOfWeek()
            ])->count();
            $thisMonthRecords = HealthConsult::whereBetween('created_at', [
                Carbon::now()->startOfMonth(),
                Carbon::now()->endOfMonth()
            ])->count();
            
            // Calculate growth trend (compared to last month)
            $lastMonthRecords = HealthConsult::whereBetween('created_at', [
                Carbon::now()->subMonth()->startOfMonth(),
                Carbon::now()->subMonth()->endOfMonth()
            ])->count();
            
            $growthTrend = $lastMonthRecords > 0 ? 
                round((($thisMonthRecords - $lastMonthRecords) / $lastMonthRecords) * 100, 1) : 0;

            return response()->json([
                'success' => true,
                'data' => [
                    'total' => $totalRecords,
                    'today' => $todayRecords,
                    'thisWeek' => $thisWeekRecords,
                    'thisMonth' => $thisMonthRecords,
                    'lastMonth' => $lastMonthRecords,
                    'growthTrend' => $growthTrend,
                    'trendDirection' => $growthTrend >= 0 ? 'positive' : 'negative'
                ],
                'message' => "Successfully retrieved daily consultation count: {$totalRecords} total consultations"
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => 'Failed to fetch daily consultation count',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get cell distribution data showing all cells and their inmate counts
     */
    public function getCellDistribution()
    {
        try {
            $cells = DB::table('no_of_cell')
                ->leftJoin('hr_info', function ($join) {
                    $join->on('no_of_cell.id', '=', 'hr_info.cell_id')
                         ->whereNotExists(function ($query) {
                             $query->select(DB::raw(1))
                                 ->from('hr_final_remarks')
                                 ->whereColumn('hr_final_remarks.hr_info_id', 'hr_info.id');
                         });
                })
                ->select(
                    'no_of_cell.id',
                    'no_of_cell.type_of_cell',
                    'no_of_cell.cell_no',
                    DB::raw('CAST(no_of_cell.capacity AS UNSIGNED) as capacity'),
                    DB::raw('COUNT(hr_info.id) as current_occupancy')
                )
                ->groupBy('no_of_cell.id', 'no_of_cell.type_of_cell', 'no_of_cell.cell_no', 'no_of_cell.capacity')
                ->orderBy('no_of_cell.type_of_cell')
                ->orderBy('no_of_cell.cell_no')
                ->get();

            $totalCells = $cells->count();
            $totalCapacity = $cells->sum('capacity');
            $totalOccupancy = $cells->sum('current_occupancy');
            $occupancyRate = $totalCapacity > 0 ? round(($totalOccupancy / $totalCapacity) * 100, 1) : 0;

            // Group cells by type
            $cellsByType = $cells->groupBy('type_of_cell')->map(function ($typeCells, $type) {
                $typeCapacity = $typeCells->sum('capacity');
                $typeOccupancy = $typeCells->sum('current_occupancy');
                return [
                    'type' => $type,
                    'count' => $typeCells->count(),
                    'capacity' => $typeCapacity,
                    'occupancy' => $typeOccupancy,
                    'occupancyRate' => $typeCapacity > 0 ? round(($typeOccupancy / $typeCapacity) * 100, 1) : 0,
                    'cells' => $typeCells->map(function ($cell) {
                        return [
                            'id' => $cell->id,
                            'cellNo' => $cell->cell_no,
                            'capacity' => $cell->capacity,
                            'occupancy' => $cell->current_occupancy,
                            'occupancyRate' => $cell->capacity > 0 ? round(($cell->current_occupancy / $cell->capacity) * 100, 1) : 0,
                            'status' => $cell->current_occupancy >= $cell->capacity ? 'full' : 
                                       ($cell->current_occupancy / $cell->capacity >= 0.8 ? 'near_full' : 'available')
                        ];
                    })->values()
                ];
            })->values();

            return response()->json([
                'success' => true,
                'data' => [
                    'summary' => [
                        'totalCells' => $totalCells,
                        'totalCapacity' => $totalCapacity,
                        'totalOccupancy' => $totalOccupancy,
                        'occupancyRate' => $occupancyRate,
                        'availableSpace' => $totalCapacity - $totalOccupancy
                    ],
                    'cellsByType' => $cellsByType,
                    'allCells' => $cells->map(function ($cell) {
                        return [
                            'id' => $cell->id,
                            'type' => $cell->type_of_cell,
                            'cellNo' => $cell->cell_no,
                            'capacity' => $cell->capacity,
                            'occupancy' => $cell->current_occupancy,
                            'occupancyRate' => $cell->capacity > 0 ? round(($cell->current_occupancy / $cell->capacity) * 100, 1) : 0,
                            'status' => $cell->current_occupancy >= $cell->capacity ? 'full' : 
                                       ($cell->current_occupancy / $cell->capacity >= 0.8 ? 'near_full' : 'available')
                        ];
                    })->values()
                ],
                'message' => "Successfully retrieved cell distribution data: {$totalCells} cells with {$totalOccupancy}/{$totalCapacity} occupancy"
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => 'Failed to fetch cell distribution',
                'message' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get comprehensive dashboard data in one request
     */
    public function getDashboardData()
    {
        try {
            return response()->json([
                'kpis' => $this->getKpis()->getData(),
                'demographics' => $this->getDemographics()->getData(),
                'activities' => $this->getSystemActivities()->getData(),
                'facility' => $this->getFacilityAnalytics()->getData()
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to fetch dashboard data'], 500);
        }
    }
}