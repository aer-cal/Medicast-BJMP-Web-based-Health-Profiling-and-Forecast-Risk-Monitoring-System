<?php

return [
    'paths' => ['api/*'],
    'allowed_methods' => ['POST', 'GET', 'DELETE', 'PUT', 'PATCH', 'OPTIONS'],
    // Fix: Cross-Domain Misconfiguration - only allow specific trusted origins
    'allowed_origins' => ['https://app.bjmpmedicast.com', 'http://localhost:3000'],
    // Do NOT use wildcard: ['*'] - that causes Cross-Domain Misconfiguration
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['Content-Type', 'Accept', 'X-Requested-With', 'Authorization'],
    'exposed_headers' => [],
    'max_age' => 600,
    'supports_credentials' => true,

];
