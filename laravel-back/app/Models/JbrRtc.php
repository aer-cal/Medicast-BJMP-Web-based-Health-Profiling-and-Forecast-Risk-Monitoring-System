<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class JbrRtc extends Model
{
    use HasFactory;

    protected $table = 'jbr_rtc';

    protected $fillable = [
        'jbr_info_id',
        'letter',
        'sc',
        'br',
    ];

    public $timestamps = false;

    public function jbrInfo()
    {
        return $this->belongsTo(JbrInfo::class, 'jbr_info_id');
    }
}
