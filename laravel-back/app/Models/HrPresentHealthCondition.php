<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HrPresentHealthCondition extends Model
{
    use HasFactory;

    protected $table = 'hr_present_health_condition';

    public $timestamps = false;

    protected $fillable = [
        'hr_info_id',
        'present_health_condition',
    ];

    public function hrInfo()
    {
        return $this->belongsTo(HrInfo::class, 'hr_info_id');
    }
}
