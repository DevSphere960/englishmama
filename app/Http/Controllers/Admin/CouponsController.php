<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Coupon;
use App\Models\Order;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CouponsController extends Controller
{
    public function index(): Response
    {
        $revenueByCode = Order::where('payment_status', 'completed')->whereNotNull('coupon_code')
            ->selectRaw('coupon_code, sum(total) as revenue, sum(discount) as discount')
            ->groupBy('coupon_code')->get()->keyBy('coupon_code');

        return Inertia::render('admin/Coupons', [
            'coupons' => Coupon::latest()->get()->map(fn ($c) => [
                ...$c->toArray(),
                'label' => $c->label(),
                'revenue' => round((float) ($revenueByCode[$c->code]->revenue ?? 0), 2),
                'discount_given' => round((float) ($revenueByCode[$c->code]->discount ?? 0), 2),
                'problem' => $c->problemFor(PHP_FLOAT_MAX),
            ]),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->merge(['code' => strtoupper(trim((string) $request->input('code')))]);

        $validated = $request->validate([
            'id' => 'nullable|integer|exists:coupons,id',
            'code' => ['required', 'string', 'max:30', 'regex:/^[A-Z0-9_-]+$/', Rule::unique('coupons', 'code')->ignore($request->input('id'))],
            'description' => 'nullable|string|max:150',
            'type' => 'required|in:percent,fixed',
            'value' => ['required', 'numeric', 'min:0.01', $request->input('type') === 'percent' ? 'max:100' : 'max:10000'],
            'min_total' => 'nullable|numeric|min:0',
            'max_uses' => 'nullable|integer|min:1',
            'once_per_customer' => 'boolean',
            'is_public' => 'boolean',
            'offer_text' => 'nullable|string|max:120',
            'starts_at' => 'nullable|date',
            'expires_at' => 'nullable|date|after_or_equal:starts_at',
            'is_active' => 'boolean',
        ], [
            'code.regex' => 'Use letters, numbers, dashes or underscores only.',
        ]);

        $id = $validated['id'] ?? null;
        unset($validated['id']);

        $id ? Coupon::whereKey($id)->firstOrFail()->update($validated) : Coupon::create($validated);

        return back()->with('success', 'Coupon saved.');
    }

    public function destroy(Coupon $coupon): RedirectResponse
    {
        $coupon->delete();

        return back()->with('success', 'Coupon deleted.');
    }
}
