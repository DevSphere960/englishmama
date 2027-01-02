<?php

namespace App\Support;

use App\Models\BankPayment;
use App\Models\Booking;
use App\Models\Order;
use App\Models\SiteSetting;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * The emails the website sends by itself (to students, and to the coach).
 * The coach can switch each one off and rewrite it in Email Settings.
 */
class Autoresponder
{
    private const KEY = 'mail_templates';

    private const PERSON = [
        ['name', 'Their full name'], ['first_name', 'Their first name'],
        ['email', 'Their email'], ['site_name', 'Website name'], ['site_url', 'Website address'],
    ];

    /**
     * key => [audience, label, when, extra placeholders, button, default subject, default body]
     *
     * @return array<string, array{to: string, label: string, when: string, vars: list<array{string, string}>, button: array{string, string}|null, subject: string, body: string}>
     */
    public static function events(): array
    {
        return [
            'enquiry_received' => [
                'to' => 'student', 'label' => 'Enquiry Received', 'when' => 'Sent to a visitor right after they fill in the contact form.',
                'vars' => [['topic', 'What they asked about'], ['message', 'Their message']],
                'button' => ['Visit Our Website', '/'],
                'subject' => 'We received your message, {first_name}',
                'body' => "Hi {first_name},\n\nThank you for contacting {site_name}. Your message has reached me and I will reply personally within 24 hours.\n\nYour message:\n\"{message}\"\n\nSpeak soon,\n{site_name}",
            ],
            'booking_confirmed' => [
                'to' => 'student', 'label' => 'Lesson Confirmed', 'when' => 'Sent to a student when a lesson is booked for them.',
                'vars' => [['date', 'Lesson date'], ['time', 'Lesson time'], ['lesson_type', 'Kind of lesson'], ['platform', 'Zoom, Google Meet or WhatsApp'], ['meeting_link', 'Meeting link']],
                'button' => ['Open My Dashboard', '/student'],
                'subject' => 'Your lesson is confirmed: {date} at {time}',
                'body' => "Hi {first_name},\n\nYour lesson is confirmed.\n\nDate: {date}\nTime: {time}\nLesson: {lesson_type}\nWhere: {platform}\n{meeting_link}\n\nIf you need to change the time, just reply to this email.\n\nSee you soon,\n{site_name}",
            ],
            'booking_changed' => [
                'to' => 'student', 'label' => 'Lesson Time Changed', 'when' => 'Sent to a student when you move their lesson to another day or time.',
                'vars' => [['old_when', 'The old date and time'], ['date', 'New date'], ['time', 'New time'], ['lesson_type', 'Kind of lesson'], ['platform', 'Zoom, Google Meet or WhatsApp'], ['meeting_link', 'Meeting link']],
                'button' => ['Open My Dashboard', '/student'],
                'subject' => 'Your lesson has moved to {date} at {time}',
                'body' => "Hi {first_name},\n\nYour lesson has been moved.\n\nWas: {old_when}\nNow: {date} at {time}\nWhere: {platform}\n{meeting_link}\n\nIf this time does not work for you, just reply to this email and we will find another.\n\n{site_name}",
            ],
            'booking_link' => [
                'to' => 'student', 'label' => 'Meeting Link Added', 'when' => 'Sent to a student when you add or change the Zoom or Google Meet link of their lesson.',
                'vars' => [['date', 'Lesson date'], ['time', 'Lesson time'], ['lesson_type', 'Kind of lesson'], ['platform', 'Zoom, Google Meet or WhatsApp'], ['meeting_link', 'Meeting link']],
                'button' => ['Open My Dashboard', '/student'],
                'subject' => 'Your lesson link for {date} at {time}',
                'body' => "Hi {first_name},\n\nHere is the link for your lesson.\n\nDate: {date}\nTime: {time}\nWhere: {platform}\n{meeting_link}\n\nSee you soon,\n{site_name}",
            ],
            'booking_cancelled' => [
                'to' => 'student', 'label' => 'Lesson Cancelled', 'when' => 'Sent to a student when you cancel their lesson.',
                'vars' => [['date', 'Lesson date'], ['time', 'Lesson time'], ['lesson_type', 'Kind of lesson']],
                'button' => ['Book Another Lesson', '/booking'],
                'subject' => 'Your lesson on {date} was cancelled',
                'body' => "Hi {first_name},\n\nI am sorry, but your lesson on {date} at {time} has been cancelled.\n\nYou can pick a new time whenever it suits you, or reply to this email and we will arrange it together.\n\n{site_name}",
            ],
            'order_paid' => [
                'to' => 'student', 'label' => 'Payment Receipt', 'when' => 'Sent after a student pays by PayPal or card.',
                'vars' => [['order_number', 'Order number'], ['items', 'What they bought'], ['total', 'Amount paid']],
                'button' => ['Open My Dashboard', '/student'],
                'subject' => 'Thank you! Receipt for order {order_number}',
                'body' => "Hi {first_name},\n\nThank you for your purchase. Your payment was received.\n\nOrder: {order_number}\nYou bought: {items}\nTotal paid: {total}\n\nYou can find everything in your student dashboard.\n\n{site_name}",
            ],
            'bank_received' => [
                'to' => 'student', 'label' => 'Bank Invoice Received', 'when' => 'Sent when a student uploads a bank transfer invoice.',
                'vars' => [['amount', 'Amount'], ['reference', 'Bank reference'], ['paid_on', 'Date paid']],
                'button' => ['Open My Dashboard', '/student'],
                'subject' => 'We received your bank transfer invoice',
                'body' => "Hi {first_name},\n\nThank you. I received your invoice for {amount} (paid on {paid_on}).\n\nI will check my bank account and confirm it shortly. You will get another email as soon as it is confirmed.\n\n{site_name}",
            ],
            'bank_confirmed' => [
                'to' => 'student', 'label' => 'Bank Payment Confirmed', 'when' => 'Sent when you mark a bank transfer as received.',
                'vars' => [['amount', 'Amount'], ['reference', 'Bank reference'], ['paid_on', 'Date paid']],
                'button' => ['Open My Dashboard', '/student'],
                'subject' => 'Your payment of {amount} is confirmed',
                'body' => "Hi {first_name},\n\nGood news: your bank transfer of {amount} has arrived. Thank you!\n\n{site_name}",
            ],
            'chat_student' => [
                'to' => 'student', 'label' => 'New Chat Message', 'when' => 'Sent when you write to a student in Student Chat and they have not read it yet.',
                'vars' => [['message', 'Your message']],
                'button' => ['Reply in My Student Space', '/student/messages?tab=chat'],
                'subject' => 'Your coach wrote to you',
                'body' => "Hi {first_name},\n\nYour coach sent you a message:\n\n\"{message}\"\n\nOpen your student space to reply.\n\n{site_name}",
            ],
            'homework_new' => [
                'to' => 'student', 'label' => 'New Homework', 'when' => 'Sent to each student when you give homework.',
                'vars' => [['homework', 'Homework title'], ['due', 'When it is due']],
                'button' => ['Open My Homework', '/student/homework'],
                'subject' => 'New homework: {homework}',
                'body' => "Hi {first_name},\n\nYou have new homework.\n\n{homework}\nDue: {due}\n\nYou can read it and send your answer from your student space.\n\n{site_name}",
            ],
            'homework_reviewed' => [
                'to' => 'student', 'label' => 'Homework Feedback', 'when' => 'Sent to a student when you give feedback on their homework.',
                'vars' => [['homework', 'Homework title'], ['result', 'Finished, or try again'], ['feedback', 'Your feedback']],
                'button' => ['Read the Feedback', '/student/homework'],
                'subject' => 'Feedback on your homework: {homework}',
                'body' => "Hi {first_name},\n\nYour coach read your homework \"{homework}\".\n\n{result}\n\n{feedback}\n\n{site_name}",
            ],
            'chat_coach' => [
                'to' => 'coach', 'label' => 'Student Wrote in Chat', 'when' => 'Sent to you when a student writes in the chat and you have not read it yet.',
                'vars' => [['message', 'Their message']],
                'button' => ['Open Student Chat', '/coach/chat'],
                'subject' => 'New message from {name}',
                'body' => "{name} ({email}) wrote to you:\n\n\"{message}\"\n\nOpen Student Chat to answer.",
            ],
            'homework_coach' => [
                'to' => 'coach', 'label' => 'Homework Handed In', 'when' => 'Sent to you when a student hands in homework.',
                'vars' => [['homework', 'Homework title']],
                'button' => ['Review Homework', '/coach/homework'],
                'subject' => '{name} handed in: {homework}',
                'body' => "{name} ({email}) handed in \"{homework}\".\n\nOpen Homework to read it and send feedback.",
            ],
            'enquiry_coach' => [
                'to' => 'coach', 'label' => 'New Enquiry', 'when' => 'Sent to you when someone fills in the contact form.',
                'vars' => [['phone', 'Their phone'], ['topic', 'What they asked about'], ['message', 'Their message']],
                'button' => ['Open Enquiries', '/coach/enquiries'],
                'subject' => 'New enquiry from {name}',
                'body' => "You have a new enquiry.\n\nFrom: {name} ({email})\nPhone: {phone}\nAbout: {topic}\n\n\"{message}\"\n\nReply to this email to answer them directly.",
            ],
            'booking_coach' => [
                'to' => 'coach', 'label' => 'New Booking', 'when' => 'Sent to you when a student books on the website.',
                'vars' => [['date', 'Lesson date'], ['time', 'Lesson time'], ['lesson_type', 'Kind of lesson'], ['platform', 'Zoom, Google Meet or WhatsApp'], ['notes', 'Their note']],
                'button' => ['Open Calendar', '/coach/calendar'],
                'subject' => 'New booking: {name}, {date} at {time}',
                'body' => "A lesson was booked.\n\nStudent: {name} ({email})\nDate: {date}\nTime: {time}\nLesson: {lesson_type}\nWhere: {platform}\nNote: {notes}",
            ],
            'order_coach' => [
                'to' => 'coach', 'label' => 'New Sale', 'when' => 'Sent to you when someone pays on the website.',
                'vars' => [['order_number', 'Order number'], ['items', 'What they bought'], ['total', 'Amount paid'], ['method', 'PayPal or card']],
                'button' => ['Open Payment History', '/coach/payments'],
                'subject' => 'New sale: {total} from {name}',
                'body' => "You made a sale.\n\nCustomer: {name} ({email})\nOrder: {order_number}\nItems: {items}\nTotal: {total}\nPaid by: {method}",
            ],
            'bank_coach' => [
                'to' => 'coach', 'label' => 'Bank Invoice Uploaded', 'when' => 'Sent to you when a student uploads a bank transfer invoice.',
                'vars' => [['amount', 'Amount'], ['reference', 'Bank reference'], ['paid_on', 'Date paid']],
                'button' => ['Review Invoice', '/coach/payments'],
                'subject' => 'Bank invoice from {name}: {amount}',
                'body' => "{name} uploaded a bank transfer invoice.\n\nAmount: {amount}\nPaid on: {paid_on}\nReference: {reference}\n\nCheck your bank account, then mark it as received in Payment History.",
            ],
        ];
    }

