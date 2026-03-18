<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your Account Password</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
        }
        .email-container {
            max-width: 600px;
            margin: 20px auto;
            background-color: #ffffff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .header {
            background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 24px;
        }
        .content {
            padding: 40px 30px;
            text-align: center;
        }
        .greeting {
            font-size: 18px;
            margin-bottom: 20px;
            color: #333;
        }
        .message {
            font-size: 16px;
            color: #666;
            margin-bottom: 30px;
        }
        .password-box {
            background-color: #f8f9fa;
            border: 2px dashed #3b82f6;
            border-radius: 8px;
            padding: 20px;
            margin: 30px 0;
        }
        .password-label {
            font-size: 14px;
            color: #666;
            margin-bottom: 10px;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .password-code {
            font-size: 36px;
            font-weight: bold;
            color: #1e40af;
            letter-spacing: 8px;
            margin: 10px 0;
            font-family: 'Courier New', monospace;
        }
        .info-note {
            font-size: 14px;
            color: #059669;
            margin-top: 15px;
        }
        .login-box {
            background-color: #eff6ff;
            border: 1px solid #bfdbfe;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0 30px;
            text-align: center;
        }
        .login-label {
            font-size: 14px;
            color: #1e3a8a;
            margin-bottom: 12px;
            font-weight: 600;
        }
        .login-button {
            display: inline-block;
            background: linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%);
            color: #ffffff !important;
            text-decoration: none;
            padding: 10px 18px;
            border-radius: 6px;
            font-size: 14px;
            font-weight: 600;
            margin-bottom: 10px;
        }
        .login-link {
            font-size: 12px;
            color: #475569;
            word-break: break-all;
        }
        .warning {
            background-color: #fef3c7;
            border-left: 4px solid #f59e0b;
            padding: 15px;
            margin: 20px 0;
            text-align: left;
        }
        .warning-title {
            font-weight: bold;
            color: #92400e;
            margin-bottom: 5px;
        }
        .warning-text {
            font-size: 14px;
            color: #78350f;
        }
        .footer {
            background-color: #f8f9fa;
            padding: 20px 30px;
            text-align: center;
            font-size: 12px;
            color: #666;
            border-top: 1px solid #e5e7eb;
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="header">
            <h1>🔐 BJMP Management System</h1>
            <p style="margin: 10px 0 0 0; font-size: 14px;">Bureau of Jail Management and Penology</p>
        </div>
        
        <div class="content">
            <div class="greeting">
                Hello {{ $userName }},
            </div>
            
            <div class="message">
                Your account has been successfully created in the BJMP MediCast system. Below is your temporary password to access your account:
            </div>
            
            <div class="password-box">
                <div class="password-label">Your Temporary Password</div>
                <div class="password-code">{{ $password }}</div>
                <div class="info-note">✓ Please change this password after your first login</div>
            </div>

            <div class="login-box">
                <div class="login-label">Use this login page based on your role:</div>
                <a href="{{ $loginUrl }}" class="login-button" target="_blank" rel="noopener noreferrer">Open Login Page</a>
                <div class="login-link">{{ $loginUrl }}</div>
            </div>
            
            <div class="warning">
                <div class="warning-title">⚠️ Security Notice</div>
                <div class="warning-text">
                    Never share this password with anyone. BJMP staff will never ask for your password.
                    If you didn't request this account, please contact your system administrator immediately.
                </div>
            </div>
        </div>
        
        <div class="footer">
            <p>This is an automated message from BJMP Management System.</p>
            <p>© {{ date('Y') }} Bureau of Jail Management and Penology. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
