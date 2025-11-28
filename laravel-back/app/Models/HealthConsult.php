<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HealthConsult extends Model
{
    use HasFactory;

    protected $table = 'health_consult';
    
    // Enable timestamps since the table has created_at and updated_at columns
    public $timestamps = true;

    protected $fillable = [
        'hr_info_id',
        'date',
        // 'cell_dorm', // Column doesn't exist in database table
        'chief_complaint',
        'diagnosis',
        'diagnostics',
        'referral',
        'nod_md_create',
        'nod_md_update',
        'is_archive'
    ];

    protected $casts = [
        'date' => 'date',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'is_archive' => 'boolean',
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

    /**
     * Relationship with Account (NOD/MD who created)
     */
    public function accountCreator()
    {
        return $this->belongsTo(Account::class, 'nod_md_create');
    }

    /**
     * Relationship with Account (NOD/MD who updated)
     */
    public function accountUpdater()
    {
        return $this->belongsTo(Account::class, 'nod_md_update');
    }
}