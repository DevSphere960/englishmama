<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Support\Autoresponder;
use App\Support\MailSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;

/** Coach dashboard: the mail server (SMTP) and the emails the website sends by itself. */
class EmailSettingsController extends Controller
{
    public function index(): Response
    {
        $smtp = MailSettings::raw();
        $hasPassword = $smtp['password'] !== '';
        unset($smtp['password']); // the password never leaves the server

        $events = collect(Autoresponder::events())->map(fn ($e, $key) => [
            'key' => $key,
            'to' => $e['to'],
            'label' => $e['label'],
            'when' => $e['when'],
            'placeholders' => Autoresponder::placeholders($key),
            'defaults' => ['subject' => $e['subject'], 'body' => $e['body']],
            ...Autoresponder::template($key),
        ])->values();

        return Inertia::render('admin/Email', [
            'smtp' => [...$smtp, 'has_password' => $hasPassword],
            'envMailer' => config('mail.default') === 'log' ? 'log' : 'env',
            'coachEmail' => MailSettings::coachEmail(),
            'events' => $events,
            'sample' => Autoresponder::sample(),
            'siteName' => config('app.name'),
        ]);
    }

    public function saveSmtp(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'enabled' => 'boolean',
            'host' => 'required_if:enabled,true|nullable|string|max:190',
            'port' => 'required|integer|min:1|max:65535',
            'encryption' => 'required|in:tls,ssl,none',
            'username' => 'nullable|string|max:190',
            'password' => 'nullable|string|max:255',
            'from_address' => 'required|email|max:190',
            'from_name' => 'nullable|string|max:120',
            'reply_to' => 'nullable|email|max:190',
            'coach_email' => 'nullable|email|max:190',
        ], [
            'host.required_if' => 'Please enter the mail server address, for example smtp.gmail.com.',
            'from_address.required' => 'Please enter the email address your emails are sent from.',
        ]);

        MailSettings::save($data);

        return back()->with('success', 'Email settings saved.');
    }

    public function saveTemplates(Request $request): RedirectResponse
    {
        $request->validate([
            'templates' => 'required|array',
            'templates.*.enabled' => 'boolean',
            'templates.*.subject' => 'nullable|string|max:200',
            'templates.*.body' => 'nullable|string|max:5000',
        ]);

        Autoresponder::saveTemplates($request->input('templates'));

        return back()->with('success', 'Automatic emails saved.');
    }

    /** Send a plain test message through the saved mail server and report exactly what happened. */
    public function test(Request $request): RedirectResponse
    {
        $data = $request->validate(['to' => 'required|email']);

        try {
            MailSettings::apply();
            Mail::html(
                '<p style="font-family:Arial,sans-serif">This is a test email from <strong>'.e(config('app.name')).'</strong>. If you can read it, your mail server works.</p>',
                fn ($m) => $m->to($data['to'])->subject('Test email from '.config('app.name')),
            );
        } catch (\Throwable $e) {
            return back()->withErrors(['test' => 'The email could not be sent. '.$this->plain($e)]);
        }

        $note = config('mail.default') === 'log' ? ' Note: no mail server is switched on, so it was only written to the log file.' : '';

        return back()->with('success', 'Test email sent to '.$data['to'].'.'.$note);
    }

    /** Send one automatic email, filled with example text, to the address typed in. */
    public function testTemplate(Request $request, string $event): RedirectResponse
    {
        abort_unless(array_key_exists($event, Autoresponder::events()), 404);
        $data = $request->validate(['to' => 'required|email']);

        $sent = Autoresponder::send($event, $data['to'], Autoresponder::sample(), null, true);

        return $sent
            ? back()->with('success', 'Example email sent to '.$data['to'].'.')
            : back()->withErrors(['test' => 'The example email could not be sent. Check your mail server settings above, then try again.']);
    }

    private function plain(\Throwable $e): string
    {
        $m = trim(preg_replace('/\s+/', ' ', strip_tags($e->getMessage())));

        return mb_strimwidth($m, 0, 300, '…');
    }
}
