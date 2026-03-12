<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HrInfo extends Model
{
    use HasFactory;

    protected $table = 'hr_info';

    protected $with = ['hrFinalRemarks'];

    protected $fillable = [
        'last_name', 'first_name', 'middle_name', 'alias_nickname', 'photo_of_pdl', 
        'sex', 'civil_status', 'educ_attainment', 'date_of_birth', 'place_of_birth',
        'pob_municipality', 'pob_province', 'pob_region', 'pob_country',
        'date_of_commitment', 'name_of_jail', 'origin_lock_up', 'philhealth_no', 'case_',
        'case_no', 'name_of_contact_person', 'relationship', 'add_of_contact_person',
        'phone_email', 'no_of_children', 'cell_id',
        'nurse_created', 'nurse_updated'
    ];

    public function medicalHistory()
    {
        return $this->hasOne(HrAMedicalHistory::class, 'hr_info_id');
    }

    public function hrAMedicalHistory()
    {
        return $this->hasOne(HrAMedicalHistory::class, 'hr_info_id');
    }

    public function drugsHistory()
    {
        return $this->hasOne(HrADrugsHistory::class, 'hr_info_id');
    }

    public function psychiatricHistory()
    {
        return $this->hasOne(HrAPsychiatricHistory::class, 'hr_info_id');
    }

    public function physicalExamination()
    {
        return $this->hasOne(HrBPhysicalExamination::class, 'hr_info_id');
    }

    public function tbScreening()
    {
        return $this->hasOne(HrCTbScreening::class, 'hr_info_id');
    }

    public function tbConclusion()
    {
        return $this->hasOne(HrCTbConclusion::class, 'hr_info_id');
    }

    public function presentHealthConditions()
    {
        return $this->hasMany(HrPresentHealthCondition::class, 'hr_info_id');
    }

    public function bodyMarkings()
    {
        return $this->hasMany(HrBodyMarking::class, 'hr_info_id');
    }

    public function hrFinalRemarks()
    {
        return $this->hasOne(HrFinalRemarks::class, 'hr_info_id')->latestOfMany();
    }

    public function cell()
    {
        return $this->belongsTo(Cell::class, 'cell_id');
    }

    public function nurseCreated()
    {
        return $this->belongsTo(Account::class, 'nurse_created');
    }

    public function nurseUpdated()
    {
        return $this->belongsTo(Account::class, 'nurse_updated');
    }

    public function toArray()
    {
        $array = parent::toArray();

        if ($this->relationLoaded('hrFinalRemarks')) {
            $array['final_remarks'] = $this->hrFinalRemarks?->final_remarks;
            $array['final_remarks_date'] = $this->hrFinalRemarks?->final_remarks_date;
        }

        unset($array['hr_final_remarks']);

        return $array;
    }

    protected static function boot()
    {
        parent::boot();

        static::deleting(function ($hrInfo) {
            $hrInfo->hrFinalRemarks()->delete();
            $hrInfo->presentHealthConditions()->delete();
            if ($hrInfo->medicalHistory) {
                $hrInfo->medicalHistory->delete();
            }
            if ($hrInfo->drugsHistory) {
                $hrInfo->drugsHistory->delete();
            }
            if ($hrInfo->psychiatricHistory) {
                $hrInfo->psychiatricHistory->delete();
            }
            if ($hrInfo->physicalExamination) {
                $hrInfo->physicalExamination->delete();
            }
            if ($hrInfo->tbScreening) {
                $hrInfo->tbScreening->delete();
            }
            if ($hrInfo->tbConclusion) {
                $hrInfo->tbConclusion->delete();
            }
        });
    }
}
