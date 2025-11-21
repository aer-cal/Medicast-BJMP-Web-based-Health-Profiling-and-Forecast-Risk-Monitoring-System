<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\Hash;

class Account extends Authenticatable
{
    protected $table = 'account';
    
    // Disable timestamps - let MySQL handle defaults
    public $timestamps = false;
    
    // Allow mass assignment for all fields
    protected $guarded = [];

    protected $hidden = [
        'password',
    ];

    protected $casts = [
        'last_login_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Disable email verification feature
    public function hasVerifiedEmail()
    {
        return true;
    }

    public function markEmailAsVerified()
    {
        return true;
    }

    public function sendEmailVerificationNotification()
    {
        // Do nothing - email verification disabled
    }

    public function getEmailForVerification()
    {
        return $this->email;
    }

    public function setPasswordAttribute($password)
    {
        $this->attributes['password'] = Hash::make($password);
    }

    public function getFullNameAttribute()
    {
        return trim("{$this->first_name} {$this->middle_name} {$this->last_name}");
    }
}