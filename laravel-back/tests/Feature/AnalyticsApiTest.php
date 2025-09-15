<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use App\Models\HrInfo;
use App\Models\JbrInfo;

class AnalyticsApiTest extends TestCase
{
    use RefreshDatabase;

    public function setUp(): void
    {
        parent::setUp();
        
        // Create sample data - using JbrInfo for population
        JbrInfo::factory()->create([
            'sex' => 'Male',
            'age' => 25,
            'first_name' => 'John',
            'last_name' => 'Doe',
        ]);
        
        JbrInfo::factory()->create([
            'sex' => 'Female', 
            'age' => 30,
            'first_name' => 'Jane',
            'last_name' => 'Smith',
        ]);
        
        // Create sample HR info for health records
        HrInfo::factory()->create([
            'date_of_commitment' => now(),
        ]);
    }

    public function test_kpis_endpoint_returns_valid_data()
    {
        $response = $this->getJson('/api/analytics/kpis');
        
        $response->assertStatus(200)
                 ->assertJsonStructure([
                     'totalPopulation' => ['value', 'trend', 'trendDirection'],
                     'healthRecords' => ['value', 'trend', 'trendDirection'],
                     'capacityUtilization' => ['value', 'current', 'total', 'trend', 'trendDirection'],
                     'dailyBookings' => ['value', 'trend', 'trendDirection']
                 ]);
    }

    public function test_demographics_endpoint_returns_valid_data()
    {
        $response = $this->getJson('/api/analytics/demographics');
        
        $response->assertStatus(200)
                 ->assertJsonStructure([
                     'ageGroups' => [
                         '*' => ['label', 'count', 'percentage']
                     ],
                     'genderDistribution' => [
                         'male' => ['count', 'percentage'],
                         'female' => ['count', 'percentage']
                     ]
                 ]);
    }

    public function test_activities_endpoint_returns_valid_data()
    {
        $response = $this->getJson('/api/analytics/activities');
        
        $response->assertStatus(200)
                 ->assertJsonStructure([
                     'activities' => [
                         '*' => ['type', 'description', 'details', 'time', 'priority']
                     ]
                 ]);
    }

    public function test_facility_endpoint_returns_valid_data()
    {
        $response = $this->getJson('/api/analytics/facility');
        
        $response->assertStatus(200)
                 ->assertJsonStructure([
                     'blocks' => [
                         'male' => ['name', 'occupied', 'capacity', 'utilization'],
                         'female' => ['name', 'occupied', 'capacity', 'utilization']
                     ],
                     'overall' => ['totalCapacity', 'totalOccupied', 'availableBeds', 'utilizationRate', 'criticalThreshold']
                 ]);
    }

    public function test_dashboard_endpoint_returns_comprehensive_data()
    {
        $response = $this->getJson('/api/analytics/dashboard');
        
        $response->assertStatus(200)
                 ->assertJsonStructure([
                     'kpis',
                     'demographics',
                     'activities',
                     'facility'
                 ]);
    }
}