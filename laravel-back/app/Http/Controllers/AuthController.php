<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use App\Models\Account;
use App\Models\Superuser;
use App\Models\Admin;
use App\Models\Otp;
use App\Mail\OtpMail;
use Exception;

class AuthController extends Controller
{
    /**
     * Register a new user
     */
    public function register(Request $request)
    {
        try {
            // Validate the request
            $validator = Validator::make($request->all(), [
                'first_name' => 'required|string|max:255',
                'middle_name' => 'nullable|string|max:255',
                'last_name' => 'required|string|max:255',
                'user_type' => 'required|string|max:100',
                'email' => 'required|string|email|max:255|unique:account,email',
                'password' => 'required|string|min:6',
                'password_confirmation' => 'required|string|same:password'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 400);
            }

            // Check if email already exists
            $existingUser = Account::where('email', $request->email)->first();
            if ($existingUser) {
                return response()->json([
                    'success' => false,
                    'message' => 'Email address already exists'
                ], 409);
            }

            // Create new user using the Account model
            $account = Account::create([
                'first_name' => $request->first_name,
                'middle_name' => $request->middle_name,
                'last_name' => $request->last_name,
                'user_type' => $request->user_type,
                'email' => $request->email,
                'password' => $request->password, // This will be automatically hashed by the model
                'is_forgetpassword' => 0 // Set default value
            ]);

            // Return success response
            return response()->json([
                'success' => true,
                'message' => 'User registered successfully',
                'data' => [
                    'id' => $account->id,
                    'first_name' => $account->first_name,
                    'middle_name' => $account->middle_name,
                    'last_name' => $account->last_name,
                    'email' => $account->email,
                    'full_name' => $account->full_name
                ]
            ], 201);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Registration failed. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Login user
     */
    public function login(Request $request)
    {
        try {
            // Validate the request
            $validator = Validator::make($request->all(), [
                'email' => 'required|string|email',
                'password' => 'required|string'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 400);
            }

            // Find user by email using Account model
            $account = Account::where('email', $request->email)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password'
                ], 401);
            }

            // Check password
            if (!Hash::check($request->password, $account->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password'
                ], 401);
            }

