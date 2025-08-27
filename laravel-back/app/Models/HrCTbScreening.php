<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HrCTbScreening extends Model
{
    use HasFactory;
    protected $table = 'hr_c_tb_screening';
    protected $fillable = [
        'hr_info_id', 'unexplained_cough', 'bmi_low', 'known_medical_condition', 'blood_streaked_sputum', 'weight_loss', 'persistent_fever', 'xray_suggestion', 'tb_treatment_history', 'tb_tratment_specify', 'exposure_to_tb', 'exposure_specify', 'remarks', 'final_result', 'healht_staff_name', 'created_at', 'updated_at'
    ];
    public $timestamps = true;
}
