<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\PdfSignatureSetting;
use App\Models\SignedPdf;
use App\Support\PdfSigner;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Throwable;

class PdfSignatureController extends Controller
{
    /* ---------- The tool: upload a PDF, get it back signed ---------- */

    public function tool(Request $request): Response
    {
        $history = SignedPdf::latest()->take(15)->get();
        $done = $request->integer('done') ? $history->firstWhere('id', $request->integer('done')) ?? SignedPdf::find($request->integer('done')) : null;

        return Inertia::render('admin/SignPdf', [
            'settings' => $this->settingsPayload(PdfSignatureSetting::current()),
            'history' => $history,
            'done' => $done,
        ]);
    }

    public function sign(Request $request): RedirectResponse
    {
        $request->validate([
            'pdf' => ['required', 'file', 'mimes:pdf', 'max:61440'], // 60 MB
        ], [
            'pdf.required' => 'Choose a PDF file first.',
            'pdf.mimes' => 'That file is not a PDF. Please choose a file ending in .pdf.',
            'pdf.max' => 'That PDF is bigger than 60 MB. Try compressing it first.',
        ]);

        $file = $request->file('pdf');
        $settings = PdfSignatureSetting::current();
        $relative = 'signed-pdfs/'.Str::uuid().'.pdf';
        Storage::disk('local')->makeDirectory('signed-pdfs');
        $target = Storage::disk('local')->path($relative);

        try {
            $pages = PdfSigner::sign($file->getRealPath(), $target, $settings);
        } catch (Throwable $e) {
            report($e);
            @unlink($target);
            throw ValidationException::withMessages(['pdf' => $e->getMessage()]);
        }

        $record = SignedPdf::create([
            'user_id' => $request->user()?->id,
            'original_name' => $file->getClientOriginalName(),
            'path' => $relative,
            'size' => filesize($target) ?: 0,
            'pages' => $pages,
            'settings_snapshot' => $settings->only(['text', 'url', 'layout', 'color', 'opacity']),
        ]);

        return redirect()->route('admin.sign-pdf', ['done' => $record->id]);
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
            if ($settings->logo_path) {
                Storage::disk('public')->delete($settings->logo_path);
            }
            $settings->logo_path = $request->file('logo')->store('signature', 'public');
            $data['use_logo'] = true;
        }

        unset($data['logo'], $data['remove_logo']);
        $settings->fill($data)->save();

        return back()->with('success', 'Signature saved. New PDFs will use it.');
    }

    /** A sample page with the saved signature on it, shown inline. */
    public function preview(): BinaryFileResponse
    {
        $tmp = tempnam(sys_get_temp_dir(), 'em_sample_').'.pdf';
        PdfSigner::sample($tmp, PdfSignatureSetting::current());

        return response()->file($tmp, ['Content-Type' => 'application/pdf'])->deleteFileAfterSend(true);
    }

    private function settingsPayload(PdfSignatureSetting $s): array
    {
        return [
            ...$s->only(['text', 'url', 'use_logo', 'color', 'opacity', 'font_size', 'angle', 'layout', 'spacing', 'footer_enabled', 'footer_text']),
            'logo_url' => $s->logo_path ? Storage::disk('public')->url($s->logo_path) : null,
        ];
    }
}
