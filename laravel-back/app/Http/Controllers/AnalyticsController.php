<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\HrInfo;
use App\Models\JbrInfo;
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
            $totalPopulation = JbrInfo::count();
            $healthRecords = HrInfo::whereNotNull('date_of_commitment')->count();
            $dailyBookings = JbrInfo::whereDate('created_at', Carbon::today())->count();
            
            // Calculate capacity utilization (assuming 850 total capacity)
            $totalCapacity = 850;
            $capacityUtilization = ($totalPopulation / $totalCapacity) * 100;
            
            // Calculate trends (comparing to previous period)
            $previousPopulation = JbrInfo::whereDate('created_at', '<', Carbon::now()->subDays(7))->count();
            $populationTrend = $previousPopulation > 0 ? (($totalPopulation - $previousPopulation) / $previousPopulation) * 100 : 0;
            
            $previousHealthRecords = HrInfo::whereNotNull('date_of_commitment')
                ->whereDate('created_at', '<', Carbon::now()->subDays(7))
                ->count();
            $healthRecordsTrend = $previousHealthRecords > 0 ? (($healthRecords - $previousHealthRecords) / $previousHealthRecords) * 100 : 0;
            
            $previousDailyBookings = JbrInfo::whereDate('created_at', Carbon::yesterday())->count();
            $dailyBookingsTrend = $previousDailyBookings > 0 ? (($dailyBookings - $previousDailyBookings) / $previousDailyBookings) * 100 : 0;

            return response()->json([
                'totalPopulation' => [
                    'value' => $totalPopulation,
                    'trend' => round($populationTrend, 1),
                    'trendDirection' => $populationTrend >= 0 ? 'positive' : 'negative'
                ],
                'healthRecords' => [
                    'value' => $healthRecords,
                    'trend' => round($healthRecordsTrend, 1),
                    'trendDirection' => $healthRecordsTrend >= 0 ? 'positive' : 'negative'
                ],
                'capacityUtilization' => [
                    'value' => round($capacityUtilization, 1),
                    'current' => $totalPopulation,
                    'total' => $totalCapacity,
                    'trend' => 0.0,
                    'trendDirection' => 'neutral'
                ],
                'dailyBookings' => [
                    'value' => $dailyBookings,
                    'trend' => round($dailyBookingsTrend, 1),
                    'trendDirection' => $dailyBookingsTrend >= 0 ? 'positive' : 'negative'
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
                $count = JbrInfo::whereDate('created_at', '<=', $date)->count();
                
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
            // Age distribution - using jbr_info table
            $ageGroups = JbrInfo::select(
                DB::raw('
                    CASE 
                        WHEN age BETWEEN 18 AND 25 THEN "18-25"
                        WHEN age BETWEEN 26 AND 35 THEN "26-35"
                        WHEN age BETWEEN 36 AND 45 THEN "36-45"
                        WHEN age >= 46 THEN "46+"
                        ELSE "Unknown"
                    END as age_group
                '),
                DB::raw('COUNT(*) as count')
            )
            ->whereNotNull('age')
            ->groupBy('age_group')
            ->get();

            // Gender distribution - using jbr_info table
            $genderDistribution = JbrInfo::select('sex', DB::raw('COUNT(*) as count'))
                ->whereIn('sex', ['Male', 'Female', 'M', 'F'])
                ->groupBy('sex')
                ->get();

            // Normalize gender data
            $male = $genderDistribution->where('sex', 'Male')->first()->count ?? 0;
            $male += $genderDistribution->where('sex', 'M')->first()->count ?? 0;
            
            $female = $genderDistribution->where('sex', 'Female')->first()->count ?? 0;
            $female += $genderDistribution->where('sex', 'F')->first()->count ?? 0;

            $total = $male + $female;

            return response()->json([
                'ageGroups' => $ageGroups->map(function ($group) use ($total) {
                    return [
                        'label' => $group->age_group,
                        'count' => $group->count,
                        'percentage' => $total > 0 ? round(($group->count / $total) * 100, 1) : 0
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

            // Recent bookings from JbrInfo
            $recentBookings = JbrInfo::with(['arrestInfo'])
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
            // Get gender distribution for facility layout - using jbr_info table
            $maleCount = JbrInfo::whereIn('sex', ['Male', 'M'])->count();
            $femaleCount = JbrInfo::whereIn('sex', ['Female', 'F'])->count();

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
     * Get age distribution data from jbr_info table
     */
    public function getAgeDistribution()
    {
        try {
            $ageGroups = JbrInfo::select(
                DB::raw('
                    CASE 
                        WHEN age BETWEEN 18 AND 25 THEN "18-25"
                        WHEN age BETWEEN 26 AND 35 THEN "26-35"
                        WHEN age BETWEEN 36 AND 45 THEN "36-45"
                        WHEN age >= 46 THEN "46+"
                        ELSE "Unknown"
                    END as age_group
                '),
                DB::raw('COUNT(*) as count')
            )
            ->whereNotNull('age')
            ->groupBy('age_group')
            ->orderByRaw('
                CASE age_group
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
                    'youngestGroup' => $distributionData->where('label', '18-25')->first(),
                    'largestGroup' => $distributionData->sortByDesc('count')->first(),
                    'averageAge' => $this->calculateAverageAge()
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to fetch age distribution'], 500);
        }
    }

    /**
     * Get gender distribution data from jbr_info table
     */
    public function getGenderDistribution()
    {
        try {
            $genderData = JbrInfo::select('sex', DB::raw('COUNT(*) as count'))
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
     * Calculate average age from jbr_info table
     */
    private function calculateAverageAge()
    {
        try {
            $averageAge = JbrInfo::whereNotNull('age')
                ->where('age', '>', 0)
                ->avg('age');
            
            return $averageAge ? round($averageAge, 1) : null;
        } catch (\Exception $e) {
            return null;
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