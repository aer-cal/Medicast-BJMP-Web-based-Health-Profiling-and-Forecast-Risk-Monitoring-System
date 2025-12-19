<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class FollowUpConsult extends Model
{
    use HasFactory;

    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'followup_consult';

    /**
     * Indicates if the model should be timestamped.
     *
     * @var bool
     */
    public $timestamps = false;

    /**
     * The attributes that are mass assignable.
     *
     * @var array
     */
    protected $fillable = [
        'hr_info_id',
        'date',
        'nod_md',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array
     */
    protected $casts = [
        'date' => 'date',
    ];

    /**
     * Get the HR info (PDL) associated with this follow-up consultation.
     */
    public function hrInfo()
    {
        return $this->belongsTo(HrInfo::class, 'hr_info_id');
    }

    /**
     * Get the account (medical staff) who created this follow-up.
     */
    public function account()
    {
        return $this->belongsTo(Account::class, 'nod_md');
    }
}
