<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HrInfo extends Model
{
    use HasFactory;
    protected $table = 'hr_info';
    protected $fillable = [
        'last_name',
        'first_name',
        'middle_name',
        'alias_nickname',
        'photo_of_pdl',
        'sex',
        'age',
        'civil_status',
        'educ_attainment',
        'date_of_birth',
        'place_of_birth',
        'date_of_commitment',
        'name_of_jail',
        'origin_lock_up',
        'philhealth_no',
        'case_',
        'case_no',
        'name_of_contact_person',
        'relationship',
        'add_of_contact_person',
        'phone_email',
        'final_remarks',
        // Additional columns from your table structure
        'no_of_children',
        'created_at',
        'updated_at',
    ];
    public $timestamps = true;
}
