<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HealthConsult extends Model
{
    use HasFactory;

    protected $table = 'health_consult';
    
    // Disable timestamps if columns don't exist
    public $timestamps = false;

    protected $fillable = [
        'hr_info_id',
        'date',
        'cell_dorm',
        'chief_complaint',
        'diagnosis',
        'diagnostics',
        'referral',
        'nod_md'
    ];

    protected $casts = [
        'date' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Relationship with HrInfo (Patient Information)
     */
    public function hrInfo()
    {
        return $this->belongsTo(HrInfo::class, 'hr_info_id');
    }

    /**
     * Relationship with Medications
     */
    public function medications()
    {
        return $this->hasMany(Medication::class, 'health_consult_id');
    }
}