            // Check if user has allowed role (only unit_nurse and chief_nurse)
            $allowedRoles = ['unit_nurse', 'chief_nurse'];
            if (!in_array($account->user_type, $allowedRoles)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only Unit Nurse and Chief Nurse can login here.'
                ], 403);
            }

            // Return success response (you can add JWT token here if needed)
            return response()->json([
                'success' => true,
                'message' => 'Login successful',
                'data' => [
                    'id' => $account->id,
                    'first_name' => $account->first_name,
                    'middle_name' => $account->middle_name,
                    'last_name' => $account->last_name,
                    'user_type' => $account->user_type,
                    'email' => $account->email,
                    'full_name' => $account->full_name
                ]
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Login failed. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Login superuser
     */
    public function loginSuperuser(Request $request)
    {
        try {
            // Validate the request
            $validator = Validator::make($request->all(), [
                'username' => 'required|string',
                'password' => 'required|string'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 400);
            }

            // Find user by email (using username as email) in Account table
            $account = Account::where('email', $request->username)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid username or password'
                ], 401);
            }

            // Check password
            if (!Hash::check($request->password, $account->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid username or password'
                ], 401);
            }

            // Check if user has warden role
            if ($account->user_type !== 'warden') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only Warden can login here.'
                ], 403);
            }

            // Return success response
            return response()->json([
                'success' => true,
                'message' => 'Warden login successful',
                'data' => [
                    'id' => $account->id,
                    'first_name' => $account->first_name,
                    'middle_name' => $account->middle_name,
                    'last_name' => $account->last_name,
                    'user_type' => $account->user_type,
                    'email' => $account->email,
                    'full_name' => $account->full_name,
                    'role' => 'warden'
                ]
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Login failed. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Login admin
     */
    public function loginAdmin(Request $request)
    {
        try {
            // Validate the request
            $validator = Validator::make($request->all(), [
                'username' => 'required|string',
                'password' => 'required|string'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 400);
            }

            // Find user by email (using username as email) in Account table
            $account = Account::where('email', $request->username)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid username or password'
                ], 401);
            }

            // Check password
            if (!Hash::check($request->password, $account->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid username or password'
                ], 401);
            }

            // Check if user has admin role
            if ($account->user_type !== 'admin') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only Admin can login here.'
                ], 403);
            }

            // Return success response
            return response()->json([
                'success' => true,
                'message' => 'Admin login successful',
                'data' => [
                    'id' => $account->id,
                    'first_name' => $account->first_name,
                    'middle_name' => $account->middle_name,
                    'last_name' => $account->last_name,
                    'user_type' => $account->user_type,
                    'email' => $account->email,
                    'full_name' => $account->full_name,
                    'role' => 'admin'
                ]
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Login failed. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get all users
     */
    public function getAllUsers()
    {
        try {
            $users = Account::select('id', 'first_name', 'middle_name', 'last_name', 'user_type', 'email', 'is_forgetpassword')
                          ->orderBy('first_name')
                          ->orderBy('last_name')
                          ->get();

            return response()->json([
                'success' => true,
                'message' => 'Users retrieved successfully',
                'data' => $users
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve users',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Reset user password
     */
    public function resetUserPassword($id)
    {
        try {
            // Find the user
            $user = Account::find($id);

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            // Generate a temporary password (8 characters, mix of letters and numbers)
            $temporaryPassword = $this->generateTemporaryPassword();

            // Update user password and set reset flag
            $user->update([
                'password' => $temporaryPassword, // This will be hashed by the model
                'is_forgetpassword' => 1
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Password reset successfully',
                'new_password' => $temporaryPassword,
                'user_email' => $user->email,
                'user_name' => $user->full_name
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to reset password',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update user
     */
    public function updateUser(Request $request, $id)
    {
        try {
            // Find the user
            $user = Account::find($id);

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            // Validate the request
            $validator = Validator::make($request->all(), [
                'first_name' => 'required|string|max:255',
                'middle_name' => 'nullable|string|max:255',
                'last_name' => 'required|string|max:255',
                'user_type' => 'required|string|max:100',
                'email' => 'required|string|email|max:255|unique:account,email,' . $id
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 400);
            }

            // Update user details
            $user->first_name = $request->first_name;
            $user->middle_name = $request->middle_name;
            $user->last_name = $request->last_name;
            $user->user_type = $request->user_type;
            $user->email = $request->email;
            $user->save();

            return response()->json([
                'success' => true,
                'message' => 'User updated successfully',
                'data' => [
                    'id' => $user->id,
                    'first_name' => $user->first_name,
                    'middle_name' => $user->middle_name,
                    'last_name' => $user->last_name,
                    'user_type' => $user->user_type,
                    'email' => $user->email,
                    'full_name' => $user->full_name
                ]
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update user',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete user
     */
    public function deleteUser($id)
    {
        try {
            // Find the user
            $user = Account::find($id);

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            // Store user info before deletion
            $userEmail = $user->email;
            $userName = $user->first_name . ' ' . $user->last_name;

            // Delete the user
            $user->delete();

            return response()->json([
                'success' => true,
                'message' => 'User deleted successfully',
                'data' => [
                    'deleted_user' => $userName,
                    'deleted_email' => $userEmail
                ]
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete user',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Generate a temporary password
     */
    private function generateTemporaryPassword($length = 8)
    {
        $characters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        $password = '';
        
        for ($i = 0; $i < $length; $i++) {
            $password .= $characters[rand(0, strlen($characters) - 1)];
        }
        
        return $password;
    }

    /**
     * Send OTP to user's email for login
     */
    public function sendOtp(Request $request)
    {
        try {
            // Validate the request
            $validator = Validator::make($request->all(), [
                'email' => 'required|string|email',
                'password' => 'required|string'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 400);
            }

            // Find user by email
            $account = Account::where('email', $request->email)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password'
                ], 401);
            }

            // Check password
            if (!Hash::check($request->password, $account->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password'
                ], 401);
            }

            // Check if user has allowed role (only unit_nurse and chief_nurse)
            $allowedRoles = ['unit_nurse', 'chief_nurse'];
            if (!in_array($account->user_type, $allowedRoles)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only Unit Nurse and Chief Nurse can login here.'
                ], 403);
            }

            // Invalidate any existing OTPs for this email
            Otp::where('email', $request->email)
                ->where('is_used', false)
                ->update(['is_used' => true]);

            // Generate 6-digit OTP
            $otpCode = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

            // Store OTP in database (expires in 5 minutes)
            $otp = Otp::create([
                'email' => $request->email,
                'otp' => $otpCode,
                'expires_at' => now()->addMinutes(5),
                'is_used' => false
            ]);

            // Send OTP via email
            $userName = $account->full_name;
            Mail::to($request->email)->send(new OtpMail($otpCode, $userName));

            return response()->json([
                'success' => true,
                'message' => 'OTP sent successfully to your email',
                'data' => [
                    'email' => $request->email,
                    'expires_in' => 300 // seconds
                ]
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to send OTP. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Verify OTP and complete login
     */
    public function verifyOtp(Request $request)
    {
        try {
            // Validate the request
            $validator = Validator::make($request->all(), [
                'email' => 'required|string|email',
                'otp' => 'required|string|size:6'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 400);
            }

            // Find the OTP
            $otp = Otp::where('email', $request->email)
                ->where('otp', $request->otp)
                ->where('is_used', false)
                ->latest()
                ->first();

            if (!$otp) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid OTP code'
                ], 401);
            }

            // Check if OTP is expired
            if ($otp->isExpired()) {
                return response()->json([
                    'success' => false,
                    'message' => 'OTP has expired. Please request a new one.'
                ], 401);
            }

            // Mark OTP as used
            $otp->is_used = true;
            $otp->save();

            // Get user data
            $account = Account::where('email', $request->email)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            // Update last login timestamp
            $account->last_login_at = now();

            // Handle remember token if requested
            $rememberToken = null;
            if ($request->has('remember') && $request->remember) {
                $rememberToken = \Illuminate\Support\Str::random(60);
                $account->remember_token = $rememberToken;
            }

            $account->save();

            // Return success response with user data
            return response()->json([
                'success' => true,
                'message' => 'Login successful',
                'data' => [
                    'id' => $account->id,
                    'first_name' => $account->first_name,
                    'middle_name' => $account->middle_name,
                    'last_name' => $account->last_name,
                    'user_type' => $account->user_type,
                    'email' => $account->email,
                    'full_name' => $account->full_name,
                    'last_login_at' => $account->last_login_at,
                    'remember_token' => $rememberToken
                ]
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'OTP verification failed. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Send OTP to superuser/warden's email for login
     */
    public function sendOtpSuperuser(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|string|email',
                'password' => 'required|string'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 400);
            }

            $account = Account::where('email', $request->email)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password'
                ], 401);
            }

            if (!Hash::check($request->password, $account->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password'
                ], 401);
            }

            if ($account->user_type !== 'warden') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only Warden can login here.'
                ], 403);
            }

            Otp::where('email', $request->email)
                ->where('is_used', false)
                ->update(['is_used' => true]);

            $otpCode = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

            Otp::create([
                'email' => $request->email,
                'otp' => $otpCode,
                'expires_at' => now()->addMinutes(5),
                'is_used' => false
            ]);

            $userName = $account->full_name;
            Mail::to($request->email)->send(new OtpMail($otpCode, $userName));

            return response()->json([
                'success' => true,
                'message' => 'OTP sent successfully to your email',
                'data' => [
                    'email' => $request->email,
                    'expires_in' => 300
                ]
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to send OTP. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Verify OTP and complete superuser/warden login
     */
    public function verifyOtpSuperuser(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|string|email',
                'otp' => 'required|string|size:6'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 400);
            }

            $otp = Otp::where('email', $request->email)
                ->where('otp', $request->otp)
                ->where('is_used', false)
                ->latest()
                ->first();

            if (!$otp) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid OTP code'
                ], 401);
            }

            if ($otp->isExpired()) {
                return response()->json([
                    'success' => false,
                    'message' => 'OTP has expired. Please request a new one.'
                ], 401);
            }

            $otp->is_used = true;
            $otp->save();

            $account = Account::where('email', $request->email)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            $account->last_login_at = now();

            $rememberToken = null;
            if ($request->has('remember') && $request->remember) {
                $rememberToken = \Illuminate\Support\Str::random(60);
                $account->remember_token = $rememberToken;
            }

            $account->save();

            return response()->json([
                'success' => true,
                'message' => 'Warden login successful',
                'data' => [
                    'id' => $account->id,
                    'first_name' => $account->first_name,
                    'middle_name' => $account->middle_name,
                    'last_name' => $account->last_name,
                    'user_type' => $account->user_type,
                    'email' => $account->email,
                    'full_name' => $account->full_name,
                    'role' => 'warden',
                    'last_login_at' => $account->last_login_at,
                    'remember_token' => $rememberToken
                ]
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'OTP verification failed. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Send OTP to admin's email for login
     */
    public function sendOtpAdmin(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|string|email',
                'password' => 'required|string'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 400);
            }

            $account = Account::where('email', $request->email)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password'
                ], 401);
            }

            if (!Hash::check($request->password, $account->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password'
                ], 401);
            }

            if ($account->user_type !== 'admin') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only Admin can login here.'
                ], 403);
            }

            Otp::where('email', $request->email)
                ->where('is_used', false)
                ->update(['is_used' => true]);

            $otpCode = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

            Otp::create([
                'email' => $request->email,
                'otp' => $otpCode,
                'expires_at' => now()->addMinutes(5),
                'is_used' => false
            ]);

            $userName = $account->full_name;
            Mail::to($request->email)->send(new OtpMail($otpCode, $userName));

            return response()->json([
                'success' => true,
                'message' => 'OTP sent successfully to your email',
                'data' => [
                    'email' => $request->email,
                    'expires_in' => 300
                ]
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to send OTP. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Verify OTP and complete admin login
     */
    public function verifyOtpAdmin(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|string|email',
                'otp' => 'required|string|size:6'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 400);
            }

            $otp = Otp::where('email', $request->email)
                ->where('otp', $request->otp)
                ->where('is_used', false)
                ->latest()
                ->first();

            if (!$otp) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid OTP code'
                ], 401);
            }

            if ($otp->isExpired()) {
                return response()->json([
                    'success' => false,
                    'message' => 'OTP has expired. Please request a new one.'
                ], 401);
            }

            $otp->is_used = true;
            $otp->save();

            $account = Account::where('email', $request->email)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            $account->last_login_at = now();

            $rememberToken = null;
            if ($request->has('remember') && $request->remember) {
                $rememberToken = \Illuminate\Support\Str::random(60);
                $account->remember_token = $rememberToken;
            }

            $account->save();

            return response()->json([
                'success' => true,
                'message' => 'Admin login successful',
                'data' => [
                    'id' => $account->id,
                    'first_name' => $account->first_name,
                    'middle_name' => $account->middle_name,
                    'last_name' => $account->last_name,
                    'user_type' => $account->user_type,
                    'email' => $account->email,
                    'full_name' => $account->full_name,
                    'role' => 'admin',
                    'last_login_at' => $account->last_login_at,
                    'remember_token' => $rememberToken
                ]
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'OTP verification failed. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}