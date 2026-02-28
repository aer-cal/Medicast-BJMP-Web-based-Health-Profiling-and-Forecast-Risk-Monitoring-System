/**
 * CRA Dev Server Security Headers
 * Fixes ZAP alerts on http://localhost:3000
 * 
 * This file is automatically loaded by Create React App's dev server.
 */
module.exports = function (app) {
  app.use((req, res, next) => {
    // Fix: Missing Anti-clickjacking Header
    res.setHeader('X-Frame-Options', 'DENY');

    // Fix: X-Content-Type-Options Header Missing
    res.setHeader('X-Content-Type-Options', 'nosniff');

    // Fix: Server Leaks Information via X-Powered-By
    res.removeHeader('X-Powered-By');

    // Fix: Cross-Domain Misconfiguration
    // Override the wildcard Access-Control-Allow-Origin: * with specific origin
    res.setHeader('Access-Control-Allow-Origin', 'http://localhost:3000');

    // Fix: Additional security
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');

    next();
  });
};
