<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\DemoLesson;
use App\Services\CloudflareR2Service;
use App\Support\Images;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class DemoLessonController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/DemoLessons', [
            'lessons' => DemoLesson::orderByDesc('is_featured')->orderBy('sort_order')->orderByDesc('id')->get(),
            'r2Configured' => (new CloudflareR2Service)->isConfigured(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'id' => 'nullable|integer',
            'title' => 'required|string|max:150',
            'title_pl' => 'nullable|string|max:150',
            'description' => 'nullable|string|max:600',
            'description_pl' => 'nullable|string|max:600',
            'level' => 'nullable|string|max:40',
            'duration' => 'nullable|string|max:20',
            'media_url' => 'nullable|string',
            'media_file' => 'nullable|file|mimetypes:video/mp4,video/webm,video/quicktime,video/x-m4v|max:102400',
            'storage_provider' => 'nullable|string|in:cloudflare,custom,local',
            'thumbnail_url' => 'nullable|string',
            'thumbnail_file' => 'nullable|file|mimes:png,jpg,jpeg,svg,tif,tiff|max:10240',
            'is_featured' => 'boolean',
            'is_active' => 'boolean',
        ]);

        $provider = $data['storage_provider'] ?? 'local';

        try {
            if ($request->hasFile('media_file')) {
                $data['media_url'] = $this->storeAsset($request->file('media_file'), 'demo-lessons/media', $provider);
            }
            if ($request->hasFile('thumbnail_file')) {
                $data['thumbnail_url'] = $this->storeAsset(Images::shrinkUpload($this->preparedCover($request->file('thumbnail_file'))), 'demo-lessons/covers', $provider);
            }
        } catch (RuntimeException $e) {
            return back()->withErrors(['media_url' => $e->getMessage()])->withInput();
        }

        if (empty($data['media_url'])) {
            return back()->withErrors(['media_url' => 'Please upload a video file or paste a video link.'])->withInput();
        }

        $data['storage_provider'] = $provider;
        unset($data['media_file'], $data['thumbnail_file']);

        if (! empty($data['id'])) {
            DemoLesson::whereKey($data['id'])->firstOrFail()->update($data);
        } else {
            DemoLesson::create([...$data, 'sort_order' => (int) DemoLesson::max('sort_order') + 1]);
        }

        return back()->with('success', 'Demo lesson saved!');
    }

    /** Show or hide a lesson on the website without deleting it. */
    public function toggle(DemoLesson $demoLesson): RedirectResponse
    {
        $demoLesson->update(['is_active' => ! $demoLesson->is_active]);

        return back()->with('success', $demoLesson->is_active ? 'Lesson is now on the website.' : 'Lesson is hidden from the website.');
    }

    /** Star a lesson so it is shown first (the big card) on the website. */
    public function feature(DemoLesson $demoLesson): RedirectResponse
    {
        $demoLesson->update(['is_featured' => ! $demoLesson->is_featured]);

        return back();
    }

    public function destroy(DemoLesson $demoLesson): RedirectResponse
    {
        $demoLesson->delete();

        return back()->with('success', 'Demo lesson deleted.');
    }

    /** Counts one play from the public Free Trial page. */
    public function view(DemoLesson $demoLesson): JsonResponse
    {
        if ($demoLesson->is_active) {
            $demoLesson->increment('views_count');
        }

        return response()->json(['ok' => true]);
    }

    /**
     * Cover pictures may be PNG, JPG, SVG or TIFF. Browsers cannot show TIFF,
     * so it is turned into a PNG first. SVG files that contain scripts are refused.
     */
    private function preparedCover(UploadedFile $file): UploadedFile
    {
        $ext = strtolower($file->getClientOriginalExtension());

        if ($ext === 'svg') {
            $svg = (string) file_get_contents($file->getRealPath());
            if (preg_match('/<script|\son[a-z]+\s*=|javascript:|<foreignObject/i', $svg)) {
                throw new RuntimeException('This SVG contains code that is not allowed. Please export it again as a plain picture.');
            }
        }

        if (in_array($ext, ['tif', 'tiff'], true)) {
            if (! class_exists(\Imagick::class)) {
                throw new RuntimeException('TIFF pictures are not supported on this server. Please save the picture as PNG or JPG.');
            }
            $image = new \Imagick($file->getRealPath().'[0]');
            $image->setImageFormat('png');
            $tmp = tempnam(sys_get_temp_dir(), 'cover').'.png';
            $image->writeImage($tmp);
            $image->clear();

            return new UploadedFile($tmp, 'cover.png', 'image/png', null, true);
        }

        return $file;
    }

    private function storeAsset(UploadedFile $file, string $directory, string $provider): string
    {
        if ($provider === 'cloudflare') {
            return (new CloudflareR2Service)->upload($file, $directory);
        }

        $path = $file->store($directory, 'public');
        abort_if($path === false, 500, 'The file could not be saved on the server. Please try again.');

        return '/storage/'.ltrim($path, '/');
    }
}
