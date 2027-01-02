<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ChunkUploadController extends Controller
{
    private const FOLDERS = [
        'stories/media' => ['mp4', 'webm', 'mov', 'm4v'],
        'demo-lessons/media' => ['mp4', 'webm', 'mov', 'm4v'],
        'materials/files' => ['pdf', 'zip', 'mp3', 'mp4', 'webm', 'mov'],
        'materials/trials' => ['mp4', 'webm', 'mov', 'm4v'],
    ];

    private const MAX_BYTES = 2147483648; // 2 GB (worksheet files)

    /** Stories, shorts and demo lessons are videos, so they stay small: 100 MB. */
    private const VIDEO_MAX_BYTES = 104857600;

    public function chunk(Request $request): JsonResponse
    {
        $data = $request->validate([
            'upload_id' => 'required|uuid',
            'index' => 'required|integer|min:0|max:999',
            'chunk' => 'required|file|max:6144', // KB
        ]);

        $this->removeOldChunks();

        $request->file('chunk')->move($this->chunkDir($data['upload_id']), (string) $data['index']);

        return response()->json(['ok' => true]);
    }

    public function finish(Request $request): JsonResponse
    {
        $data = $request->validate([
            'upload_id' => 'required|uuid',
            'total' => 'required|integer|min:1|max:1000',
            'name' => 'required|string|max:255',
            'folder' => 'required|string|in:'.implode(',', array_keys(self::FOLDERS)),
        ]);

        $ext = strtolower(pathinfo($data['name'], PATHINFO_EXTENSION));
        abort_unless(in_array($ext, self::FOLDERS[$data['folder']], true), 422, 'This file type is not allowed.');

        $dir = $this->chunkDir($data['upload_id']);
        $size = 0;
        for ($i = 0; $i < $data['total']; $i++) {
            abort_unless(is_file("{$dir}/{$i}"), 422, 'A piece is missing. Please upload again.');
            $size += filesize("{$dir}/{$i}");
        }
        if (in_array($data['folder'], ['stories/media', 'demo-lessons/media', 'materials/trials'], true)) {
            abort_if($size > self::VIDEO_MAX_BYTES, 422, 'This video is larger than 100 MB. Please make it smaller or paste a YouTube link instead.');
        }
        abort_if($size > self::MAX_BYTES, 422, 'File is larger than 2 GB.');

        $path = $data['folder'].'/'.Str::random(40).'.'.$ext;
        Storage::disk('public')->makeDirectory($data['folder']);

        $out = fopen(Storage::disk('public')->path($path), 'wb');
        abort_if($out === false, 500, 'The file could not be saved on the server. Please try again.');
        for ($i = 0; $i < $data['total']; $i++) {
            $in = fopen("{$dir}/{$i}", 'rb');
            abort_if($in === false, 500, 'The file could not be saved on the server. Please try again.');
            stream_copy_to_stream($in, $out);
            fclose($in);
        }
        fclose($out);
        File::deleteDirectory($dir);

        Cache::put('upload:'.$data['upload_id'], $path, now()->addHours(6));

        return response()->json(['url' => '/storage/'.$path]);
    }

    public function revert(string $uploadId): JsonResponse
    {
        abort_unless(Str::isUuid($uploadId), 404);

        File::deleteDirectory($this->chunkDir($uploadId));
        if ($path = Cache::pull('upload:'.$uploadId)) {
            Storage::disk('public')->delete($path);
        }

        return response()->json(['ok' => true]);
    }

    private function chunkDir(string $uploadId): string
    {
        return storage_path('app/chunks/'.$uploadId);
    }

    private function removeOldChunks(): void
    {
        foreach (glob(storage_path('app/chunks/*'), GLOB_ONLYDIR) ?: [] as $dir) {
            if (filemtime($dir) < time() - 86400) {
                File::deleteDirectory($dir);
            }
        }
    }
}
