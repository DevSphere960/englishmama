<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Admin\PaymentHistoryController;
use App\Models\BankPayment;
use App\Support\Autoresponder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Symfony\Component\HttpFoundation\StreamedResponse;

class StudentPaymentController extends Controller
{
    /** A student uploads the invoice / proof of their bank transfer. The coach confirms it later. */
    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'package_id' => 'nullable|integer|exists:packages,id',
            'amount' => 'required|numeric|min:0.01|max:1000000',
            'currency' => 'required|in:'.implode(',', PaymentHistoryController::CURRENCIES),
            'paid_on' => 'required|date|before_or_equal:today',
            'reference' => 'nullable|string|max:120',
            'note' => 'nullable|string|max:1000',
            'invoice' => 'required|file|mimes:pdf,jpg,jpeg,png,webp|max:10240',
        ], [
            'invoice.required' => 'Please attach the invoice or a screenshot of the transfer.',
            'invoice.mimes' => 'The file must be a PDF or an image (JPG, PNG).',
            'invoice.max' => 'The file is too big. The limit is 10 MB.',
        ]);

        $payment = new BankPayment([...Arr::except($data, 'invoice'), 'user_id' => $user->id]);
        $payment->student_name = $user->name;
        $payment->student_email = $user->email;
        $payment->uploaded_by = 'student';
        $payment->status = 'pending';
        PaymentHistoryController::attachInvoice($payment, $request->file('invoice'));
        $payment->save();

        $vars = Autoresponder::bankVars($payment);
        Autoresponder::send('bank_received', $payment->student_email, $vars);
        Autoresponder::toCoach('bank_coach', $vars, $payment->student_email);

        return back()->with('success', 'Thank you! Your invoice was sent. The coach will confirm it soon.');
    }

    /** Students can only open their own invoices. */
    public function invoice(Request $request, BankPayment $payment): StreamedResponse
    {
        $user = $request->user();
        abort_unless(
            $payment->user_id === $user->id || strtolower($payment->student_email) === $user->confirmedEmail(),
            404,
        );

        return PaymentHistoryController::sendInvoice($payment, $request->boolean('download'));
    }
}
