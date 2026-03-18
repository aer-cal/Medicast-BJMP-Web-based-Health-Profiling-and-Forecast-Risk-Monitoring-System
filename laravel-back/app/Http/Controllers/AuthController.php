<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use App\Models\Account;
use App\Models\Superuser;
use App\Models\Admin;
use App\Models\Otp;
use App\Models\OtpForgotPass;
use App\Mail\OtpMail;
use App\Mail\OtpPasswordResetMail;
use App\Mail\PasswordMail;
use Exception;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    /**
     * Register a new user
     */
    public function register(Request $request)
    {
        try {
            // Log incoming request
            Log::info('Registration attempt:', $request->all());

            // Validate the request - remove password fields
            $validator = Validator::make($request->all(), [
                'first_name' => 'required|string|max:255',
                'middle_name' => 'nullable|string|max:255',
                'last_name' => 'required|string|max:255',
                'user_type' => 'required|string|max:100',
                'email' => 'required|string|email|max:255|unique:account,email',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 400);
            }

            // Check if email already exists
            $existingUser = DB::table('account')->where('email', $request->email)->first();
            if ($existingUser) {
                return response()->json([
                    'success' => false,
                    'message' => 'Email address already exists'
                ], 409);
            }

            // Generate random 8-character password
            $randomPassword = $this->generateRandomPassword(8);

            // Get table column names to debug
            $columns = DB::select("SHOW COLUMNS FROM account");
            Log::info('Account table columns:', ['columns' => $columns]);

            // Prepare data for insertion - only include columns that exist
            $currentTimestamp = now();
            
            $insertData = [
                'first_name' => $request->first_name,
                'last_name' => $request->last_name,
                'user_type' => $request->user_type,
                'email' => $request->email,
                'password' => Hash::make($randomPassword),
                'created_at' => $currentTimestamp,
                'updated_at' => $currentTimestamp,
            ];

            // Add optional fields if they exist
            if ($request->middle_name) {
                $insertData['middle_name'] = $request->middle_name;
            }

            Log::info('Data to insert:', $insertData);

            // Create new user using direct DB insert
            $userId = DB::table('account')->insertGetId($insertData);

            Log::info('User created with ID:', ['id' => $userId]);

            // Fetch the created account using raw query to avoid model issues
            $account = DB::table('account')->where('id', $userId)->first();

            // Send password via email
            $userName = trim($account->first_name . ' ' . ($account->middle_name ?? '') . ' ' . $account->last_name);
            Mail::to($account->email)->send(new PasswordMail($randomPassword, $userName, $account->user_type));

            Log::info('Password email sent to:', ['email' => $account->email]);

            // Return success response
            return response()->json([
                'success' => true,
                'message' => 'User registered successfully. Password has been sent to the email address.',
                'data' => [
                    'id' => $account->id,
                    'first_name' => $account->first_name,
                    'middle_name' => $account->middle_name ?? '',
                    'last_name' => $account->last_name,
                    'email' => $account->email,
                    'user_type' => $account->user_type,
                    'full_name' => $userName,
                    'created_at' => $account->created_at ?? now()
                ]
            ], 201);

        } catch (\Exception $e) {
            Log::error('Registration error:', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'line' => $e->getLine(),
                'file' => $e->getFile()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Registration failed. Please try again.',
                'error' => $e->getMessage(),
                'debug' => [
                    'line' => $e->getLine(),
                    'file' => basename($e->getFile())
                ]
            ], 500);
        }
    }

    /**
     * Generate a random password with specified length
     */
    private function generateRandomPassword($length = 8)
    {
        $characters = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
        $password = '';
        $max = strlen($characters) - 1;
        
        for ($i = 0; $i < $length; $i++) {
            $password .= $characters[random_int(0, $max)];
        }
        
        return $password;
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

            // Check if account is disabled
            if ($account->acc_disable) {
                return response()->json([
                    'success' => false,
                    'message' => 'Your account has been disabled. Please contact the administrator.'
                ], 403);
            }

            // Check if user has allowed role (only unit_nurse and chief_nurse)
            $allowedRoles = ['unit_nurse', 'chief_nurse'];
            if (!in_array($account->user_type, $allowedRoles)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only Unit Nurse and Chief Nurse can login here.'
                ], 403);
            }

            $token = $account->createToken('auth-token')->plainTextToken;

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
                    'token' => $token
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

            // Check if account is disabled
            if ($account->acc_disable) {
                return response()->json([
                    'success' => false,
                    'message' => 'Your account has been disabled. Please contact the administrator.'
                ], 403);
            }

            // Check if user has warden role
            if ($account->user_type !== 'warden') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only Warden can login here.'
                ], 403);
            }

            $token = $account->createToken('auth-token')->plainTextToken;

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
                    'token' => $token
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

            // Check if account is disabled
            if ($account->acc_disable) {
                return response()->json([
                    'success' => false,
                    'message' => 'Your account has been disabled. Please contact the administrator.'
                ], 403);
            }

            // Check if user has admin role
            if ($account->user_type !== 'admin') {
                return response()->json([
                    'success' => false,
                    'message' => 'Access denied. Only Admin can login here.'
                ], 403);
            }

            $token = $account->createToken('auth-token')->plainTextToken;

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
                    'token' => $token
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
            // Use raw DB query to avoid Eloquent issues
            $users = DB::table('account')
                ->select('id', 'first_name', 'middle_name', 'last_name', 'user_type', 'email', 'last_login_at', 'created_at', 'updated_at', 'acc_disable')
                ->orderBy('first_name')
                ->orderBy('last_name')
                ->get();

            return response()->json([
                'success' => true,
                'message' => 'Users retrieved successfully',
                'data' => $users
            ], 200);

        } catch (\Exception $e) {
            Log::error('Get all users error:', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve users',
                'error' => $e->getMessage(),
                'debug' => [
                    'line' => $e->getLine(),
                    'file' => basename($e->getFile())
                ]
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
            // Find the user using raw DB query
            $user = DB::table('account')->where('id', $id)->first();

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
                'email' => 'required|string|email|max:255'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 400);
            }

            // Check if email is already used by another user
            $emailExists = DB::table('account')
                ->where('email', $request->email)
                ->where('id', '!=', $id)
                ->exists();

            if ($emailExists) {
                return response()->json([
                    'success' => false,
                    'message' => 'Email is already in use by another account'
                ], 400);
            }

            // Update user details using raw DB query
            $updateData = [
                'first_name' => $request->first_name,
                'middle_name' => $request->middle_name,
                'last_name' => $request->last_name,
                'user_type' => $request->user_type,
                'email' => $request->email,
                'updated_at' => now()
            ];

            DB::table('account')->where('id', $id)->update($updateData);

            // Fetch updated user
            $updatedUser = DB::table('account')->where('id', $id)->first();

            return response()->json([
                'success' => true,
                'message' => 'User updated successfully',
                'data' => [
                    'id' => $updatedUser->id,
                    'first_name' => $updatedUser->first_name,
                    'middle_name' => $updatedUser->middle_name,
                    'last_name' => $updatedUser->last_name,
                    'user_type' => $updatedUser->user_type,
                    'email' => $updatedUser->email,
                    'full_name' => trim($updatedUser->first_name . ' ' . ($updatedUser->middle_name ?? '') . ' ' . $updatedUser->last_name)
                ]
            ], 200);

        } catch (\Exception $e) {
            Log::error('Update user error:', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to update user',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Toggle disable/enable user account
     */
    public function toggleDisableUser($id)
    {
        try {
            $user = DB::table('account')->where('id', $id)->first();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            $newStatus = $user->acc_disable ? 0 : 1;

            DB::table('account')->where('id', $id)->update([
                'acc_disable' => $newStatus,
                'updated_at' => now()
            ]);

            $action = $newStatus ? 'disabled' : 'enabled';

            return response()->json([
                'success' => true,
                'message' => "Account {$action} successfully",
                'acc_disable' => $newStatus
            ], 200);

        } catch (\Exception $e) {
            Log::error('Toggle disable user error:', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to update account status',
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
            // Find the user using raw DB query
            $user = DB::table('account')->where('id', $id)->first();

            if (!$user) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            // Store user info before deletion
            $userEmail = $user->email;
            $userName = $user->first_name . ' ' . $user->last_name;

            // Delete the user using raw DB query
            DB::table('account')->where('id', $id)->delete();

            return response()->json([
                'success' => true,
                'message' => 'User deleted successfully',
                'data' => [
                    'deleted_user' => $userName,
                    'deleted_email' => $userEmail
                ]
            ], 200);

        } catch (\Exception $e) {
            Log::error('Delete user error:', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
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

            // Check if account is disabled
            if ($account->acc_disable) {
                return response()->json([
                    'success' => false,
                    'message' => 'Your account has been disabled. Please contact the administrator.'
                ], 403);
            }

            // Check if user has allowed role (only unit_nurse and chief_nurse)
            $allowedRoles = ['unit_nurse', 'chief_nurse'];
            if (!in_array($account->user_type, $allowedRoles)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password'
                ], 401);
            }

            // Do not invalidate previous OTPs here. We keep history and only
            // mark OTPs as used after a successful login verification.

            // Generate 6-digit OTP
            $otpCode = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

            // Store OTP in database (expires in 5 minutes)
            $otp = Otp::create([
                'account_id' => $account->id,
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

            // Get user data first
            $account = Account::where('email', $request->email)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            // Get the latest OTP for this account
            $latestOtp = Otp::where('account_id', $account->id)
                ->where('is_used', false)
                ->orderBy('created_at', 'desc')
                ->first();

            if (!$latestOtp) {
                return response()->json([
                    'success' => false,
                    'message' => 'No valid OTP found. Please request a new one.'
                ], 401);
            }

            // Check if the submitted OTP matches the latest one
            if ($latestOtp->otp !== $request->otp) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid OTP code. Please use the latest OTP sent to your email.'
                ], 401);
            }

            // Check if OTP is expired
            if ($latestOtp->isExpired()) {
                return response()->json([
                    'success' => false,
                    'message' => 'OTP has expired. Please request a new one.'
                ], 401);
            }

            // Mark OTP as used
            $latestOtp->is_used = true;
            $latestOtp->save();

            // Update last login timestamp
            $account->last_login_at = now();

            // Handle remember token if requested
            $rememberToken = null;
            if ($request->has('remember') && $request->remember) {
                $rememberToken = \Illuminate\Support\Str::random(60);
                $account->remember_token = $rememberToken;
            }

            $account->save();

            $token = $account->createToken('auth-token')->plainTextToken;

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
                    'remember_token' => $rememberToken,
                    'token' => $token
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

            // Check if account is disabled
            if ($account->acc_disable) {
                return response()->json([
                    'success' => false,
                    'message' => 'Your account has been disabled. Please contact the administrator.'
                ], 403);
            }

            if ($account->user_type !== 'warden') {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password'
                ], 401);
            }

            // Do not invalidate previous OTPs here. We keep history and only
            // mark OTPs as used after a successful login verification.

            $otpCode = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

            Otp::create([
                'account_id' => $account->id,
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

            // Get account first
            $account = Account::where('email', $request->email)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            // Get the latest OTP for this account
            $latestOtp = Otp::where('account_id', $account->id)
                ->where('is_used', false)
                ->orderBy('created_at', 'desc')
                ->first();

            if (!$latestOtp) {
                return response()->json([
                    'success' => false,
                    'message' => 'No valid OTP found. Please request a new one.'
                ], 401);
            }

            // Check if the submitted OTP matches the latest one
            if ($latestOtp->otp !== $request->otp) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid OTP code. Please use the latest OTP sent to your email.'
                ], 401);
            }

            if ($latestOtp->isExpired()) {
                return response()->json([
                    'success' => false,
                    'message' => 'OTP has expired. Please request a new one.'
                ], 401);
            }

            $latestOtp->is_used = true;
            $latestOtp->save();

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

            $token = $account->createToken('auth-token')->plainTextToken;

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
                    'remember_token' => $rememberToken,
                    'token' => $token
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

            // Check if account is disabled
            if ($account->acc_disable) {
                return response()->json([
                    'success' => false,
                    'message' => 'Your account has been disabled. Please contact the administrator.'
                ], 403);
            }

            if ($account->user_type !== 'admin') {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password'
                ], 401);
            }

            // Do not invalidate previous OTPs here. We keep history and only
            // mark OTPs as used after a successful login verification.

            $otpCode = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

            Otp::create([
                'account_id' => $account->id,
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

            // Get account first
            $account = Account::where('email', $request->email)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            // Get the latest OTP for this account
            $latestOtp = Otp::where('account_id', $account->id)
                ->where('is_used', false)
                ->orderBy('created_at', 'desc')
                ->first();

            if (!$latestOtp) {
                return response()->json([
                    'success' => false,
                    'message' => 'No valid OTP found. Please request a new one.'
                ], 401);
            }

            // Check if the submitted OTP matches the latest one
            if ($latestOtp->otp !== $request->otp) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid OTP code. Please use the latest OTP sent to your email.'
                ], 401);
            }

            if ($latestOtp->isExpired()) {
                return response()->json([
                    'success' => false,
                    'message' => 'OTP has expired. Please request a new one.'
                ], 401);
            }

            $latestOtp->is_used = true;
            $latestOtp->save();

            $account->last_login_at = now();

            $rememberToken = null;
            if ($request->has('remember') && $request->remember) {
                $rememberToken = \Illuminate\Support\Str::random(60);
                $account->remember_token = $rememberToken;
            }

            $account->save();

            $token = $account->createToken('auth-token')->plainTextToken;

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
                    'remember_token' => $rememberToken,
                    'token' => $token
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

    public function forgotPassword(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $email = $request->email;

            // Check if account exists in Account table
            $account = Account::where('email', $email)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'No account found with this email address.'
                ], 404);
            }

            // Check if user has allowed role (only unit_nurse and chief_nurse can reset password)
            $allowedRoles = ['unit_nurse', 'chief_nurse'];
            if (!in_array($account->user_type, $allowedRoles)) {
                return response()->json([
                    'success' => false,
                    'message' => 'No account found with this email address.'
                ], 404);
            }

            // Do not invalidate previous OTPs here. We keep history and only
            // mark OTPs as used after a successful password reset.

            // Generate 6-digit OTP
            $otpCode = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

            // Store OTP in forgot password table (expires in 5 minutes)
            OtpForgotPass::create([
                'account_id' => $account->id,
                'otp' => $otpCode,
                'expires_at' => now()->addMinutes(5),
                'is_used' => false
            ]);

            // Send OTP via email
            $userName = $account->first_name . ' ' . $account->last_name;
            Mail::to($email)->send(new OtpPasswordResetMail($otpCode, $userName));

            return response()->json([
                'success' => true,
                'message' => 'Verification code sent successfully to your email.',
                'data' => [
                    'email' => $email,
                    'expires_in' => 300
                ]
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to send verification code. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function verifyResetOtp(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email',
                'otp' => 'required|string|size:6',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $email = $request->email;
            $otpCode = $request->otp;

            // Get account first
            $account = Account::where('email', $email)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'Account not found.'
                ], 404);
            }

            // Get the latest OTP for this account
            $latestOtp = OtpForgotPass::where('account_id', $account->id)
                ->where('is_used', false)
                ->orderBy('created_at', 'desc')
                ->first();

            if (!$latestOtp) {
                return response()->json([
                    'success' => false,
                    'message' => 'No valid OTP found. Please request a new one.'
                ], 400);
            }

            // Check if the submitted OTP matches the latest one
            if ($latestOtp->otp !== $otpCode) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid OTP code. Please use the latest OTP sent to your email.'
                ], 400);
            }

            // Check if OTP is expired
            if (now()->greaterThan($latestOtp->expires_at)) {
                return response()->json([
                    'success' => false,
                    'message' => 'OTP has expired. Please request a new one.'
                ], 400);
            }

            // Do not mark as used here. Only mark as used after a successful password reset.

            return response()->json([
                'success' => true,
                'message' => 'OTP verified successfully. You can now reset your password.'
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'OTP verification failed. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function resetPassword(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email',
                'password' => 'required|string|min:8|confirmed',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $email = $request->email;

            // Find account first
            $account = Account::where('email', $email)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'Account not found.'
                ], 404);
            }

            // Check if there's a valid OTP in forgot password table (not expired, within last 10 minutes)
            $recentOtp = OtpForgotPass::where('account_id', $account->id)
                ->where('is_used', false)
                ->where('expires_at', '>', now())
                ->where('created_at', '>', now()->subMinutes(10))
                ->orderBy('created_at', 'desc')
                ->first();

            if (!$recentOtp) {
                return response()->json([
                    'success' => false,
                    'message' => 'Please verify OTP first or OTP session has expired.'
                ], 400);
            }

            // Update password (the Account model will automatically hash it via setPasswordAttribute)
            $account->password = $request->password;
            $account->save();

            // Mark all OTPs as used (keep historical data)
            OtpForgotPass::where('account_id', $account->id)
                ->where('is_used', false)
                ->update(['is_used' => true]);

            return response()->json([
                'success' => true,
                'message' => 'Password reset successfully. You can now login with your new password.'
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Password reset failed. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // Admin Forgot Password Methods
    public function forgotPasswordAdmin(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $email = $request->email;

            // Check if account exists in Account table
            $account = Account::where('email', $email)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'No account found with this email address.'
                ], 404);
            }

            // Check if user has admin role
            if ($account->user_type !== 'admin') {
                return response()->json([
                    'success' => false,
                    'message' => 'No account found with this email address.'
                ], 404);
            }

            // Do not invalidate previous OTPs here. We keep history and only
            // mark OTPs as used after a successful password reset.

            // Generate 6-digit OTP
            $otpCode = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

            // Store OTP in forgot password table (expires in 5 minutes)
            OtpForgotPass::create([
                'account_id' => $account->id,
                'otp' => $otpCode,
                'expires_at' => now()->addMinutes(5),
                'is_used' => false
            ]);

            // Send OTP via email
            $userName = $account->first_name . ' ' . $account->last_name;
            Mail::to($email)->send(new OtpPasswordResetMail($otpCode, $userName));

            return response()->json([
                'success' => true,
                'message' => 'Verification code sent successfully to your email.',
                'data' => [
                    'email' => $email,
                    'expires_in' => 300
                ]
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to send verification code. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function verifyResetOtpAdmin(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email',
                'otp' => 'required|string|size:6',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $email = $request->email;
            $otpCode = $request->otp;

            // Get account first
            $account = Account::where('email', $email)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'Account not found.'
                ], 404);
            }

            // Get the latest OTP for this account
            $latestOtp = OtpForgotPass::where('account_id', $account->id)
                ->where('is_used', false)
                ->orderBy('created_at', 'desc')
                ->first();

            if (!$latestOtp) {
                return response()->json([
                    'success' => false,
                    'message' => 'No valid OTP found. Please request a new one.'
                ], 400);
            }

            // Check if the submitted OTP matches the latest one
            if ($latestOtp->otp !== $otpCode) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid OTP code. Please use the latest OTP sent to your email.'
                ], 400);
            }

            // Check if OTP is expired
            if (now()->greaterThan($latestOtp->expires_at)) {
                return response()->json([
                    'success' => false,
                    'message' => 'OTP has expired. Please request a new one.'
                ], 400);
            }

            // Do not mark as used here. Only mark as used after a successful password reset.

            return response()->json([
                'success' => true,
                'message' => 'OTP verified successfully. You can now reset your password.'
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'OTP verification failed. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function resetPasswordAdmin(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email',
                'password' => 'required|string|min:8|confirmed',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $email = $request->email;

            // Find account first
            $account = Account::where('email', $email)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'Account not found.'
                ], 404);
            }

            // Check if there's a valid OTP in forgot password table (not expired, within last 10 minutes)
            $recentOtp = OtpForgotPass::where('account_id', $account->id)
                ->where('is_used', false)
                ->where('expires_at', '>', now())
                ->where('created_at', '>', now()->subMinutes(10))
                ->orderBy('created_at', 'desc')
                ->first();

            if (!$recentOtp) {
                return response()->json([
                    'success' => false,
                    'message' => 'Please verify OTP first or OTP session has expired.'
                ], 400);
            }

            // Update password (the Account model will automatically hash it via setPasswordAttribute)
            $account->password = $request->password;
            $account->save();

            // Mark only the specific OTP as used (keep historical data)
            $recentOtp->is_used = true;
            $recentOtp->save();

            return response()->json([
                'success' => true,
                'message' => 'Password reset successfully. You can now login with your new password.'
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Password reset failed. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function forgotPasswordSuperuser(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $email = $request->email;

            // Check if account exists and has warden role
            $account = Account::where('email', $email)->first();

            if (!$account || $account->user_type !== 'warden') {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password'
                ], 401);
            }

            // Do not invalidate previous OTPs here. We keep history and only
            // mark OTPs as used after a successful password reset.

            // Generate 6-digit OTP
            $otpCode = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

            // Store OTP in forgot password table
            OtpForgotPass::create([
                'account_id' => $account->id,
                'otp' => $otpCode,
                'expires_at' => now()->addMinutes(5),
                'is_used' => false
            ]);

            // Send OTP via email
            $userName = $account->first_name . ' ' . $account->last_name;
            Mail::to($email)->send(new OtpPasswordResetMail($otpCode, $userName));

            return response()->json([
                'success' => true,
                'message' => 'OTP has been sent to your email. Please check your inbox.'
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to send OTP. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function verifyResetOtpSuperuser(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email',
                'otp' => 'required|string|size:6',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $email = $request->email;
            $otpCode = $request->otp;

            // Get account first
            $account = Account::where('email', $email)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'Account not found.'
                ], 404);
            }

            // Get the latest OTP for this account
            $latestOtp = OtpForgotPass::where('account_id', $account->id)
                ->where('is_used', false)
                ->orderBy('created_at', 'desc')
                ->first();

            if (!$latestOtp) {
                return response()->json([
                    'success' => false,
                    'message' => 'No valid OTP found. Please request a new one.'
                ], 401);
            }

            // Check if the submitted OTP matches the latest one
            if ($latestOtp->otp !== $otpCode) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid OTP code. Please use the latest OTP sent to your email.'
                ], 401);
            }

            // Check if OTP is expired
            if (now()->greaterThan($latestOtp->expires_at)) {
                return response()->json([
                    'success' => false,
                    'message' => 'OTP has expired. Please request a new one.'
                ], 401);
            }

            // Don't mark as used yet - only mark when password is actually changed
            // Just verify the OTP is valid

            return response()->json([
                'success' => true,
                'message' => 'OTP verified successfully. You can now reset your password.'
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'OTP verification failed. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function resetPasswordSuperuser(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|email',
                'password' => 'required|string|min:8|confirmed',
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            $email = $request->email;

            // Find account first
            $account = Account::where('email', $email)->first();

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'Account not found.'
                ], 404);
            }

            // Verify there's a recent verified OTP (within last 10 minutes from creation)
            $recentOtp = OtpForgotPass::where('account_id', $account->id)
                ->where('is_used', false)
                ->where('expires_at', '>', now())
                ->where('created_at', '>', now()->subMinutes(10))
                ->orderBy('created_at', 'desc')
                ->first();

            if (!$recentOtp) {
                return response()->json([
                    'success' => false,
                    'message' => 'Please verify OTP first or OTP session has expired.'
                ], 400);
            }

            // Update password (the Account model will automatically hash it via setPasswordAttribute)
            $account->password = $request->password;
            $account->save();

            // Mark only the specific OTP as used (keep historical data)
            $recentOtp->is_used = true;
            $recentOtp->save();

            return response()->json([
                'success' => true,
                'message' => 'Password reset successfully. You can now login with your new password.'
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Password reset failed. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Send OTP for jail officer login
     */
    public function sendOtpJO(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|string|email',
                'password' => 'required|string',
                'user_type' => 'required|string'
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

            // Check if account is disabled
            if ($account->acc_disable) {
                return response()->json([
                    'success' => false,
                    'message' => 'Your account has been disabled. Please contact the administrator.'
                ], 403);
            }

            // Validate user type is jail_officer
            if ($account->user_type !== 'jail_officer') {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid email or password'
                ], 401);
            }

            // Do not invalidate previous OTPs here. We keep history and only
            // mark OTPs as used after a successful login verification.

            // Generate new OTP
            $otpCode = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

            Otp::create([
                'account_id' => $account->id,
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
     * Verify OTP and complete jail officer login
     */
    public function verifyOtpJO(Request $request)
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

            // Get account first
            $account = Account::where('email', $request->email)->first();

            if (!$account || $account->user_type !== 'jail_officer') {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid account'
                ], 401);
            }

            // Get the latest OTP for this account
            $latestOtp = Otp::where('account_id', $account->id)
                ->where('is_used', false)
                ->orderBy('created_at', 'desc')
                ->first();

            if (!$latestOtp) {
                return response()->json([
                    'success' => false,
                    'message' => 'No valid OTP found. Please request a new one.'
                ], 401);
            }

            // Check if the submitted OTP matches the latest one
            if ($latestOtp->otp !== $request->otp) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid OTP code. Please use the latest OTP sent to your email.'
                ], 401);
            }

            if (now()->greaterThan($latestOtp->expires_at)) {
                return response()->json([
                    'success' => false,
                    'message' => 'OTP has expired. Please request a new one.'
                ], 401);
            }

            // Mark OTP as used
            $latestOtp->is_used = true;
            $latestOtp->save();

            $token = $account->createToken('auth-token')->plainTextToken;

            return response()->json([
                'success' => true,
                'message' => 'Login successful',
                'data' => [
                    'id' => $account->id,
                    'first_name' => $account->first_name,
                    'middle_name' => $account->middle_name,
                    'last_name' => $account->last_name,
                    'email' => $account->email,
                    'user_type' => $account->user_type,
                    'role' => 'jail_officer',
                    'full_name' => $account->full_name,
                    'token' => $token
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
     * Send forgot password OTP for jail officer
     */
    public function forgotPasswordJO(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|string|email'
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
                    'message' => 'No account found with this email address'
                ], 404);
            }

            // Validate user type is jail_officer
            if ($account->user_type !== 'jail_officer') {
                return response()->json([
                    'success' => false,
                    'message' => 'No jail officer account found with this email address'
                ], 404);
            }

            // Do not invalidate previous OTPs here. We keep history and only
            // mark OTPs as used after a successful password reset.

            // Generate new OTP
            $otpCode = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

            OtpForgotPass::create([
                'account_id' => $account->id,
                'otp' => $otpCode,
                'expires_at' => now()->addMinutes(5),
                'is_used' => false
            ]);

            $userName = $account->full_name;
            Mail::to($request->email)->send(new OtpPasswordResetMail($otpCode, $userName));

            return response()->json([
                'success' => true,
                'message' => 'Password reset OTP sent successfully to your email',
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
     * Verify reset OTP for jail officer
     */
    public function verifyResetOtpJO(Request $request)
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

            $account = Account::where('email', $request->email)->first();
            
            if (!$account || $account->user_type !== 'jail_officer') {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid account'
                ], 401);
            }

            // Get the latest OTP for this account
            $latestOtp = OtpForgotPass::where('account_id', $account->id)
                ->where('is_used', false)
                ->orderBy('created_at', 'desc')
                ->first();

            if (!$latestOtp) {
                return response()->json([
                    'success' => false,
                    'message' => 'No valid OTP found. Please request a new one.'
                ], 401);
            }

            // Check if the submitted OTP matches the latest one
            if ($latestOtp->otp !== $request->otp) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid OTP code. Please use the latest OTP sent to your email.'
                ], 401);
            }

            if (now()->greaterThan($latestOtp->expires_at)) {
                return response()->json([
                    'success' => false,
                    'message' => 'OTP has expired. Please request a new one.'
                ], 401);
            }

            // Don't mark as used yet - only mark when password is actually changed
            // Just verify the OTP is valid

            return response()->json([
                'success' => true,
                'message' => 'OTP verified successfully. You can now reset your password.'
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
     * Reset password for jail officer
     */
    public function resetPasswordJO(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|string|email',
                'password' => 'required|string|min:8|confirmed'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 400);
            }

            $email = $request->email;

            $account = Account::where('email', $email)->first();

            if (!$account || $account->user_type !== 'jail_officer') {
                return response()->json([
                    'success' => false,
                    'message' => 'Account not found'
                ], 404);
            }

            // Verify there's a valid OTP (not expired, within last 10 minutes)
            $recentOtp = OtpForgotPass::where('account_id', $account->id)
                ->where('is_used', false)
                ->where('expires_at', '>', now())
                ->where('created_at', '>', now()->subMinutes(10))
                ->orderBy('created_at', 'desc')
                ->first();

            if (!$recentOtp) {
                return response()->json([
                    'success' => false,
                    'message' => 'OTP verification expired. Please start the password reset process again.'
                ], 401);
            }

            // Update password
            $account->password = $request->password;
            $account->save();

            // Mark only the specific OTP as used (keep historical data)
            $recentOtp->is_used = true;
            $recentOtp->save();

            return response()->json([
                'success' => true,
                'message' => 'Password reset successfully. You can now login with your new password.'
            ], 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Password reset failed. Please try again.',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update user theme preference
     */
    public function updateTheme(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'user_id' => 'required|integer|exists:account,id',
                'is_darkmode' => 'required|boolean'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 400);
            }

            $account = Account::find($request->user_id);
            
            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'User not found'
                ], 404);
            }

            $account->is_darkmode = $request->is_darkmode;
            $account->save();

            return response()->json([
                'success' => true,
                'message' => 'Theme preference updated successfully',
                'data' => [
                    'is_darkmode' => $account->is_darkmode
                ]
            ], 200);

        } catch (Exception $e) {
            Log::error('Theme update error:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Failed to update theme preference',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Change user password
     */
    public function changePassword(Request $request)
    {
        try {
            // Validate the request
            $validator = Validator::make($request->all(), [
                'user_id' => 'required|integer',
                'current_password' => 'required|string',
                'new_password' => 'required|string|min:6',
                'confirm_password' => 'required|string|same:new_password'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'Validation failed',
                    'errors' => $validator->errors()
                ], 422);
            }

            // Find the user account
            $account = Account::find($request->user_id);

            if (!$account) {
                return response()->json([
                    'success' => false,
                    'message' => 'User account not found'
                ], 404);
            }

            // Verify current password
            if (!Hash::check($request->current_password, $account->password)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Current password is incorrect'
                ], 401);
            }

            // Update the password (mutator will handle hashing)
            $account->password = $request->new_password;
            $account->save();

            return response()->json([
                'success' => true,
                'message' => 'Password changed successfully'
            ], 200);

        } catch (Exception $e) {
            Log::error('Change password error:', ['error' => $e->getMessage()]);
            return response()->json([
                'success' => false,
                'message' => 'Failed to change password',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}