<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HrAPsychiatricHistory extends Model
{
    use HasFactory;
    protected $table = 'hr_a_psychiatric_history';
    protected $fillable = [
        'hr_info_id', 'consulted_psychiatrist', 'consultation_date', 'confined', 'confinement_date', 'confinement_place', 'diagnosis', 'medication', 'arv_treatment', 'arv_start', 'arv_place', 'lmp', 'g_gravida', 'p_para', 'vaccines', 'created_at', 'updated_at'
    ];
    public $timestamps = true;
}
