<?php

namespace App\Http\Controllers;

use App\Models\LearningMaterial;
use App\Models\Order;
use App\Models\Package;
use App\Models\SiteSetting;
use App\Support\Seo;
use App\Support\ShopContent;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

/**
 * The Shop: free and paid PDFs in one searchable page.
 * Paid files are only handed out to students who bought them.
 */
class ShopController extends Controller
{
    public function index(Request $request): Response
    {
        $items = LearningMaterial::where('is_active', true)
            ->orderByDesc('id')
            ->get()
            ->map(fn (LearningMaterial $m) => [
                'id' => $m->id,
                'slug' => $m->slug,
                'title' => $m->title,
                'title_pl' => $m->title_pl,
                'category' => $m->category,
                'level' => $m->level,
                'type' => $m->type ?: 'PDF',
                'price' => (float) $m->price,
                'is_free' => $m->isFree(),
                'preview_image' => $m->preview_image,
                'description' => $m->description,
                'description_pl' => $m->description_pl,
                'free_preview_text' => $m->free_preview_text,
                'locked_content_summary' => $m->locked_content_summary,
                'downloads_count' => (int) $m->downloads_count,
                'has_file' => filled($m->file_url),
                'created_at' => $m->created_at?->toIso8601String(),
            ]);

        // Lesson packages. Only what a visitor needs: never the private file or video addresses.
        $packages = Package::where('is_active', true)
            ->orderByDesc('featured')
            ->orderBy('price')
            ->get()
            ->map(fn (Package $p) => [
                'id' => $p->id,
                'slug' => $p->slug,
                'name' => $p->name,
                'name_pl' => $p->name_pl,
                'category' => $p->category,
                'level' => $p->level,
                'price' => (float) $p->price,
                'currency' => $p->currency ?: 'GBP',
                'unit' => $p->unit,
                'description' => $p->description,
                'description_pl' => $p->description_pl,
                'features' => $p->features ?: [],
                'features_pl' => $p->features_pl ?: [],
                'icon' => $p->icon,
                'image_url' => $p->image_url,
                'featured' => (bool) $p->featured,
            ])->values();

        return Inertia::render('Shop', [
            'items' => $items,
            'packages' => $packages,
            'content' => ShopContent::get(),
            'owned' => $this->ownedIds($request),
            'seo' => Seo::page('shop'),
            'settings' => SiteSetting::forVisitors(),
            'q' => Str::limit((string) $request->query('q', ''), 80, ''),
        ]);
    }

    /** Free PDFs for everyone; paid PDFs for the students who bought them (and coaches). */
    public function download(Request $request, string $slug): RedirectResponse|HttpResponse
    {
        $material = LearningMaterial::where('slug', $slug)->where('is_active', true)->firstOrFail();

        $allowed = $material->isFree()
            || $request->user()?->isAdmin()
            || in_array($material->id, $this->ownedIds($request), true);

        if (! $allowed) {
            return redirect('/shop?q='.urlencode($material->title))
                ->with('error', 'Please buy this PDF first. After payment it shows up here as a download.');
        }

        if (blank($material->file_url)) {
            abort(404, 'This file is not available yet.');
        }

        $material->increment('downloads_count');

        $url = $material->file_url;
        if (Str::startsWith($url, '/storage/')) {
            $path = storage_path('app/public/'.Str::after($url, '/storage/'));
            if (is_file($path)) {
                $ext = pathinfo($path, PATHINFO_EXTENSION) ?: 'pdf';

                return response()->download($path, Str::slug($material->title).'.'.$ext);
            }
        }

        return redirect()->away($url);
    }

    /**
     * Material ids that the signed-in student has paid for.
     *
     * @return array<int, int>
     */
    private function ownedIds(Request $request): array
    {
        $user = $request->user();
        if (! $user) {
            return [];
        }

        $email = $user->confirmedEmail();

        return Order::where('payment_status', 'completed')
            ->where(fn ($q) => $q->where('user_id', $user->id)->orWhereRaw('LOWER(customer_email) = ?', [$email]))
            ->get(['items'])
            ->flatMap(fn (Order $o) => collect($o->items ?? [])->pluck('id'))
            ->filter(fn ($id) => is_string($id) && str_starts_with($id, 'mat-'))
            ->map(fn ($id) => (int) substr($id, 4))
            ->unique()
            ->values()
            ->all();
    }
}
