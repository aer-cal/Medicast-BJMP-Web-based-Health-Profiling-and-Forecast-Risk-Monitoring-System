<?php

namespace App\Services;

use App\Models\HrInfo;
use App\Models\HrCTbConclusion;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class AnalyticsService
{
    /**
     * Calculate population statistics
     */
    public function getPopulationStats()
    {
        $total = HrInfo::count();
        $male = HrInfo::whereIn('sex', ['Male', 'M'])->count();
        $female = HrInfo::whereIn('sex', ['Female', 'F'])->count();
        
        return [
            'total' => $total,
            'male' => $male,
            'female' => $female
        ];
    }

    /**
     * Calculate trends compared to previous period
     */
    public function calculateTrend($current, $previous)
    {
        if ($previous == 0) {
            return $current > 0 ? 100 : 0;
        }
        
        return (($current - $previous) / $previous) * 100;
    }

    /**
     * Get age group distribution calculated from date_of_birth
     */
    public function getAgeDistribution()
    {
        return HrInfo::select(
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
        ->whereNotNull('date_of_birth')
        ->where('date_of_birth', '!=', '0000-00-00')
        ->groupBy('age_group')
        ->get();
    }

    /**
     * Get recent activities from various models
     */
    public function getRecentActivities($limit = 10)
    {
        $activities = collect();

        // Recent bookings
        $recentBookings = HrInfo::latest()
            ->limit($limit)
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

        // Recent health updates
        $recentHealth = HrInfo::whereNotNull('date_of_commitment')
            ->latest('updated_at')
            ->limit($limit)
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

        return $recentBookings->concat($recentHealth)
            ->sortByDesc('time')
            ->take($limit)
            ->values();
    }

    /**
     * Get facility capacity information
     */
    public function getFacilityCapacity()
    {
        $stats = $this->getPopulationStats();
        
        return [
            'male_block' => [
                'capacity' => 650,
                'occupied' => $stats['male'],
                'utilization' => $stats['male'] > 0 ? round(($stats['male'] / 650) * 100, 1) : 0
            ],
            'female_block' => [
                'capacity' => 200,
                'occupied' => $stats['female'],
                'utilization' => $stats['female'] > 0 ? round(($stats['female'] / 200) * 100, 1) : 0
            ],
            'total' => [
                'capacity' => 850,
                'occupied' => $stats['total'],
                'available' => 850 - $stats['total'],
                'utilization' => $stats['total'] > 0 ? round(($stats['total'] / 850) * 100, 1) : 0
            ]
        ];
    }
}