    /** @return list<array{0:string,1:string}> */
    public static function placeholders(string $event): array
    {
        return array_merge(self::PERSON, self::events()[$event]['vars'] ?? []);
    }

    /**
     * Saved edits laid over the defaults.
     *
     * @return array{enabled: bool, subject: string, body: string}
     */
    public static function template(string $event): array
    {
        $e = self::events()[$event];
        $saved = json_decode((string) SiteSetting::get(self::KEY, ''), true);
        $mine = is_array($saved) ? ($saved[$event] ?? []) : [];

        return [
            'enabled' => (bool) ($mine['enabled'] ?? true),
            'subject' => (string) (($mine['subject'] ?? '') !== '' ? $mine['subject'] : $e['subject']),
            'body' => (string) (($mine['body'] ?? '') !== '' ? $mine['body'] : $e['body']),
        ];
    }

    /** @param array<string, array{enabled?:bool,subject?:string,body?:string}> $templates */
    public static function saveTemplates(array $templates): void
    {
        $clean = [];
        foreach (self::events() as $key => $e) {
            $t = $templates[$key] ?? null;
            if (! $t) {
                continue;
            }
            $clean[$key] = [
                'enabled' => (bool) ($t['enabled'] ?? true),
                // Same as the default? Store nothing, so future wording improvements still apply
                'subject' => trim((string) ($t['subject'] ?? '')) === $e['subject'] ? '' : trim((string) ($t['subject'] ?? '')),
                'body' => trim((string) ($t['body'] ?? '')) === $e['body'] ? '' : trim((string) ($t['body'] ?? '')),
            ];
        }
        SiteSetting::set(self::KEY, json_encode($clean), 'mail');
    }

