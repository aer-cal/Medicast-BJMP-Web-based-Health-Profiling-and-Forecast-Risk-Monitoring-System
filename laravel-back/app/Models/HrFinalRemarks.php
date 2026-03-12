<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HrFinalRemarks extends Model
{
    use HasFactory;

    protected $table = 'hr_final_remarks';

    const UPDATED_AT = null;

    protected $fillable = [
        'hr_info_id',
        'final_remarks',
        'final_remarks_date',
    ];

    public function hrInfo()
    {
        return $this->belongsTo(HrInfo::class, 'hr_info_id');
    }
}
