<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Otp;
use App\Models\OtpForgotPass;
use Exception;

class AuditController extends Controller
{
    /**
     * Get login audit logs from OTP tables
     */
    public function getLoginLogs(Request $request)
    {
        try {
            // Fetch login OTPs with account information
            $loginOtps = Otp::with('account')
                ->orderBy('created_at', 'desc')
                ->get()
                ->map(function ($otp) {
                    return [
                        'id' => $otp->id,
                        'user_id' => $otp->account_id,
                        'username' => $otp->account ? ($otp->account->first_name . ' ' . $otp->account->last_name) : 'N/A',
                        'first_name' => $otp->account ? $otp->account->first_name : null,
                        'middle_name' => $otp->account ? $otp->account->middle_name : null,
                        'last_name' => $otp->account ? $otp->account->last_name : null,
                        'email' => $otp->account ? $otp->account->email : 'N/A',
                        'user_type' => $otp->account ? $otp->account->user_type : 'unknown',
                        'login_time' => $otp->created_at,
                        'created_at' => $otp->created_at,
                        'status' => $otp->is_used ? 'success' : 'failed',
                        'ip_address' => 'Unknown',
                        'user_agent' => 'Login OTP',
                        'type' => 'login'
                    ];
                });

            // Fetch password reset OTPs with account information
            $resetOtps = OtpForgotPass::with('account')
                ->orderBy('created_at', 'desc')
                ->get()
                ->map(function ($otp) {
                    return [
                        'id' => 'reset_' . $otp->id,
                        'user_id' => $otp->account_id,
                        'username' => $otp->account ? ($otp->account->first_name . ' ' . $otp->account->last_name) : 'N/A',
                        'first_name' => $otp->account ? $otp->account->first_name : null,
                        'middle_name' => $otp->account ? $otp->account->middle_name : null,
                        'last_name' => $otp->account ? $otp->account->last_name : null,
                        'email' => $otp->account ? $otp->account->email : 'N/A',
                        'user_type' => $otp->account ? $otp->account->user_type : 'unknown',
                        'login_time' => $otp->created_at,
                        'created_at' => $otp->created_at,
                        'status' => $otp->is_used ? 'success' : 'failed',
                        'ip_address' => 'Unknown',
                        'user_agent' => 'Password Reset',
                        'type' => 'password_reset'
                    ];
                });

            // Merge both collections and sort by created_at descending
            $allLogs = $loginOtps->concat($resetOtps)
                ->sortByDesc('created_at')
                ->values()
                ->all();

            return response()->json($allLogs, 200);

        } catch (Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch audit logs',
                'error' => $e->getMessage()
            ], 500);
        }
    }
}