    /**
     * Fill {placeholders}. HTML-safe when $html is true. Unknown placeholders are removed.
     *
     * @param  array<string, mixed>  $vars
     */
    public static function fill(string $text, array $vars, bool $html): string
    {
        return preg_replace_callback('/\{([a-z_]+)\}/', function ($m) use ($vars, $html) {
            $v = (string) ($vars[$m[1]] ?? '');

            return $html ? e($v) : $v;
        }, $text);
    }

    /**
     * Send one automatic email. Never throws: a mail problem must never break
     * a booking, an enquiry or a payment. Returns whether it was handed to the mail server.
     *
     * @param  array<string, mixed>  $vars
     */
    public static function send(string $event, ?string $to, array $vars, ?string $replyTo = null, bool $ignoreSwitch = false): bool
    {
        $e = self::events()[$event] ?? null;
        if (! $e || ! $to || ! filter_var($to, FILTER_VALIDATE_EMAIL)) {
            return false;
        }
        $t = self::template($event);
        if (! $t['enabled'] && ! $ignoreSwitch) {
            return false;
        }

        $vars += [
            'name' => '', 'email' => '', 'site_name' => config('app.name'), 'site_url' => url('/'),
        ];
        $vars['first_name'] = $vars['first_name'] ?? (explode(' ', trim((string) $vars['name']))[0] ?: 'there');
        foreach ($vars as $k => $v) {
            $vars[$k] = is_scalar($v) || $v === null ? (string) $v : '';
        }

        $subject = trim(self::fill($t['subject'], $vars, false));
        $body = nl2br(self::fill($t['body'], $vars, true));
        [$buttonLabel, $buttonPath] = $e['button'];

        try {
            MailSettings::apply(); // idempotent; makes sure the saved server is used
            $html = view('emails.auto', [
                'heading' => $subject,
                'body' => $body,
                'buttonLabel' => $buttonLabel,
                'buttonUrl' => url($buttonPath),
                'siteName' => $vars['site_name'],
            ])->render();

            Mail::html($html, function ($m) use ($to, $subject, $replyTo, $e) {
                $m->to($to)->subject($subject);
                $reply = $replyTo ?: ($e['to'] === 'student' ? MailSettings::replyTo() : null);
                if ($reply) {
                    $m->replyTo($reply);
                }
            });

            return true;
        } catch (\Throwable $ex) {
            Log::warning("Automatic email '{$event}' to {$to} failed: ".$ex->getMessage());

            return false;
        }
    }

