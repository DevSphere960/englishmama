<?php

namespace App\Support;

use App\Models\PdfSignatureSetting;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use setasign\Fpdi\Tcpdf\Fpdi;
use Symfony\Component\Process\ExecutableFinder;
use Symfony\Component\Process\Process;
use Throwable;

/**
 * Stamps the coach's signature (name, website, optional logo) diagonally over
 * every page of an existing PDF and writes the result to a new file.
 */
class PdfSigner
{
    private const FONT = 'dejavusans'; // has Polish letters

    /** @return int number of pages signed */
    public static function sign(string $input, string $output, PdfSignatureSetting $s): int
    {
        try {
            return self::stamp($input, $output, $s);
        } catch (Throwable $first) {
            // Newer PDFs (compressed cross-references) can't be read directly:
            // rewrite them in an older format with Ghostscript when it is installed.
            $converted = self::downgrade($input);
            if ($converted === null) {
                throw new RuntimeException(self::friendly($first), 0, $first);
            }
            try {
                return self::stamp($converted, $output, $s);
            } catch (Throwable $second) {
                throw new RuntimeException(self::friendly($second), 0, $second);
            } finally {
                @unlink($converted);
            }
        }
    }

    /** A one-page sample, so the coach can see the result without uploading anything. */
    public static function sample(string $output, PdfSignatureSetting $s): void
    {
        $pdf = self::make();
        $w = 595.28;
        $h = 841.89;
        $pdf->AddPage('P', [$w, $h]);

        $pdf->SetFont(self::FONT, 'B', 22);
        $pdf->SetTextColor(40, 36, 46);
        $pdf->Text(50, 60, 'Sample worksheet');
        $pdf->SetFont(self::FONT, '', 11);
        $pdf->SetTextColor(120, 114, 128);
        $pdf->Text(50, 92, 'This is what your signature looks like on a page.');
        $pdf->SetFillColor(236, 232, 240);
        for ($y = 130; $y < $h - 120; $y += 26) {
            $pdf->Rect(50, $y, $w - 100 - (($y / 26) % 3) * 40, 8, 'F');
        }

        self::overlay($pdf, $w, $h, $s);
        $pdf->Output($output, 'F');
    }

    private static function stamp(string $input, string $output, PdfSignatureSetting $s): int
    {
        $pdf = self::make();
        $pages = $pdf->setSourceFile($input);

        for ($i = 1; $i <= $pages; $i++) {
            $tpl = $pdf->importPage($i);
            $size = $pdf->getTemplateSize($tpl);
            $pdf->AddPage($size['width'] > $size['height'] ? 'L' : 'P', [$size['width'], $size['height']]);
            $pdf->useTemplate($tpl);
            self::overlay($pdf, $size['width'], $size['height'], $s);
        }

        $pdf->Output($output, 'F');

        return $pages;
    }

    private static function make(): Fpdi
    {
        $pdf = new Fpdi('P', 'pt', 'A4', true, 'UTF-8', false);
        $pdf->setPrintHeader(false);
        $pdf->setPrintFooter(false);
        $pdf->SetMargins(0, 0, 0);
        $pdf->SetCellPadding(0);
        $pdf->SetAutoPageBreak(false, 0);
        $pdf->SetCreator('EnglishMama');
        $pdf->SetAuthor('EnglishMama');

        return $pdf;
    }

