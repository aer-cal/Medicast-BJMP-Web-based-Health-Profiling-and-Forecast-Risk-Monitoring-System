<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class SecurityHeaders
{
    public function handle(Request $request, Closure $next)
    {
        $response = $next($request);

        // 1. Fix: Content Security Policy (CSP) Header Not Set
        //    Fix: CSP Failure to Define Directive with No Fallback
        $response->headers->set(
            'Content-Security-Policy',
            "default-src 'self'; " .
            "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " .
            "style-src 'self' 'unsafe-inline'; " .
            "img-src 'self' data: blob: https://api.bjmpmedicast.com; " .
            "font-src 'self' data:; " .
            "connect-src 'self' http://localhost:8000 https://app.bjmpmedicast.com https://api.bjmpmedicast.com; " .
            "frame-ancestors 'none';"
        );

        // 2. Fix: Missing Anti-clickjacking Header
        $response->headers->set('X-Frame-Options', 'DENY');

        // 3. Fix: X-Content-Type-Options Header Missing
        $response->headers->set('X-Content-Type-Options', 'nosniff');

        // 4. Fix: Server Leaks Information via "X-Powered-By"
        $response->headers->remove('X-Powered-By');
        $response->headers->set('Server', '');

        // 5. Bonus: Additional security headers
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->headers->set('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');

        return $response;
    }
}
