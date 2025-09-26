<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Medication extends Model
{
    use HasFactory;

    protected $table = 'medications';
    
    // Disable timestamps if columns don't exist
    public $timestamps = false;

    protected $fillable = [
        'health_consult_id',
        'name_of_medication',
        'dosage',
        'quantity'
    ];

    protected $casts = [
        'quantity' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Relationship with HealthConsult
     */
    public function healthConsult()
    {
        return $this->belongsTo(HealthConsult::class, 'health_consult_id');
    }
}