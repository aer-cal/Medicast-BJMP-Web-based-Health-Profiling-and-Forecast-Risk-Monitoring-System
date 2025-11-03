<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Cell extends Model
{
    use HasFactory;

    protected $table = 'no_of_cell';

    protected $fillable = [
        'type_of_cell',
        'cell_no',
        'capacity',
        'current_occupancy',
        'note'
    ];

    protected $casts = [
        'capacity' => 'integer',
        'current_occupancy' => 'integer',
    ];

    public $timestamps = true;

    /**
     * Get the PDL (hr_info) records associated with this cell
     */
    public function hrInfos()
    {
        return $this->hasMany(HrInfo::class, 'cell_id');
    }
}
