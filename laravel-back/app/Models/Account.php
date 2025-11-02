<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\Hash;

class Account extends Authenticatable
{
    protected $table = 'account';
    
    // Disable timestamps since the table doesn't have created_at/updated_at columns
    public $timestamps = false;
    
    protected $fillable = [
        'first_name',
        'middle_name', 
        'last_name',
        'user_type',
        'email',
        'password',
        'is_forgetpassword',
    ];

    protected $hidden = [
        'password',
    ];

    public function setPasswordAttribute($password)
    {
        $this->attributes['password'] = Hash::make($password);
    }

    public function getFullNameAttribute()
    {
        return trim("{$this->first_name} {$this->middle_name} {$this->last_name}");
    }
}