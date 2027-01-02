<?php

namespace App\Support;

use App\Models\SiteSetting;

/**
 * Every piece of text on the Packages & Shop page, editable by the coach.
 * What the coach saves wins; anything left empty falls back to the starter text below.
 */
class ShopContent
{
    private const KEY = 'shop_page';

    /**
     * A text in two languages.
     *
     * @return array{en: string, pl: string}
     */
    private static function t(string $en, string $pl): array
    {
        return ['en' => $en, 'pl' => $pl];
    }

    /** @return array<string, mixed> */
    public static function defaults(): array
    {
        return [
            'hero' => [
                'eyebrow' => self::t('Lessons · Worksheets · Guides', 'Lekcje · Karty pracy · Poradniki'),
                'title' => self::t('Everything you need to', 'Wszystko, czego potrzebujesz, by'),
                'highlight' => self::t('speak with confidence', 'mówić pewnie'),
                'description' => self::t(
                    'Live lessons with your English Mama coaches, plus free and premium PDFs you can download today. Start with something free, or jump straight in.',
                    'Lekcje na żywo z trenerkami English Mama oraz darmowe i płatne PDF-y do pobrania od ręki. Zacznij od czegoś za darmo albo od razu przejdź dalej.'
                ),
            ],
            'lessons' => [
                'title' => self::t('Lesson packages', 'Pakiety lekcji'),
                'description' => self::t(
                    'Live lessons with Magda and Marta. Pick a plan, pay securely, and we arrange your lessons together.',
                    'Lekcje na żywo z Magdą i Martą. Wybierz plan, zapłać bezpiecznie, a lekcje ustalimy wspólnie.'
                ),
            ],
            'pdfs' => [
                'title' => self::t('PDF worksheets & guides', 'Karty pracy i poradniki PDF'),
                'description' => self::t(
                    'Print them or study on your tablet. Free ones to get you started, premium ones to go deeper.',
                    'Wydrukuj je lub ucz się na tablecie. Darmowe na początek, premium na więcej.'
                ),
            ],
            'promises' => [
                ['title' => self::t('Free 20-min trial', 'Darmowa lekcja próbna 20 min'), 'text' => self::t('Try before you pay', 'Sprawdź, zanim zapłacisz')],
                ['title' => self::t('No long contracts', 'Bez długich umów'), 'text' => self::t('Stop whenever you like', 'Zrezygnujesz, kiedy chcesz')],
                ['title' => self::t('Secure PayPal checkout', 'Bezpieczna płatność PayPal'), 'text' => self::t('We never see your card', 'Nie widzimy Twojej karty')],
                ['title' => self::t('Instant PDF access', 'Natychmiastowy dostęp do PDF'), 'text' => self::t('Download in one click', 'Pobierz jednym kliknięciem')],
            ],
            'nudge' => [
                'title' => self::t('Not sure which plan is right for you?', 'Nie wiesz, który plan wybrać?'),
                'text' => self::t('Chat with us for 20 minutes. It is free, and you will leave with a clear plan.', 'Porozmawiaj z nami 20 minut. To za darmo, a wyjdziesz z jasnym planem.'),
                'button' => self::t('Book my free chat', 'Umów darmową rozmowę'),
            ],
            'faq_title' => self::t('Questions before you buy?', 'Pytania przed zakupem?'),
            'faq' => [
                ['q' => self::t('How do online lessons work?', 'Jak wyglądają lekcje online?'), 'a' => self::t('We meet on Zoom or Google Meet. Lessons are friendly and 100% interactive: we talk, listen and polish your pronunciation. After each lesson you get PDF notes.', 'Spotykamy się przez Zoom lub Google Meet. Lekcje są przyjazne i w 100% interaktywne: rozmawiamy, słuchamy i szlifujemy wymowę. Po każdej lekcji dostajesz notatki w PDF.')],
                ['q' => self::t('What if I need to move a lesson?', 'Co jeśli muszę przełożyć lekcję?'), 'a' => self::t('No problem. Message us on WhatsApp 24 hours before and we will find a new time that suits you.', 'Bez problemu. Napisz do nas na WhatsApp 24 godziny wcześniej, a znajdziemy nowy, dogodny termin.')],
                ['q' => self::t('How do I pay, and is it safe?', 'Jak zapłacić i czy to bezpieczne?'), 'a' => self::t('Checkout is handled by PayPal, so we never see your card details. You will need a free student account, which takes less than a minute.', 'Płatność obsługuje PayPal, więc nie widzimy danych Twojej karty. Potrzebujesz darmowego konta ucznia, co zajmuje mniej niż minutę.')],
                ['q' => self::t('When do I get my PDF?', 'Kiedy dostanę swój PDF?'), 'a' => self::t('Free PDFs download straight away. Premium PDFs unlock in your student account as soon as your payment is complete.', 'Darmowe PDF-y pobierzesz od razu. Płatne PDF-y odblokują się na Twoim koncie ucznia zaraz po opłaceniu zamówienia.')],
            ],
            'cta' => [
                'title' => self::t('Still deciding? Talk to a real coach.', 'Wciąż się zastanawiasz? Porozmawiaj z trenerką.'),
                'text' => self::t('PDFs are great. A friendly 20-minute chat with us is even better, and it is free.', 'PDF-y są świetne. Przyjazna 20-minutowa rozmowa z nami jest jeszcze lepsza, i jest za darmo.'),
                'button' => self::t('Book my free trial', 'Zarezerwuj darmową lekcję'),
            ],
        ];
    }

