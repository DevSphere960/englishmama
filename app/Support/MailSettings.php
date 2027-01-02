<?php

namespace App\Support;

use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Support\Facades\Crypt;

/**
 * The mail server the coach set up in the dashboard (Email Settings).
 * Until it is switched on, the website keeps using whatever is in the .env file.
 */
class MailSettings
{
    private const KEY = 'mail_smtp';

    public const DEFAULTS = [
        'enabled' => false,
        'host' => '',
        'port' => 587,
        'encryption' => 'tls', // tls (STARTTLS, port 587) | ssl (port 465) | none
        'username' => '',
        'password' => '',
        'from_address' => '',
        'from_name' => '',
        'reply_to' => '',
        'coach_email' => '',
    ];

    /** @return array<string, mixed> The saved settings, the password still encrypted. */
    public static function raw(): array
    {
        $saved = json_decode((string) SiteSetting::get(self::KEY, ''), true);

        return array_merge(self::DEFAULTS, is_array($saved) ? $saved : []);
    }

    /**
     * The settings with the password decrypted, for sending only. Never send this to the browser.
     *
     * @return array<string, mixed>
     */
    public static function load(): array
    {
        $c = self::raw();
        try {
            $c['password'] = $c['password'] ? Crypt::decryptString($c['password']) : '';
        } catch (\Throwable) {
            $c['password'] = '';
        }

        return $c;
    }

    /** @param array<string, mixed> $data  An empty password keeps the saved one. */
    public static function save(array $data): void
    {
        $current = self::raw();
        $new = array_merge($current, array_intersect_key($data, self::DEFAULTS));
        $password = (string) ($data['password'] ?? '');
        $new['password'] = $password !== '' ? Crypt::encryptString($password) : $current['password'];
        $new['enabled'] = (bool) $new['enabled'];
        $new['port'] = (int) $new['port'];

        SiteSetting::set(self::KEY, json_encode($new), 'mail');
    }

    /** Point Laravel's mailer at the saved server. Called when the mailer is first used. */
    public static function apply(): void
    {
        try {
            $c = self::load();
        } catch (\Throwable) {
            return; // database not ready (fresh install, migrations)
        }

        if ($c['enabled'] && $c['host']) {
            config([
                'mail.default' => 'smtp',
                'mail.mailers.smtp' => [
                    'transport' => 'smtp',
                    'scheme' => $c['encryption'] === 'ssl' ? 'smtps' : 'smtp',
                    'host' => $c['host'],
                    'port' => $c['port'],
                    'username' => $c['username'] ?: null,
                    'password' => $c['password'] ?: null,
                    'timeout' => 15,
                    'local_domain' => parse_url((string) config('app.url'), PHP_URL_HOST) ?: 'localhost',
                ],
            ]);
        }

        if ($c['from_address']) {
            config(['mail.from' => [
                'address' => $c['from_address'],
                'name' => $c['from_name'] ?: config('app.name'),
            ]]);
        }
    }

    /** Where the coach's own notifications go. */
    public static function coachEmail(): ?string
    {
        $c = self::raw();

        return $c['coach_email'] ?: User::query()->get()->first(fn ($u) => $u->isAdmin())?->email;
    }

    public static function replyTo(): ?string
    {
        return self::raw()['reply_to'] ?: null;
    }
}