    /**
     * Send to the coach's own address.
     *
     * @param  array<string, mixed>  $vars
     */
    public static function toCoach(string $event, array $vars, ?string $replyTo = null): bool
    {
        return self::send($event, MailSettings::coachEmail(), $vars, $replyTo);
    }

    private const LESSONS = [
        'free_consultation' => 'Free consultation', 'trial_lesson' => 'Trial lesson', '1to1' => '1-to-1 coaching',
        'group' => 'Group class', 'conversational' => 'Conversational club', 'business' => 'Business English',
    ];

    private const PLATFORMS = ['zoom' => 'Zoom', 'google_meet' => 'Google Meet', 'whatsapp' => 'WhatsApp'];

    public static function money(float|string $amount, ?string $currency): string
    {
        $symbols = ['GBP' => '£', 'EUR' => '€', 'USD' => '$', 'PLN' => 'zł'];
        $c = strtoupper($currency ?: 'GBP');
        $n = number_format((float) $amount, 2);

        return $c === 'PLN' ? "{$n} zł" : (($symbols[$c] ?? $c.' ').$n);
    }

    /** Placeholder values for a lesson. */
    /** The coach added or changed the meeting link of a lesson that is still to come. */
    public static function lessonLink(Booking $b, ?string $before): bool
    {
        if (blank($b->meeting_link) || $b->meeting_link === $before || ! $b->student_email
            || ! in_array($b->status, ['pending', 'confirmed'], true) || $b->booking_date->toDateString() < now()->toDateString()) {
            return false;
        }

        self::send('booking_link', $b->student_email, self::bookingVars($b));

        return true;
    }

