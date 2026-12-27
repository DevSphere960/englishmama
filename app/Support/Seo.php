<?php

namespace App\Support;

use App\Models\Category;
use App\Models\LearningMaterial;
use App\Models\Package;
use App\Models\SeoMeta;
use Illuminate\Support\Str;

/**
 * The Google text of every public page. Anything the coach saves on the SEO page
 * wins; a field left empty uses the text written here.
 */
class Seo
{
    private const FIELDS = ['meta_title', 'meta_title_pl', 'meta_description', 'meta_description_pl', 'keywords', 'og_image', 'canonical_url'];

    private const PAGES = [
        'home' => [
            'meta_title' => 'English Mama | Online English Lessons for Polish Speakers',
            'meta_title_pl' => 'English Mama | Angielski online dla Polaków',
            'meta_description' => 'Speak British English without fear. Online 1-to-1 and group lessons for Polish speakers, with coaches who know life in the UK. Start with a free 20-minute trial.',
            'meta_description_pl' => 'Mów po angielsku bez stresu. Lekcje online indywidualne i w grupie dla Polaków, z trenerkami, które znają życie w UK. Zacznij od darmowych 20 minut.',
            'keywords' => 'English Mama, English lessons for Polish speakers, British English coach for Poles, angielski online dla Polaków, angielski dla Polaków w UK, konwersacje po angielsku online, jak przełamać barierę językową, brytyjski akcent',
        ],
        'about' => [
            'meta_title' => 'About Us | Meet Your English Mama Coaches',
            'meta_title_pl' => 'O nas | Poznaj trenerki English Mama',
            'meta_description' => 'Meet the coaches behind English Mama: 15+ years of life and teaching in the UK, and a warm way of helping Polish speakers feel confident in English.',
            'meta_description_pl' => 'Poznaj trenerki English Mama: ponad 15 lat życia i nauczania w UK oraz ciepłe podejście, które pomaga Polakom mówić po angielsku z pewnością siebie.',
            'keywords' => 'English Mama coaches, Mama Asia, English coach for Polish speakers, trenerka angielskiego dla Polaków, nauczycielka angielskiego z UK, angielski bez stresu',
        ],
        'booking' => [
            'meta_title' => 'Free 20-Minute English Trial Lesson | English Mama',
            'meta_title_pl' => 'Darmowa lekcja próbna angielskiego | English Mama',
            'meta_description' => 'Book a free 20-minute English chat on Zoom or Google Meet. Tell us your goal, meet your coach and leave with a clear plan. Made for Polish speakers.',
            'meta_description_pl' => 'Umów darmowe 20 minut na Zoom lub Google Meet. Opowiedz o swoim celu, poznaj trenerkę i wyjdź z jasnym planem nauki angielskiego.',
            'keywords' => 'free English trial lesson for Polish speakers, English Mama free trial, darmowa lekcja próbna angielskiego online, bezpłatna konsultacja angielski, lekcja angielskiego na Zoom',
        ],
        'shop' => [
            'meta_title' => 'English Lesson Packages & PDF Worksheets | English Mama',
            'meta_title_pl' => 'Pakiety lekcji i materiały PDF | English Mama',
            'meta_description' => 'Choose an English lesson package or download English Mama worksheets. Free and paid PDFs for speaking, listening and writing, made for Polish learners.',
            'meta_description_pl' => 'Wybierz pakiet lekcji angielskiego lub pobierz materiały English Mama. Darmowe i płatne PDF-y do mówienia, słuchania i pisania, dla Polaków.',
            'keywords' => 'English Mama packages, English worksheets for Polish learners PDF, pakiety lekcji angielskiego online, materiały do angielskiego PDF, ćwiczenia z angielskiego do druku, angielski cennik lekcji online',
        ],
        'contact' => [
            'meta_title' => 'Contact English Mama | WhatsApp, Email & Phone',
            'meta_title_pl' => 'Kontakt | Napisz do English Mama na WhatsApp',
            'meta_description' => 'Questions about English lessons, prices or times? Write to the English Mama coaches on WhatsApp or by email, in English or in Polish.',
            'meta_description_pl' => 'Masz pytanie o lekcje angielskiego, ceny lub terminy? Napisz do trenerek English Mama na WhatsApp lub e-mail, po polsku albo po angielsku.',
            'keywords' => 'English Mama contact, English Mama WhatsApp, kontakt English Mama, lekcje angielskiego online zapisy, trenerka angielskiego kontakt',
        ],
    ];

    /** Real search phrases for each skill the coaches teach, found by the category or package name. */
    private const SKILLS = [
        'speak' => 'English speaking practice for Polish speakers, konwersacje po angielsku online, jak zacząć mówić po angielsku, bariera językowa angielski',
        'listen' => 'British English listening practice, rozumienie ze słuchu angielski, jak zrozumieć brytyjski akcent, angielski słuchanie ćwiczenia',
        'writ' => 'English writing help for Polish speakers, pisanie po angielsku, jak napisać maila po angielsku, angielski pisanie ćwiczenia',
        'conversation' => 'English conversation lessons for Poles, konwersacje po angielsku online, angielski w mowie codziennej, small talk po angielsku',
        'business' => 'Business English for Polish professionals, angielski biznesowy online, angielski w pracy w UK, rozmowa kwalifikacyjna po angielsku',
        '1-to-1' => '1-to-1 English lessons for Polish speakers, indywidualne lekcje angielskiego online, prywatne lekcje angielskiego dla Polaków',
    ];

