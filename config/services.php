<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'google' => [
        'client_id' => env('GOOGLE_CLIENT_ID'),
        'client_secret' => env('GOOGLE_CLIENT_SECRET'),
        'redirect' => env('GOOGLE_REDIRECT_URI', env('APP_URL').'/auth/google/callback'),
    ],

    'paypal' => [
        'client_id' => env('PAYPAL_CLIENT_ID'),
        'secret' => env('PAYPAL_CLIENT_SECRET', env('PAYPAL_SECRET')),
        'mode' => env('PAYPAL_MODE', 'sandbox'),
    ],

    'stripe' => [
        'key' => env('STRIPE_KEY'),
        'secret' => env('STRIPE_SECRET_KEY', env('STRIPE_SECRET')),
    ],

    // Used only when the coach has not saved Cloudflare details in Settings
    'r2' => [
        'account_id' => env('CLOUDFLARE_R2_ACCOUNT_ID', ''),
        'access_key_id' => env('CLOUDFLARE_R2_ACCESS_KEY_ID', ''),
        'secret_access_key' => env('CLOUDFLARE_R2_SECRET_ACCESS_KEY', ''),
        'bucket' => env('CLOUDFLARE_R2_BUCKET', ''),
        'public_url' => env('CLOUDFLARE_R2_PUBLIC_URL', ''),
    ],

];
