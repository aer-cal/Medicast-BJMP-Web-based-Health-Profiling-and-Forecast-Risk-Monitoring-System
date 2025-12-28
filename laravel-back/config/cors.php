<?php

return [
    'paths' => ['api/*'],
    'allowed_methods' => ['POST', 'GET', 'DELETE', 'PUT', 'OPTIONS'],
    // Allow production app domain and local dev
    'allowed_origins' => ['https://app.bjmpmedicast.com', 'http://localhost:3000'],
    'allowed_headers' => ['Content-Type', 'Accept', 'X-Requested-With', 'Authorization'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => true,

];