    /**
     * What the page shows: the saved text, with the starter text filling any gaps.
     *
     * @return array<string, mixed>
     */
    public static function get(): array
    {
        $saved = json_decode((string) SiteSetting::get(self::KEY, ''), true);
        $saved = is_array($saved) ? $saved : [];
        $d = self::defaults();

        $text = function (mixed $s, array $fallback): array {
            $en = is_array($s) ? trim((string) ($s['en'] ?? '')) : '';
            $pl = is_array($s) ? trim((string) ($s['pl'] ?? '')) : '';

            return ['en' => $en !== '' ? $en : $fallback['en'], 'pl' => $pl !== '' ? $pl : $fallback['pl']];
        };
        $block = function (string $key, array $fields) use ($saved, $d, $text): array {
            $out = [];
            foreach ($fields as $f) {
                $out[$f] = $text($saved[$key][$f] ?? null, $d[$key][$f]);
            }

            return $out;
        };

        // Lists: the coach's own list wins, even a shorter one. Never saved = the starter list.
        $promises = array_key_exists('promises', $saved) && is_array($saved['promises'])
            ? collect($saved['promises'])->map(fn ($p) => ['title' => $text($p['title'] ?? null, ['en' => '', 'pl' => '']), 'text' => $text($p['text'] ?? null, ['en' => '', 'pl' => ''])])->filter(fn ($p) => $p['title']['en'] !== '')->values()->all()
            : $d['promises'];
        $faq = array_key_exists('faq', $saved) && is_array($saved['faq'])
            ? collect($saved['faq'])->map(fn ($q) => ['q' => $text($q['q'] ?? null, ['en' => '', 'pl' => '']), 'a' => $text($q['a'] ?? null, ['en' => '', 'pl' => ''])])->filter(fn ($q) => $q['q']['en'] !== '' && $q['a']['en'] !== '')->values()->all()
            : $d['faq'];

        return [
            'hero' => $block('hero', ['eyebrow', 'title', 'highlight', 'description']),
            'lessons' => $block('lessons', ['title', 'description']),
            'pdfs' => $block('pdfs', ['title', 'description']),
            'promises' => $promises,
            'nudge' => $block('nudge', ['title', 'text', 'button']),
            'faq_title' => $text($saved['faq_title'] ?? null, $d['faq_title']),
            'faq' => $faq,
            'cta' => $block('cta', ['title', 'text', 'button']),
        ];
    }

    /** @param  array<string, mixed>  $data */
    public static function save(array $data): void
    {
        SiteSetting::set(self::KEY, json_encode($data, JSON_UNESCAPED_UNICODE), 'content');
    }

    public static function reset(): void
    {
        SiteSetting::where('key', self::KEY)->delete();
    }
}