    /** @return array<string, mixed> */
    public static function bookingVars(Booking $b, ?string $oldWhen = null): array
    {
        return [
            'old_when' => $oldWhen ?? '',
            'name' => $b->student_name, 'email' => (string) $b->student_email,
            'date' => $b->booking_date->format('l, j F Y'), 'time' => $b->time_slot,
            'lesson_type' => self::LESSONS[$b->lesson_type] ?? ucfirst((string) $b->lesson_type),
            'platform' => self::PLATFORMS[$b->platform] ?? ucfirst((string) $b->platform),
            'meeting_link' => $b->meeting_link ?: ($b->platform === 'whatsapp' ? 'We will message you on WhatsApp.' : 'We will send you the meeting link before the lesson.'),
            'notes' => $b->notes ?: '-',
        ];
    }

    /**
     * Placeholder values for an order.
     *
     * @return array<string, mixed>
     */
    public static function orderVars(Order $o): array
    {
        return [
            'name' => $o->customer_name, 'email' => $o->customer_email, 'order_number' => $o->order_number,
            'items' => collect((array) $o->items)->map(fn ($i) => ($i['name'] ?? 'Item').(($i['quantity'] ?? 1) > 1 ? ' x'.$i['quantity'] : ''))->implode(', '),
            'total' => self::money($o->total, $o->currency), 'method' => $o->payment_method === 'paypal' ? 'PayPal' : 'Card',
        ];
    }

    /**
     * Placeholder values for a bank transfer invoice.
     *
     * @return array<string, mixed>
     */
    public static function bankVars(BankPayment $p): array
    {
        return [
            'name' => $p->student_name, 'email' => $p->student_email,
            'amount' => self::money($p->amount, $p->currency), 'reference' => $p->reference ?: '-',
            'paid_on' => Carbon::parse($p->paid_on)->format('j F Y'),
        ];
    }

    /**
     * Example values so the coach can preview or test an email.
     *
     * @return array<string, string>
     */
    public static function sample(): array
    {
        return [
            'name' => 'Anna Kowalska', 'first_name' => 'Anna', 'email' => 'anna@example.com', 'phone' => '+48 500 100 200',
            'topic' => 'Business English', 'message' => 'Hi! I would like to improve my speaking before a job interview.',
            'date' => now()->addDays(3)->format('l, j F Y'), 'time' => '15:00 - 16:00', 'lesson_type' => '1-to-1 coaching',
            'platform' => 'Zoom', 'meeting_link' => 'https://zoom.us/j/123456789', 'notes' => 'First lesson',
            'old_when' => 'Monday, 4 January 2027, 14:00 - 15:00',
            'order_number' => 'EM-AB12CD34', 'items' => 'Business English Starter Pack', 'total' => '£45.00', 'method' => 'PayPal',
            'amount' => '£120.00', 'reference' => 'ANNA-DEC', 'paid_on' => now()->format('j F Y'),
        ];
    }
}
