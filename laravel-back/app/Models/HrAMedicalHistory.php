<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HrAMedicalHistory extends Model
{
    use HasFactory;
    protected $table = 'hr_a_medical_history';
    protected $fillable = [
        'hr_info_id',
        'present_health_condition',
        'pediatric_history',
        'major_adult_illnesses',
        'major_surgeries',
        'serious_physical_injuries',
        'limit_in_range_of_motion',
        'medications_history',
        'history_of_transfusions',
        'mental_emotional_problems',
        'blood_type',
        'allergies',
        'fm_hypertension',
        'fm_stroke',
        'fm_heartAttack',
        'fm_diabetes',
        'fm_asthma',
        'fm_kidneyDisease',
        'fm_cancer',
        'fm_others',
        'created_at',
        'updated_at'
    ];
    public $timestamps = true;
}
