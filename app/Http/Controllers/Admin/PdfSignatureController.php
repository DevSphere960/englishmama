<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PdfSignatureSetting;
use App\Models\SignedPdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PdfSignatureController extends Controller
{
    /* ---------- The tool: upload a PDF, get it back signed ---------- */

    public function tool(Request $request): Response
    {
        $history = SignedPdf::latest()->take(15)->get();

        return Inertia::render('admin/SignPdf', [
            'settings' => $this->settingsPayload(PdfSignatureSetting::current()),
            'history' => $history,
        ]);
    }

    /**
     * The PDF is signed in the browser. This only keeps a copy so it shows up in
     * "Recently signed" and can be downloaded again later.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'pdf' => ['required', 'file', 'mimes:pdf', 'max:61440'], // 60 MB
            'original_name' => ['required', 'string', 'max:200'],
            'pages' => ['required', 'integer', 'min:1', 'max:5000'],
        ]);

        $file = $request->file('pdf');
        $settings = PdfSignatureSetting::current();
        $relative = 'signed-pdfs/'.Str::uuid().'.pdf';
        if (! Storage::disk('local')->putFileAs('signed-pdfs', $file, basename($relative))) {
            Log::error('Signed PDF could not be saved: storage/app/private is not writable.');

            return response()->json(['message' => 'The copy could not be saved.'], 500);
        }

        $record = SignedPdf::create([
            'user_id' => $request->user()?->id,
            'original_name' => $request->string('original_name')->toString(),
            'path' => $relative,
            'size' => $file->getSize() ?: 0,
            'pages' => $request->integer('pages'),
            'settings_snapshot' => $settings->only(['text', 'url', 'layout', 'color', 'opacity']),
        ]);

        return response()->json(['id' => $record->id]);
    }

    /** Shows the signed PDF inside the page (used by the preview frame). */
    public function preview(SignedPdf $signed): BinaryFileResponse
    {
        abort_unless(Storage::disk('local')->exists($signed->path), 404);

        return response()->file(Storage::disk('local')->path($signed->path), [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="signed.pdf"',
        ]);
    }

    public function download(SignedPdf $signed): BinaryFileResponse
    {
        abort_unless(Storage::disk('local')->exists($signed->path), 404);

        $name = Str::slug(pathinfo($signed->original_name, PATHINFO_FILENAME)) ?: 'document';

        return response()->download(Storage::disk('local')->path($signed->path), $name.'-signed.pdf', [
            'Content-Type' => 'application/pdf',
        ]);
    }

    public function destroy(SignedPdf $signed): RedirectResponse
    {
        Storage::disk('local')->delete($signed->path);
        $signed->delete();

        return back()->with('success', 'Signed PDF deleted.');
    }

    /* ---------- Signature settings ---------- */

    public function settings(): Response
    {
        return Inertia::render('admin/Signature', [
            'settings' => $this->settingsPayload(PdfSignatureSetting::current()),
        ]);
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'text' => 'required|string|max:60',
            'url' => 'nullable|string|max:150',
            'use_logo' => 'boolean',
            'logo' => 'nullable|file|mimes:png,jpg,jpeg|max:2048',
            'remove_logo' => 'boolean',
            'color' => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'opacity' => 'required|integer|min:3|max:60',
            'font_size' => 'required|integer|min:14|max:90',
            'angle' => 'required|integer|min:-80|max:80',
            'layout' => 'required|in:tiled,center',
            'spacing' => 'required|integer|min:0|max:100',
            'footer_enabled' => 'boolean',
            'footer_text' => 'nullable|string|max:120',
        ]);

        $settings = PdfSignatureSetting::current();

        if ($request->boolean('remove_logo') && $settings->logo_path) {
            Storage::disk('public')->delete($settings->logo_path);
            $settings->logo_path = null;
        }
        if ($request->hasFile('logo')) {
            $path = $request->file('logo')->store('signature', 'public');
            abort_if($path === false, 500, 'The file could not be saved on the server. Please try again.');
            if ($settings->logo_path) {
                Storage::disk('public')->delete($settings->logo_path);
            }
            $settings->logo_path = $path;
            $data['use_logo'] = true;
        }

        unset($data['logo'], $data['remove_logo']);
        $settings->fill($data)->save();

        return back()->with('success', 'Signature saved. New PDFs will use it.');
    }

    /** @return array<string, mixed> */
    private function settingsPayload(PdfSignatureSetting $s): array
    {
        return [
            ...$s->only(['text', 'url', 'use_logo', 'color', 'opacity', 'font_size', 'angle', 'layout', 'spacing', 'footer_enabled', 'footer_text']),
            'logo_url' => $s->logo_path ? Storage::disk('public')->url($s->logo_path) : null,
        ];
    }
}
