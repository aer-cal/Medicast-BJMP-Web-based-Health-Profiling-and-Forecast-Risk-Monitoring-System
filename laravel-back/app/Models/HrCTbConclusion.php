<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HrCTbConclusion extends Model
{
    use HasFactory;
    protected $table = 'hr_c_tb_conclusion';
    protected $fillable = [
        'hr_info_id', 'no_physical_injury', 'no_skin_markings', 'practically_healthy', 'require_sbirt', 'require_philpen', 'require_neuro_eval', 'require_ill_treatment_doc', 'other_impressions', 'recommendation'
    ];
    public $timestamps = false;

    public function hrInfo()
    {
        return $this->belongsTo(HrInfo::class, 'hr_info_id');
    }
}