    private static function overlay(Fpdi $pdf, float $w, float $h, PdfSignatureSetting $s): void
    {
        $url = trim((string) $s->url);
        $text = trim((string) $s->text) ?: 'EnglishMama';
        [$r, $g, $b] = self::rgb($s->color);
        $opacity = max(0.03, min(0.9, $s->opacity / 100));
        $logo = self::logoFile($s);
        $logoRatio = 1.0;
        if ($logo && ($info = @getimagesize($logo)) && $info[1] > 0) {
            $logoRatio = $info[0] / $info[1];
        }

        $fs = (float) $s->font_size * ($s->layout === 'center' ? 1.8 : 1.0);

        // Measure one stamp (logo, name, website), shrinking it if it is wider than the page allows
        $measure = function (float $fs) use ($pdf, $text, $url, $logo, $logoRatio) {
            $pdf->SetFont(self::FONT, 'B', $fs);
            $tw = $pdf->GetStringWidth($text);
            $urlFs = max(7.0, $fs * 0.4);
            $pdf->SetFont(self::FONT, '', $urlFs);
            $uw = $url !== '' ? $pdf->GetStringWidth($url) : 0.0;
            $logoH = $logo ? $fs * 1.3 : 0.0;
            $logoW = $logoH * $logoRatio;
            $tileW = max($tw, $uw, $logoW);
            $tileH = ($logo ? $logoH + 6 : 0) + $fs * 1.15 + ($url !== '' ? $urlFs * 1.4 : 0);

            return compact('tw', 'uw', 'urlFs', 'logoH', 'logoW', 'tileW', 'tileH');
        };
        $m = $measure($fs);
        if ($s->layout === 'center' && $m['tileW'] > $w * 0.82) {
            $fs *= ($w * 0.82) / $m['tileW'];
            $m = $measure($fs);
        }

        $cx = $w / 2;
        $cy = $h / 2;

        $drawTile = function (float $x, float $y) use ($pdf, $text, $url, $logo, $fs, $m) {
            $yy = $y;
            if ($logo) {
                $pdf->Image($logo, $x + ($m['tileW'] - $m['logoW']) / 2, $yy, $m['logoW'], $m['logoH'], '', '', '', false, 200);
                $yy += $m['logoH'] + 6;
            }
            $pdf->SetFont(self::FONT, 'B', $fs);
            $pdf->Text($x + ($m['tileW'] - $m['tw']) / 2, $yy, $text);
            $yy += $fs * 1.15;
            if ($url !== '') {
                $pdf->SetFont(self::FONT, '', $m['urlFs']);
                $pdf->Text($x + ($m['tileW'] - $m['uw']) / 2, $yy, $url);
            }
        };

        $pdf->StartTransform();
        $pdf->SetAlpha($opacity);
        $pdf->SetTextColor($r, $g, $b);
        $pdf->Rotate((float) $s->angle, $cx, $cy);

        if ($s->layout === 'center') {
            $drawTile($cx - $m['tileW'] / 2, $cy - $m['tileH'] / 2);
        } else {
            $gap = max(0, min(100, $s->spacing)) / 100;
            $stepX = $m['tileW'] * (1 + $gap * 1.2) + 28;
            $stepY = $m['tileH'] * (1 + $gap * 1.5) + 22;
            $diag = hypot($w, $h);
            $row = 0;
            for ($y = $cy - $diag / 2; $y < $cy + $diag / 2; $y += $stepY, $row++) {
                $offset = $row % 2 ? $stepX / 2 : 0;
                for ($x = $cx - $diag / 2 - $offset; $x < $cx + $diag / 2; $x += $stepX) {
                    $drawTile($x, $y);
                }
            }
        }
        $pdf->StopTransform();

        // Small clickable line at the bottom of every page
        if ($s->footer_enabled) {
            $line = trim(implode('  ·  ', array_filter([trim((string) $s->footer_text), $url])));
            if ($line !== '') {
                $pdf->SetFont(self::FONT, '', 8);
                $pdf->SetTextColor(110, 104, 118);
                $lw = $pdf->GetStringWidth($line);
                $x = ($w - $lw) / 2;
                $y = $h - 20;
                $pdf->Text($x, $y, $line);
                if ($url !== '') {
                    $pdf->Link($x, $y, $lw, 11, preg_match('#^https?://#i', $url) ? $url : 'https://'.$url);
                }
            }
        }
    }

    private static function logoFile(PdfSignatureSetting $s): ?string
    {
        if (! $s->use_logo || ! $s->logo_path) {
            return null;
        }
        $path = Storage::disk('public')->path($s->logo_path);

        return is_file($path) ? $path : null;
    }

    /** @return array{0:int,1:int,2:int} */
    private static function rgb(string $hex): array
    {
        $hex = ltrim($hex, '#');
        if (strlen($hex) !== 6 || ! ctype_xdigit($hex)) {
            return [224, 6, 122];
        }

        return [hexdec(substr($hex, 0, 2)), hexdec(substr($hex, 2, 2)), hexdec(substr($hex, 4, 2))];
    }

    private static function downgrade(string $input): ?string
    {
        $gs = (new ExecutableFinder)->find('gs', null, ['/opt/homebrew/bin', '/usr/local/bin', '/usr/bin', '/opt/local/bin']);
        if (! $gs) {
            return null;
        }
        $out = tempnam(sys_get_temp_dir(), 'em_pdf_').'.pdf';
        $process = new Process([$gs, '-q', '-dNOPAUSE', '-dBATCH', '-dSAFER', '-sDEVICE=pdfwrite', '-dCompatibilityLevel=1.4', '-sOutputFile='.$out, $input]);
        $process->setTimeout(120);
        $process->run();

        return $process->isSuccessful() && is_file($out) && filesize($out) > 0 ? $out : null;
    }

    private static function friendly(Throwable $e): string
    {
        $m = strtolower($e->getMessage());
        if (str_contains($m, 'encrypt') || str_contains($m, 'password')) {
            return 'This PDF is password-protected. Remove the password first, then try again.';
        }

        return 'We could not read this PDF. Open it in your browser or Preview, choose Print → Save as PDF, and upload that copy instead.';
    }
}
