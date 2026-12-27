<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BankPayment;
use App\Models\Booking;
use App\Models\Order;
use App\Models\Package;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class RevenueController extends Controller
{
    /** range => [days back, bucket size] */
    private const RANGES = [
        'month' => [0, 'day'], // this calendar month, the same window as the Overview page
        '30d' => [30, 'day'],
        '90d' => [90, 'week'],
        '12m' => [365, 'month'],
    ];

    public function index(Request $request): Response
    {
        $range = array_key_exists($request->query('range'), self::RANGES) ? $request->query('range') : 'month';
        [$days, $bucket] = self::RANGES[$range];

        if ($range === 'month') {
            $from = now()->startOfMonth();
            $prevFrom = $from->copy()->subMonthNoOverflow();
        } else {
            $from = now()->subDays($days - 1)->startOfDay();
            $prevFrom = $from->copy()->subDays($days);
        }

        $paid = Order::where('payment_status', 'completed');
        $current = (clone $paid)->where('created_at', '>=', $from)->get();
        $previous = (clone $paid)->whereBetween('created_at', [$prevFrom, $from])->get();
        // Bank transfers the coach has confirmed count as money received, just like PayPal and card
        $bank = BankPayment::where('status', 'confirmed')->whereDate('paid_on', '>=', $from->toDateString())->get();
        $bankPrev = BankPayment::where('status', 'confirmed')
            ->whereDate('paid_on', '>=', $prevFrom->toDateString())->whereDate('paid_on', '<', $from->toDateString())->get();
        $bookings = Booking::whereDate('booking_date', '>=', $from->toDateString())
            ->whereDate('booking_date', '<=', now()->toDateString())
            ->where('status', '!=', 'cancelled')
            ->get(['booking_date', 'lesson_type']);

        // Buckets in time order, each with a label for the axis
        $buckets = [];
        for ($d = $this->bucketStart($from, $bucket); $d->lte(now()); $d = $this->nextBucket($d, $bucket)) {
            $buckets[$d->toDateString()] = ['key' => $d->toDateString(), 'label' => $this->bucketLabel($d, $bucket), 'revenue' => 0.0, 'orders' => 0, 'bookings' => 0];
        }

        foreach ($current as $order) {
            $key = $this->bucketStart($order->created_at, $bucket)->toDateString();
            if (isset($buckets[$key])) {
                $buckets[$key]['revenue'] += (float) $order->total;
                $buckets[$key]['orders']++;
            }
        }
        foreach ($bank as $pay) {
            $key = $this->bucketStart($pay->paid_on, $bucket)->toDateString();
            if (isset($buckets[$key])) {
                $buckets[$key]['revenue'] += (float) $pay->amount;
                $buckets[$key]['orders']++;
            }
        }
        foreach ($bookings as $b) {
            $key = $this->bucketStart($b->booking_date, $bucket)->toDateString();
            if (isset($buckets[$key])) {
                $buckets[$key]['bookings']++;
            }
        }

        // Best sellers from the order line items
        $items = [];
        foreach ($current as $order) {
            foreach ((array) $order->items as $it) {
                $name = $it['name'] ?? 'Item';
                $qty = (int) ($it['quantity'] ?? 1);
                $items[$name] ??= ['name' => $name, 'revenue' => 0.0, 'units' => 0];
                $items[$name]['revenue'] += (float) ($it['price'] ?? 0) * $qty;
                $items[$name]['units'] += $qty;
            }
        }
        $topItems = collect($items)->sortByDesc('revenue')->take(6)->map(fn ($i) => [...$i, 'revenue' => round($i['revenue'], 2)])->values();

        // Lesson packages: how each one is selling, and who bought what.
        // (Package lines in an order have a number as their id; PDFs start with "mat-".)
        $isPackage = fn ($it) => is_numeric($it['id'] ?? null);
        $packageStats = [];
        $recentPackageBuys = [];
        $packageRevenue = 0.0;
        $pdfRevenue = 0.0;
        foreach ($current->sortByDesc('created_at') as $order) {
            foreach ((array) $order->items as $it) {
                $line = (float) ($it['price'] ?? 0) * (int) ($it['quantity'] ?? 1);
                if (! $isPackage($it)) {
                    $pdfRevenue += $line;

                    continue;
                }
                $packageRevenue += $line;
                $id = (int) $it['id'];
                $packageStats[$id] ??= ['units' => 0, 'revenue' => 0.0, 'buyers' => [], 'last' => null];
                $packageStats[$id]['units'] += (int) ($it['quantity'] ?? 1);
                $packageStats[$id]['revenue'] += $line;
                $packageStats[$id]['buyers'][strtolower((string) $order->customer_email)] = true;
                $packageStats[$id]['last'] ??= $order->created_at->toIso8601String();
                if (count($recentPackageBuys) < 8) {
                    $recentPackageBuys[] = [
                        'order_number' => $order->order_number,
                        'customer_name' => $order->customer_name,
                        'customer_email' => $order->customer_email,
                        'package' => $it['name'] ?? 'Package',
                        'amount' => round($line, 2),
                        'date' => $order->created_at->toIso8601String(),
                    ];
                }
            }
        }
        $packageSales = Package::orderByDesc('is_active')->orderBy('name')->get()->map(fn (Package $p) => [
            'id' => $p->id,
            'name' => $p->name,
            'price' => (float) $p->price,
            'active' => (bool) $p->is_active,
            'units' => $packageStats[$p->id]['units'] ?? 0,
            'revenue' => round($packageStats[$p->id]['revenue'] ?? 0, 2),
            'buyers' => count($packageStats[$p->id]['buyers'] ?? []),
            'last_sold' => $packageStats[$p->id]['last'] ?? null,
        ])->sortByDesc('revenue')->values();

        $kindOf = function (Order $o) use ($isPackage) {
            $lines = collect((array) $o->items);
            $pk = $lines->filter($isPackage)->count();

            return $pk === 0 ? 'pdf' : ($pk === $lines->count() ? 'package' : 'mixed');
        };
        $orders = Order::latest()->take(100)->get();
        $orders->each(fn (Order $o) => $o->setAttribute('kind', $kindOf($o)));

        $sum = fn ($c) => round((float) $c->sum('total'), 2);
        $bankSum = round((float) $bank->sum('amount'), 2);
        $bankPrevSum = round((float) $bankPrev->sum('amount'), 2);
        $count = $current->count() + $bank->count();
        $all = round($sum($current) + $bankSum, 2);

        return Inertia::render('admin/Revenue', [
            'range' => $range,
            'series' => collect($buckets)->map(fn ($b) => [...$b, 'revenue' => round($b['revenue'], 2)])->values(),
            'totals' => [
                'revenue' => $all,
                'revenuePrev' => round($sum($previous) + $bankPrevSum, 2),
                'orders' => $count,
                'ordersPrev' => $previous->count() + $bankPrev->count(),
                'avgOrder' => $count ? round($all / $count, 2) : 0,
                'discounts' => round((float) $current->sum('discount'), 2),
                'bookings' => $bookings->count(),
                'paypal' => round((float) $current->where('payment_method', 'paypal')->sum('total'), 2),
                'stripe' => round((float) $current->where('payment_method', 'stripe')->sum('total'), 2),
                'bank' => $bankSum,
            ],
            'topItems' => $topItems,
            'orders' => $orders,
            'packageSales' => $packageSales,
            'recentPackageBuys' => $recentPackageBuys,
            'split' => ['packages' => round($packageRevenue, 2), 'pdfs' => round($pdfRevenue, 2)],
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $range = array_key_exists($request->query('range'), self::RANGES) ? $request->query('range') : '12m';
        $from = now()->subDays(self::RANGES[$range][0] - 1)->startOfDay();

        $orders = Order::where('created_at', '>=', $from)->orderBy('created_at')->get();

        return response()->streamDownload(function () use ($orders) {
            $out = fopen('php://output', 'w');
            if ($out === false) {
                return;
            }
            fputcsv($out, ['Order', 'Date', 'Customer', 'Email', 'Items', 'Subtotal', 'Discount', 'Coupon', 'Total', 'Currency', 'Method', 'Status', 'Transaction']);
            foreach ($orders as $o) {
                // A name like "=cmd" must stay text when the file is opened in Excel
                fputcsv($out, array_map(fn ($v) => is_string($v) && preg_match('/^[=+\-@\t\r]/', $v) ? "'".$v : $v, [
                    $o->order_number,
                    $o->created_at->format('Y-m-d H:i'),
                    $o->customer_name,
                    $o->customer_email,
                    collect((array) $o->items)->map(fn ($i) => ($i['name'] ?? 'Item').' x'.($i['quantity'] ?? 1))->implode('; '),
                    $o->subtotal,
                    $o->discount,
                    $o->coupon_code,
                    $o->total,
                    $o->currency,
                    $o->payment_method,
                    $o->payment_status,
                    $o->transaction_id,
                ]));
            }
            fclose($out);
        }, 'englishmama-orders-'.$range.'-'.now()->format('Y-m-d').'.csv', ['Content-Type' => 'text/csv']);
    }

    private function bucketStart(Carbon|\DateTimeInterface $d, string $bucket): Carbon
    {
        $d = Carbon::parse($d)->startOfDay();

        return match ($bucket) {
            'week' => $d->startOfWeek(),
            'month' => $d->startOfMonth(),
            default => $d,
        };
    }

    private function nextBucket(Carbon $d, string $bucket): Carbon
    {
        return match ($bucket) {
            'week' => $d->copy()->addWeek(),
            'month' => $d->copy()->addMonthNoOverflow(),
            default => $d->copy()->addDay(),
        };
    }

    private function bucketLabel(Carbon $d, string $bucket): string
    {
        return match ($bucket) {
            'month' => $d->format('M y'),
            default => $d->format('j M'),
        };
    }
}
