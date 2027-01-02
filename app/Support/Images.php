<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;

/**
 * Makes cover pictures light: at most 900px on the long side, saved as WebP.
 * Anything that cannot be made smaller safely is left exactly as it was.
 */
class Images
{
    public const MAX_EDGE = 900;

    public static function shrinkUpload(UploadedFile $file): UploadedFile
    {
        $webp = self::toWebp((string) $file->getRealPath());

        if ($webp === null) {
            return $file;
        }

        $tmp = tempnam(sys_get_temp_dir(), 'cover');
        file_put_contents($tmp, $webp);

        return new UploadedFile($tmp, 'cover.webp', 'image/webp', null, true);
    }

    /** The lighter WebP version of a JPG or PNG, or null when there is nothing to gain. */
    public static function toWebp(string $path): ?string
    {
        if (! function_exists('imagewebp') || ! is_file($path)) {
            return null;
        }

        $info = @getimagesize($path);

        // Only JPG and PNG: SVG and WebP are already light, GIF may be animated.
        // Very large photos are skipped so the server does not run out of memory.
        if (! $info || ! in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG], true) || $info[0] * $info[1] > 16_000_000) {
            return null;
        }

        $image = $info[2] === IMAGETYPE_JPEG ? @imagecreatefromjpeg($path) : @imagecreatefrompng($path);

        if (! $image) {
            return null;
        }

        // Phone photos store their rotation separately, and WebP would lose it.
        if ($info[2] === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
            $exif = @exif_read_data($path) ?: [];
            $angle = [3 => 180, 6 => -90, 8 => 90][$exif['Orientation'] ?? 1] ?? 0;
            $image = $angle ? (imagerotate($image, $angle, 0) ?: $image) : $image;
        }

        $scale = min(1, self::MAX_EDGE / max(imagesx($image), imagesy($image)));
        $width = max(1, (int) round(imagesx($image) * $scale));
        $height = max(1, (int) round(imagesy($image) * $scale));

        $small = imagecreatetruecolor($width, $height);
        imagealphablending($small, false);
        imagesavealpha($small, true);
        imagecopyresampled($small, $image, 0, 0, 0, 0, $width, $height, imagesx($image), imagesy($image));

        ob_start();
        $ok = imagewebp($small, null, 82);
        $webp = (string) ob_get_clean();

        return $ok && $webp !== '' && strlen($webp) < filesize($path) ? $webp : null;
    }
}
