<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BankPayment;
use App\Models\Coupon;
use App\Models\Order;
use App\Models\Package;
use App\Models\User;
use App\Support\Autoresponder;
use App\Support\Enrollments;
use App\Support\StudentDirectory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PaymentHistoryController extends Controller
{
    public const CURRENCIES = ['GBP', 'EUR', 'PLN', 'USD'];

    public function index(): Response
    {
        $paypal = Order::where('payment_method', 'paypal')->latest()->take(1000)
            ->get(['id', 'order_number', 'customer_name', 'customer_email', 'items', 'total', 'currency', 'payment_status', 'transaction_id', 'created_at']);

        $bank = BankPayment::with('package:id,name')->latest('paid_on')->latest('id')->take(1000)->get();

        $sum = fn ($rows, string $field) => $rows->groupBy('currency')->map(fn ($g) => round((float) $g->sum($field), 2));
        $month = now()->startOfMonth();

        return Inertia::render('admin/PaymentHistory', [
            'paypal' => $paypal,
            'bank' => $bank,
            'stats' => [
                'paypalTotal' => $sum($paypal->where('payment_status', 'completed'), 'total'),
                'paypalMonth' => $sum($paypal->where('payment_status', 'completed')->filter(fn ($o) => $o->created_at >= $month), 'total'),
                'bankTotal' => $sum($bank->where('status', 'confirmed'), 'amount'),
                'bankMonth' => $sum($bank->where('status', 'confirmed')->filter(fn ($b) => $b->paid_on >= $month), 'amount'),
                'bankPending' => $bank->where('status', 'pending')->count(),
            ],
            'students' => StudentDirectory::all()->map(fn ($s) => ['name' => $s['name'], 'email' => $s['email']])->values(),
            'currencies' => self::CURRENCIES,
            'packages' => Package::orderBy('name')->get(['id', 'name']),
        ]);
    }

    /** The coach records a bank payment herself, e.g. an invoice that came by WhatsApp. */
    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'student_name' => 'required|string|max:120',
            'student_email' => 'required|email|max:150',
            'package_id' => 'nullable|integer|exists:packages,id',
            'amount' => 'required|numeric|min:0.01|max:1000000',
            'currency' => 'required|in:'.implode(',', self::CURRENCIES),
            'paid_on' => 'required|date|before_or_equal:today',
            'reference' => 'nullable|string|max:120',
            'note' => 'nullable|string|max:1000',
            'status' => 'required|in:pending,confirmed,rejected',
            'invoice' => 'nullable|file|mimes:pdf,jpg,jpeg,png,webp|max:10240',
        ]);

        $payment = new BankPayment(Arr::except($data, 'invoice'));
        $payment->uploaded_by = 'coach';
        $payment->user_id = User::whereRaw('LOWER(email) = ?', [strtolower($data['student_email'])])->value('id');
        $payment->confirmed_at = $data['status'] === 'confirmed' ? now() : null;
        self::attachInvoice($payment, $request->file('invoice'));
        $payment->save();
        Enrollments::fromBankPayment($payment);

        return back()->with('success', 'Bank payment saved.');
    }

    public function update(Request $request, BankPayment $payment): RedirectResponse
    {
        $data = $request->validate([
            'status' => 'required|in:pending,confirmed,rejected',
            'package_id' => 'nullable|integer|exists:packages,id',
        ]);

        $wasConfirmed = $payment->status === 'confirmed';
        $payment->update([
            'status' => $data['status'],
            'confirmed_at' => $data['status'] === 'confirmed' ? now() : null,
            // The coach can set or fix the program while confirming
            'package_id' => array_key_exists('package_id', $data) ? $data['package_id'] : $payment->package_id,
        ]);
        Enrollments::fromBankPayment($payment->fresh());
        Enrollments::followPayment($payment, $wasConfirmed, $data['status'] === 'confirmed');

        if ($data['status'] === 'confirmed' && ! $wasConfirmed) {
            Autoresponder::send('bank_confirmed', $payment->student_email, Autoresponder::bankVars($payment));
        }

        return back()->with('success', match ($data['status']) {
            'confirmed' => 'Marked as received. The student can see it now.',
            'rejected' => 'Marked as not received. The student can see it now.',
            default => 'Payment set back to waiting.',
        });
    }

    /** The coach confirms (or corrects) a PayPal payment after checking it in PayPal. */
    public function updateOrder(Request $request, Order $order): RedirectResponse
    {
        abort_unless($order->payment_method === 'paypal', 404);
        $data = $request->validate(['status' => 'required|in:pending,completed,failed,refunded']);

        $wasPaid = $order->payment_status === 'completed';
        $isPaid = $data['status'] === 'completed';
        $order->update(['payment_status' => $data['status']]);

        Enrollments::fromOrder($order);
        Enrollments::followPayment($order, $wasPaid, $isPaid);

        if ($isPaid && ! $wasPaid) {
            Coupon::countUse($order->coupon_code);
            Autoresponder::send('order_paid', $order->customer_email, Autoresponder::orderVars($order));
        } elseif ($wasPaid && ! $isPaid) {
            Coupon::releaseUse($order->coupon_code);
        }

        return back()->with('success', match ($data['status']) {
            'completed' => 'Marked as received. The student can see it now.',
            'failed' => 'Marked as not received. The student can see it now.',
            'refunded' => 'Marked as refunded. The student can see it now.',
            default => 'Payment set back to waiting.',
        });
    }

    public function destroy(BankPayment $payment): RedirectResponse
    {
        if ($payment->invoice_path) {
            Storage::disk('local')->delete($payment->invoice_path);
        }
        $payment->delete();

        return back()->with('success', 'Payment deleted.');
    }

    /** Opens the invoice inside the browser (images and PDFs). */
    public function invoice(BankPayment $payment, Request $request): StreamedResponse
    {
        return self::sendInvoice($payment, $request->boolean('download'));
    }

    public static function attachInvoice(BankPayment $payment, ?UploadedFile $file): void
    {
        if (! $file) {
            return;
        }
        $path = $file->storeAs('payment-invoices', Str::uuid().'.'.$file->getClientOriginalExtension(), 'local');
        abort_if($path === false, 500, 'The file could not be saved on the server. Please try again.');
        $payment->invoice_path = $path;
        $payment->invoice_name = Str::limit($file->getClientOriginalName(), 190, '');
        $payment->invoice_mime = $file->getMimeType();
    }

    public static function sendInvoice(BankPayment $payment, bool $download = false): StreamedResponse
    {
        abort_unless($payment->invoice_path && Storage::disk('local')->exists($payment->invoice_path), 404);

        $name = $payment->invoice_name ?: 'invoice';
        $headers = ['Content-Type' => $payment->invoice_mime ?: 'application/octet-stream'];

        return $download
            ? Storage::disk('local')->download($payment->invoice_path, $name, $headers)
            : Storage::disk('local')->response($payment->invoice_path, $name, $headers, 'inline');
    }
}
