<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HrBodyMarking extends Model
{
    use HasFactory;
    
    protected $table = 'hr_body_markings';
    
    protected $fillable = [
        'hr_info_id',
        'body_side',
        'mark_type',
        'position_x',
        'position_y',
        'description'
    ];

    protected $casts = [
        'position_x' => 'decimal:2',
        'position_y' => 'decimal:2',
        'created_at' => 'datetime',
        'updated_at' => 'datetime'
    ];

    /**
     * Get the health record info that owns the body marking
     */
    public function hrInfo()
    {
        return $this->belongsTo(HrInfo::class, 'hr_info_id');
    }
}
