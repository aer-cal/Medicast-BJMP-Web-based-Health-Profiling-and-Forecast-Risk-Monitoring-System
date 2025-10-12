<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Admin extends Model
{
    protected $table = 'admin_acc';
    
    protected $fillable = [
        'username',
        'password'
    ];
    
    // Disable timestamps if your table doesn't have created_at and updated_at columns
    public $timestamps = false;
}
