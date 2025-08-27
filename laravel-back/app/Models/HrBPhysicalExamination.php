<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HrBPhysicalExamination extends Model
{
    use HasFactory;
    protected $table = 'hr_b_physical_examination';
    protected $fillable = [
        'hr_info_id', 'temp', 'bp', 'hr', 'rr', 'height', 'weight', 'bmi', 'general_appearance', 'head', 'neck', 'chest', 'heart', 'abdomen', 'genito_urinary', 'musculo_skeletal', 'extremities', 'other_findings', 'detailed_findings', 'created_at', 'updated_at'
    ];
    public $timestamps = true;
}