    /** @return array<string, string|null> */
    public static function page(string $key): array
    {
        return self::merge(SeoMeta::where('page_key', $key)->first(), self::PAGES[$key] ?? self::PAGES['home']);
    }

    /** @return array<string, string|null> */
    public static function category(Category $category): array
    {
        $saved = SeoMeta::where('page_key', 'category-'.$category->slug)->first()
            ?? SeoMeta::where('page_key', 'services')->first();

        return self::merge($saved, self::categoryText($category));
    }

    /** @return array<string, string|null> */
    public static function package(Package $package): array
    {
        return self::merge(SeoMeta::where('page_key', 'package-'.$package->slug)->first(), self::packageText($package));
    }

    /** @return array<string, string|null> */
    public static function material(LearningMaterial $material): array
    {
        return self::merge(SeoMeta::where('page_key', 'material-'.$material->slug)->first(), self::materialText($material));
    }

    /** @return array<string, string|null>|null The built-in text, shown on the coach's SEO page. */
    public static function builtIn(string $key): ?array
    {
        return self::PAGES[$key] ?? null;
    }

    /** @return array<string, string|null> */
    public static function categoryText(Category $c): array
    {
        $pl = $c->name_pl ?: $c->name;

        return [
            'meta_title' => "{$c->name} | English Lessons for Polish Speakers | English Mama",
            'meta_title_pl' => "{$pl} | Angielski dla Polaków | English Mama",
            'meta_description' => self::describe($c->description, "{$c->name} with English Mama: short videos, worksheets and online lessons in real British English, made for Polish speakers."),
            'meta_description_pl' => self::describe($c->description_pl, "{$pl} z English Mama: krótkie filmy, materiały PDF i lekcje online prawdziwego brytyjskiego angielskiego dla Polaków."),
            'keywords' => self::words($c->name, $c->slug.' '.$c->name),
        ];
    }

    /** @return array<string, string|null> */
    public static function packageText(Package $p): array
    {
        $pl = $p->name_pl ?: $p->name;

        return [
            'meta_title' => "{$p->name} | English Lesson Package | English Mama",
            'meta_title_pl' => "{$pl} | Pakiet lekcji angielskiego | English Mama",
            'meta_description' => self::describe($p->description, "{$p->name}: an English Mama lesson package for Polish speakers who want to feel confident in British English."),
            'meta_description_pl' => self::describe($p->description_pl, "{$pl}: pakiet lekcji English Mama dla Polaków, którzy chcą mówić po angielsku z pewnością siebie."),
            'keywords' => self::words($p->name, $p->category.' '.$p->name),
            'og_image' => $p->image_url,
        ];
    }

    /** @return array<string, string|null> */
    public static function materialText(LearningMaterial $m): array
    {
        $pl = $m->title_pl ?: $m->title;

        return [
            'meta_title' => "{$m->title} | English Worksheet PDF | English Mama",
            'meta_title_pl' => "{$pl} | Materiały PDF z angielskiego | English Mama",
            'meta_description' => self::describe($m->description, "{$m->title}: a printable English Mama worksheet for Polish learners of British English."),
            'meta_description_pl' => self::describe($m->description_pl, "{$pl}: materiał PDF od English Mama do druku, dla Polaków uczących się brytyjskiego angielskiego."),
            'keywords' => self::words($m->title.' PDF', $m->title.' '.$m->category),
            'og_image' => $m->preview_image,
        ];
    }

    /** The page's own name first, then phrases for the skills it is about. */
    private static function words(string $name, string $about): string
    {
        $phrases = collect(self::SKILLS)
            ->filter(fn (string $words, string $skill) => Str::contains(Str::lower($about), $skill))
            ->values()
            ->take(2);

        if ($phrases->isEmpty()) {
            $phrases->push('English lessons for Polish speakers, angielski online dla Polaków, brytyjski angielski');
        }

        return collect([$name, "{$name} English Mama", ...$phrases->flatMap(fn (string $w) => explode(', ', $w))])->unique()->implode(', ');
    }

    /** The coach's own description when it says something, otherwise a full sentence. */
    private static function describe(?string $own, string $sentence): string
    {
        $own = trim(preg_replace('/\s+/', ' ', strip_tags((string) $own)));

        return Str::limit(mb_strlen($own) >= 50 ? $own : $sentence, 160, '…', preserveWords: true);
    }

    /**
     * @param  array<string, string|null>  $text
     * @return array<string, string|null>
     */
    private static function merge(?SeoMeta $saved, array $text): array
    {
        return collect(self::FIELDS)
            ->mapWithKeys(fn (string $f) => [$f => filled($saved?->{$f}) ? $saved->{$f} : ($text[$f] ?? null)])
            ->all();
    }
}
