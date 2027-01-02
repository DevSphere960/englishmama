<?php

namespace App\Support;

use App\Models\Homework;
use App\Models\HomeworkStudent;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Homework files are private: stored outside the public folder and always sent as a download. */
class HomeworkFiles
{
    public const RULE = 'nullable|file|max:10240|extensions:pdf,doc,docx,txt,jpg,jpeg,png,webp,mp3,m4a,wav,ogg,webm';

    public const MESSAGES = [
        'file.max' => 'The file is too big. The limit is 10 MB.',
        'file.extensions' => 'Please use a PDF, Word document, photo or audio recording.',
        'file.uploaded' => 'The file could not be uploaded. It may be too big.',
    ];

    public static function attach(Homework|HomeworkStudent $row, ?UploadedFile $file): void
    {
        if (! $file) {
            return;
        }
        $old = $row->file_path;
        $path = $file->storeAs('homework', Str::uuid().'.'.strtolower($file->getClientOriginalExtension()), 'local');
        abort_if($path === false, 500, 'The file could not be saved on the server. Please try again.');
        $row->file_path = $path;
        $row->file_name = Str::limit($file->getClientOriginalName(), 190, '');
        self::delete($old);
    }

    public static function delete(?string $path): void
    {
        if ($path) {
            Storage::disk('local')->delete($path);
        }
    }

    public static function download(Homework|HomeworkStudent $row): StreamedResponse
    {
        abort_unless($row->file_path && Storage::disk('local')->exists($row->file_path), 404);

        return Storage::disk('local')->download($row->file_path, $row->file_name ?: 'homework', ['X-Content-Type-Options' => 'nosniff']);
    }
}
