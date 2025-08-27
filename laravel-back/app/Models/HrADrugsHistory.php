<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HrADrugsHistory extends Model
{
    use HasFactory;
    protected $table = 'hr_a_drugs_history';
    protected $fillable = [
        'hr_info_id', 'alcohol_drinker', 'alcohol_age_at_onset', 'use_per_week', 'type_of_drinks', 'volume_of_alcohol', 'smoking', 'smoking_age_at_onset', 'cigarette_a_day', 'use_drugs', 'drugs_age_at_onset', 'injecting_drugs', 'use_more_than_one_drugs', 'primary_use', 'pri_frequency', 'pri_last_intake', 'secondary_use', 'sec_frequency', 'sec_last_intake', 'other_use', 'oth_frequency', 'oth_last_intake', 'created_at', 'updated_at'
    ];
    public $timestamps = true;
}
