<?php

namespace App\Services;

use App\Models\SiteSetting;
use GuzzleHttp\Psr7\Utils;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class CloudflareR2Service
{
    protected string $accountId;

    protected string $accessKeyId;

    protected string $secretAccessKey;

    protected string $bucket;

    protected string $publicUrl;

    public function __construct()
    {
        $settings = SiteSetting::whereIn('key', [
            'r2_account_id',
            'r2_access_key_id',
            'r2_secret_access_key',
            'r2_bucket',
            'r2_public_url',
        ])->pluck('value', 'key');

        $this->accountId = trim((string) ($settings['r2_account_id'] ?? config('services.r2.account_id')));
        $this->accessKeyId = trim((string) ($settings['r2_access_key_id'] ?? config('services.r2.access_key_id')));
        $this->secretAccessKey = trim((string) ($settings['r2_secret_access_key'] ?? config('services.r2.secret_access_key')));
        $this->bucket = trim((string) ($settings['r2_bucket'] ?? config('services.r2.bucket')));
        $this->publicUrl = rtrim(trim((string) ($settings['r2_public_url'] ?? config('services.r2.public_url'))), '/');
    }

    public function isConfigured(): bool
    {
        return $this->accountId !== ''
            && $this->accessKeyId !== ''
            && $this->secretAccessKey !== ''
            && $this->bucket !== ''
            && $this->publicUrl !== '';
    }

    /**
     * Upload a file directly to Cloudflare R2 using AWS Signature Version 4.
     */
    public function upload(UploadedFile $file, string $directory): string
    {
        if (! $this->isConfigured()) {
            throw new RuntimeException('Cloudflare R2 is not configured yet. Please add your R2 credentials in Coach Studio → Settings.');
        }

        $ext = strtolower($file->getClientOriginalExtension() ?: 'bin');
        $key = trim($directory, '/').'/'.date('Y/m').'/'.Str::random(24).'.'.$ext;
        $host = "{$this->accountId}.r2.cloudflarestorage.com";
        $uri = "/{$this->bucket}/{$key}";
        $endpoint = "https://{$host}{$uri}";

        $amzDate = gmdate('Ymd\THis\Z');
        $dateStamp = gmdate('Ymd');
        $region = 'auto';
        $service = 's3';
        $payloadHash = 'UNSIGNED-PAYLOAD';
        $contentType = $file->getMimeType() ?: 'application/octet-stream';

        $canonicalHeaders = "host:{$host}\nx-amz-content-sha256:{$payloadHash}\nx-amz-date:{$amzDate}\n";
        $signedHeaders = 'host;x-amz-content-sha256;x-amz-date';

        $canonicalRequest = "PUT\n{$uri}\n\n{$canonicalHeaders}\n{$signedHeaders}\n{$payloadHash}";
        $algorithm = 'AWS4-HMAC-SHA256';
        $credentialScope = "{$dateStamp}/{$region}/{$service}/aws4_request";
        $stringToSign = "{$algorithm}\n{$amzDate}\n{$credentialScope}\n".hash('sha256', $canonicalRequest);

        $kDate = hash_hmac('sha256', $dateStamp, "AWS4{$this->secretAccessKey}", true);
        $kRegion = hash_hmac('sha256', $region, $kDate, true);
        $kService = hash_hmac('sha256', $service, $kRegion, true);
        $kSigning = hash_hmac('sha256', 'aws4_request', $kService, true);
        $signature = hash_hmac('sha256', $stringToSign, $kSigning);

        $authorization = "{$algorithm} Credential={$this->accessKeyId}/{$credentialScope}, SignedHeaders={$signedHeaders}, Signature={$signature}";

        $stream = fopen($file->getRealPath(), 'rb');
        if ($stream === false) {
            throw new RuntimeException('Unable to read uploaded file for Cloudflare R2 transfer.');
        }

        try {
            $response = Http::timeout(600)
                ->withHeaders([
                    'Host' => $host,
                    'x-amz-date' => $amzDate,
                    'x-amz-content-sha256' => $payloadHash,
                    'Authorization' => $authorization,
                    'Content-Type' => $contentType,
                ])
                ->withBody(Utils::streamFor($stream), $contentType)
                ->put($endpoint);
        } finally {
            if (is_resource($stream)) {
                fclose($stream);
            }
        }

        if (! $response->successful()) {
            throw new RuntimeException('Cloudflare R2 upload failed (HTTP '.$response->status().'): '.$response->body());
        }

        return "{$this->publicUrl}/{$key}";
    }
}
