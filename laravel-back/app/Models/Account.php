<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\HasApiTokens;

class Account extends Authenticatable
{
    use HasApiTokens;

    protected $table = 'account';
    
    // Disable timestamps - let MySQL handle defaults
    public $timestamps = false;
    
    // Only allow specific fields for mass assignment
    protected $fillable = [
        'first_name',
        'middle_name',
        'last_name',
        'email',
        'password',
        'user_type',
        'is_forgetpassword',
        'is_darkmode',
        'acc_disable',
        'last_login_at',
        'created_at',
        'updated_at',
    ];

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