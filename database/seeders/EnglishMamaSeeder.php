<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\Comment;
use App\Models\LearningMaterial;
use App\Models\Package;
use App\Models\SeoMeta;
use App\Models\SiteSetting;
use App\Models\Story;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class EnglishMamaSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Admin / Coach user
        $admin = User::firstOrCreate(
            ['email' => 'coach@englishmama.co.uk'],
            [
                'name' => 'Mama Asia (English Mama)',
                'password' => Hash::make('password123'),
                'role' => 'admin',
                'phone' => '+44 7700 900077',
                'avatar' => 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
            ]
        );

        // Demo student
        User::firstOrCreate(
            ['email' => 'student@example.com'],
            [
                'name' => 'Kasia Kowalska',
                'password' => Hash::make('password123'),
                'role' => 'student',
                'phone' => '+48 501 234 567',
                'avatar' => 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
            ]
        );

        // 2. Instagram Stories (Video + PDF, with Trending status!)
        $stories = [
            [
                'title' => 'Speak with Confidence 💬',
                'title_pl' => 'Mów pewnie bez strachu 💬',
                'category' => 'conversational',
                'type' => 'video',
                'media_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1543269865-cbf427eff1d?auto=format&fit=crop&w=600&q=85',
                'duration' => '0:24',
                'is_trending' => true,
                'views_count' => 1420,
                'caption' => 'The #1 trick to overcome the fear of speaking English as a Polish native! Break the silence today.',
                'sort_order' => 1,
            ],
            [
                'title' => '5 Phrases Brits REALLY Use 🇬🇧',
                'title_pl' => '5 zwrotów, których naprawdę używają Brytyjczycy 🇬🇧',
                'category' => 'conversational',
                'type' => 'video',
                'media_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=600&q=85',
                'duration' => '0:31',
                'is_trending' => true,
                'views_count' => 2890,
                'caption' => 'Stop saying "I am fine thank you and you"! Here are authentic British expressions.',
                'sort_order' => 2,
            ],
            [
                'title' => 'Cheat Sheet: Polish False Friends 📄',
                'title_pl' => 'Ściąga: Fałszywi Przyjaciele w Angielskim 📄',
                'category' => 'grammar',
                'type' => 'pdf',
                'media_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1455390582262-044c1242d4b6?auto=format&fit=crop&w=600&q=85',
                'duration' => 'PDF Guide',
                'is_trending' => true,
                'views_count' => 3100,
                'caption' => 'Actually ≠ Aktualnie! Download this free PDF guide to avoid classic Polish mistakes.',
                'sort_order' => 3,
            ],
            [
                'title' => 'Order Coffee Like a Local ☕',
                'title_pl' => 'Zamawiaj kawę jak lokals w Londynie ☕',
                'category' => 'roleplays',
                'type' => 'video',
                'media_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=600&q=85',
                'duration' => '0:42',
                'is_trending' => false,
                'views_count' => 980,
                'caption' => 'Mini cafe roleplay in Soho, London. Oat flat white, please!',
                'sort_order' => 4,
            ],
            [
                'title' => 'Business English Email Templates 💼',
                'title_pl' => 'Szablony e-maili biznesowych po angielsku 💼',
                'category' => 'business',
                'type' => 'pdf',
                'media_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=85',
                'duration' => 'PDF Pack',
                'is_trending' => true,
                'views_count' => 1740,
                'caption' => 'Polite follow-ups, negotiations and meeting requests for corporate and IT professionals.',
                'sort_order' => 5,
            ],
            [
                'title' => 'Pronunciation: The "TH" sound 👅',
                'title_pl' => 'Wymowa: Dźwięk "TH" bez wysiłku 👅',
                'category' => 'listening',
                'type' => 'video',
                'media_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=600&q=85',
                'duration' => '0:28',
                'is_trending' => false,
                'views_count' => 1120,
                'caption' => 'No more "senk ju" or "fenk ju"! Master the tongue position in 20 seconds.',
                'sort_order' => 6,
            ],
        ];

        foreach ($stories as $story) {
            Story::updateOrCreate(['title' => $story['title']], $story);
        }

        // 3. Packages & Services
        $packages = [
            [
                'slug' => '1-to-1-intensive-coaching',
                'name' => '1-to-1 Intensive Coaching',
                'name_pl' => 'Indywidualny Coaching 1-na-1',
                'category' => '1-to-1',
                'level' => 'All levels',
                'price' => 35.00,
                'currency' => 'GBP',
                'unit' => 'per hour',
                'description' => 'Personalized 60-min sessions shaped 100% around your career, travel, or conversation goals.',
                'description_pl' => 'Indywidualne 60-minutowe lekcje dopasowane w 100% do Twoich celów zawodowych, życiowych i barier językowych.',
                'features' => [
                    'Tailored 1-to-1 curriculum for Polish speakers',
                    'Direct WhatsApp pronunciation audio checks',
                    'Flexible scheduling (morning & evening UK/PL time)',
                    'Session recordings & customized PDF notes',
                ],
                'features_pl' => [
                    'Program nauki szyty na miarę dla osób z Polski',
                    'Wsparcie na WhatsApp i korekta wymowy audio',
                    'Elastyczne godziny lekcji (strefy UK i PL)',
                    'Nagrania z lekcji i autorskie notatki w PDF',
                ],
                'icon' => '👩‍🏫',
                'image_url' => 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
                'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'pdf_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'featured' => true,
            ],
            [
                'slug' => 'conversational-english-booster',
                'name' => 'Conversational English Booster',
                'name_pl' => 'Swobodna Konwersacja & Przełamywanie Bariery',
                'category' => 'conversational',
                'level' => 'B1-B2',
                'price' => 28.00,
                'currency' => 'GBP',
                'unit' => 'per hour',
                'description' => 'Real-life speaking sessions to ditch translation in your head and speak fluidly without anxiety.',
                'description_pl' => 'Skupienie na swobodnym mówieniu bez tłumaczenia w myślach i bez stresu przed pomyłką.',
                'features' => [
                    'Everyday topics: travel, socialising, UK culture',
                    'Idioms, slang & real British expressions',
                    'Accent softening & rhythm practice',
                    'Interactive role-plays and debates',
                ],
                'features_pl' => [
                    'Tematy z życia: podróże, praca, kultura brytyjska',
                    'Idiomy, slang i autentyczny język codzienny',
                    'Płynność, intonacja i naturalny akcent',
                    'Praktyczne scenki sytuacyjne i dyskusje',
                ],
                'icon' => '💬',
                'image_url' => 'https://images.unsplash.com/photo-1543269865-cbf427eff1d?auto=format&fit=crop&w=800&q=80',
                'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'pdf_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'featured' => false,
            ],
            [
                'slug' => 'business-english-for-professionals',
                'name' => 'Business English for Professionals',
                'name_pl' => 'Angielski Biznesowy dla Profesjonalistów',
                'category' => 'business',
                'level' => 'B2-C1',
                'price' => 45.00,
                'currency' => 'GBP',
                'unit' => 'per hour',
                'description' => 'Master meetings, presentations, job interviews, and international client correspondence.',
                'description_pl' => 'Pewność w spotkaniach zarządczych, prezentacjach, rekrutacjach i korespondencji z zagranicznymi klientami.',
                'features' => [
                    'Executive communication & meeting diplomacy',
                    'CV & LinkedIn profile review in English',
                    'Interview preparation with simulated mock calls',
                    'Negotiations and corporate email mastery',
                ],
                'features_pl' => [
                    'Dyplomacja językowa i komunikacja w korporacji',
                    'Audyt CV i profilu na LinkedIn po angielsku',
                    'Przygotowanie do rozmów rekrutacyjnych (mock interviews)',
                    'Negocjacje handlowe i profesjonalny e-mail',
                ],
                'icon' => '💼',
                'image_url' => 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=800&q=80',
                'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'pdf_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'featured' => false,
            ],
            [
                'slug' => 'group-speaking-club-pl-uk',
                'name' => 'Group Speaking Club (PL-UK)',
                'name_pl' => 'Klub Konwersacyjny w Małych Grupach',
                'category' => 'group',
                'level' => 'A2-B2',
                'price' => 18.00,
                'currency' => 'GBP',
                'unit' => 'per person / session',
                'description' => 'Dynamic 4-person groups meeting weekly to debate, play language games and build community.',
                'description_pl' => 'Kameralne grupy (max 4 osoby) spotykające się co tydzień. Super atmosfera, gry językowe i wspierająca społeczność.',
                'features' => [
                    'Max 4 students per group for maximum speaking time',
                    'Fun lively topics with weekly debate themes',
                    'Access to private student Discord / Telegram group',
                    'Shared learning resources and vocabulary packs',
                ],
                'features_pl' => [
                    'Tylko 4 osoby w grupie – każdy dużo mówi',
                    'Ciekawe, angażujące tematy i gry komunikacyjne',
                    'Dostęp do prywatnej grupy Discord / Telegram',
                    'Wspólne materiały powtórkowe i fiszki',
                ],
                'icon' => '👥',
                'image_url' => 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80',
                'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'pdf_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'featured' => false,
            ],
        ];

        foreach ($packages as $pkg) {
            Package::updateOrCreate(['slug' => $pkg['slug']], $pkg);
        }

        // 4. Learning Materials
        $materials = [
            [
                'slug' => 'everyday-listening-practice',
                'title' => 'Everyday British Listening Practice',
                'title_pl' => 'Trening Słuchania ze Słuchu: Brytyjski Angielski',
                'category' => 'listening',
                'level' => 'A2–B1',
                'type' => 'PDF + Audio',
                'price' => 0.00,
                'file_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'preview_image' => 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=400&q=80',
                'description' => 'Free 15-page PDF with audio transcripts and comprehension quizzes for everyday life in the UK.',
                'description_pl' => 'Darmowy e-book (15 stron) z transkrypcjami i ćwiczeniami ze słuchu na codzienne sytuacje w UK.',
                'downloads_count' => 1250,
            ],
            [
                'slug' => 'real-conversation-worksheet',
                'title' => 'Real Conversation Master Worksheet',
                'title_pl' => 'Arkusz Praktycznych Konwersacji B1-B2',
                'category' => 'vocabulary',
                'level' => 'B1–B2',
                'type' => 'PDF',
                'price' => 4.99,
                'file_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'preview_image' => 'https://images.unsplash.com/photo-1455390582262-044c1242d4b6?auto=format&fit=crop&w=400&q=80',
                'description' => 'Essential connectors, opinions, and natural reactions to keep dialogues going effortlessly.',
                'description_pl' => 'Niezbędne łączniki zdań, wyrażanie opinii i naturalne reakcje, by dialog płynął lekko.',
                'downloads_count' => 840,
            ],
            [
                'slug' => 'travel-roleplay-guide',
                'title' => 'UK Travel & Airport Survival Pack',
                'title_pl' => 'Pakiet Przetrwania: Podróże i Lotniska w UK',
                'category' => 'roleplays',
                'level' => 'A2–B1',
                'type' => 'PDF',
                'price' => 3.50,
                'file_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'preview_image' => 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=400&q=80',
                'description' => 'Step-by-step roleplay dialogues: airport customs, hotels, calling a taxi, and emergency visits.',
                'description_pl' => 'Dialogi krok po kroku: odprawa na lotnisku, hotel, zamawianie taksówki i wizyta u lekarza.',
                'downloads_count' => 620,
            ],
            [
                'slug' => 'tenses-made-simple-polish-speakers',
                'title' => 'English Tenses Made Simple (For Polish Speakers)',
                'title_pl' => 'Czasy w Angielskim w Pigułce (Dla Polaków)',
                'category' => 'grammar',
                'level' => 'A1–B2',
                'type' => 'PDF',
                'price' => 5.00,
                'file_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'preview_image' => 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=400&q=80',
                'description' => 'Clear diagrams explaining Present Perfect vs Past Simple without grammatical headache.',
                'description_pl' => 'Przejrzyste infografiki tłumaczące Present Perfect vs Past Simple bez bólu głowy.',
                'downloads_count' => 1930,
            ],
        ];

        foreach ($materials as $mat) {
            LearningMaterial::updateOrCreate(['slug' => $mat['slug']], $mat);
        }

        // 5. Testimonials & Comments
        $comments = [
            [
                'name' => 'Ania Kowalczyk',
                'email' => 'ania.k@example.pl',
                'avatar' => 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80',
                'commentable_type' => 'package',
                'commentable_id' => 1,
                'content' => 'Przez lata bałam się mówić po angielsku w pracy w Londynie. Po 6 tygodniach z English Mama poprowadziłam całe spotkanie zarządu bez potu na czole! Niesamowita energia.',
                'rating' => 5,
                'likes' => 24,
                'is_approved' => true,
            ],
            [
                'name' => 'Mateusz Piotrowski',
                'email' => 'mateusz.p@example.pl',
                'avatar' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80',
                'commentable_type' => 'home',
                'commentable_id' => null,
                'content' => 'Lekcje są niesamowicie żywe! Krótkie filmiki na Instagramie i TikToku pomagają utrwalać zwroty w drodze do pracy. Polecam każdemu rodakowi!',
                'rating' => 5,
                'likes' => 18,
                'is_approved' => true,
            ],
            [
                'name' => 'Kasia Wójcik',
                'email' => 'kasia.w@example.pl',
                'avatar' => 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80',
                'commentable_type' => 'package',
                'commentable_id' => 2,
                'content' => 'Materiały PDF są przejrzyste i wreszcie ktoś wyjaśnił mi różnicę między Present Perfect a Past Simple po ludzku! 💗',
                'rating' => 5,
                'likes' => 12,
                'is_approved' => true,
            ],
            [
                'name' => 'Piotr Zając',
                'email' => 'piotr.z@example.pl',
                'avatar' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80',
                'commentable_type' => 'home',
                'commentable_id' => null,
                'content' => 'Płatność przez PayPal przeszła błyskawicznie, a link do lekcji na Zoom dostałem w 2 minuty. Pełen profesjonalizm!',
                'rating' => 5,
                'likes' => 9,
                'is_approved' => true,
            ],
        ];

        foreach ($comments as $comm) {
            Comment::create($comm);
        }

        // 6. Bookings sample
        Booking::create([
            'student_name' => 'Magdalena Nowak',
            'student_email' => 'magda.nowak@example.pl',
            'student_phone' => '+48 601 987 654',
            'booking_date' => now()->addDays(2)->format('Y-m-d'),
            'time_slot' => '14:00 - 14:30',
            'timezone' => 'Poland (CET)',
            'lesson_type' => 'free_consultation',
            'platform' => 'zoom',
            'english_level' => 'Intermediate (B1-B2)',
            'notes' => 'Chcę przełamać barierę mówienia przed przeprowadzką do Manchesteru.',
            'status' => 'confirmed',
            'meeting_link' => 'https://zoom.us/j/9876543210',
        ]);

        // 7. SEO Metas for all pages
        $seoList = [
            [
                'page_key' => 'home',
                'meta_title' => 'English Mama | Colorful & Funky English Coaching for Polish Students (UK)',
                'meta_title_pl' => 'English Mama | Energetyczny Angielski dla Polaków w UK i Polsce',
                'meta_description' => 'Break your English speaking barrier with a lively UK-based coach tailored for Polish speakers. 1-to-1 lessons, group clubs, stories & free consultations.',
                'meta_description_pl' => 'Przełam barierę językową z polsko-brytyjską energią! Lekcje 1-na-1, kluby konwersacyjne, materiały PDF i darmowa konsultacja.',
                'keywords' => 'english coach uk, english for polish students, angielski dla polaków, nauka angielskiego uk, lekcje angielskiego online',
                'og_image' => 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85',
                'canonical_url' => url('/'),
            ],
            [
                'page_key' => 'about',
                'meta_title' => 'About English Mama | Coach Background, UK Experience & Philosophy',
                'meta_title_pl' => 'O Mnie | English Mama - Poznaj Trenerkę i Metodę Nauki',
                'meta_description' => 'Discover the story behind English Mama: UK certified coach helping thousands of Polish students feel fearless when speaking British English.',
                'meta_description_pl' => 'Poznaj historię English Mama: certyfikowana trenerka z Wielkiej Brytanii pomagająca rodakom przełamywać strach przed mówieniem.',
                'keywords' => 'about english mama, nauczyciel angielskiego uk, lekcje z nativem, angielski bez stresu',
                'og_image' => 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1200&q=85',
                'canonical_url' => url('/about'),
            ],
            [
                'page_key' => 'services',
                'meta_title' => 'Lesson Packages & Pricing | 1-to-1, Group & Business English',
                'meta_title_pl' => 'Pakiety Lekcji i Cennik | Indywidualne, Grupowe i Biznesowe',
                'meta_description' => 'Explore affordable and flexible English lesson packages. Filter by level, category, and book with Stripe or PayPal.',
                'meta_description_pl' => 'Sprawdź pakiety lekcji dopasowane do Twojego poziomu. Filtruj, dodawaj do koszyka i płać wygodnie kartą lub PayPal.',
                'keywords' => 'english packages, cennik lekcji angielskiego, kurs angielskiego uk, angielski biznesowy',
                'og_image' => 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=85',
                'canonical_url' => url('/services'),
            ],
            [
                'page_key' => 'booking',
                'meta_title' => 'Book Free Consultation or Trial Lesson | English Mama',
                'meta_title_pl' => 'Zarezerwuj Darmową Konsultację lub Lekcję Próbną | English Mama',
                'meta_description' => 'Pick your preferred date and time slot for a free 20-minute Zoom or Google Meet trial with English Mama.',
                'meta_description_pl' => 'Wybierz dogodny termin i zarezerwuj bezpłatną 20-minutową rozmowę próbną na Zoom lub Google Meet.',
                'keywords' => 'book english trial, darmowa lekcja probna angielski, konsultacja językowa',
                'og_image' => 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=85',
                'canonical_url' => url('/booking'),
            ],
            [
                'page_key' => 'contact',
                'meta_title' => 'Contact English Mama | WhatsApp Chat & Direct Enquiries',
                'meta_title_pl' => 'Kontakt | Czat WhatsApp i Formularz Zgłoszeniowy',
                'meta_description' => 'Get in touch directly via WhatsApp or email. London UK location with online coaching worldwide.',
                'meta_description_pl' => 'Skontaktuj się bezpośrednio przez WhatsApp lub napisz wiadomość. Londyn, Wielka Brytania & zajęcia online.',
                'keywords' => 'contact english coach, whatsapp angielski, zapytaj o lekcje',
                'og_image' => 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1200&q=85',
                'canonical_url' => url('/contact'),
            ],
            [
                'page_key' => 'category-conversational',
                'meta_title' => 'Conversational English & Stories | English Mama',
                'meta_title_pl' => 'Konwersacje po Angielsku & Relacje Instagram | English Mama',
                'meta_description' => 'Watch trending conversational video shorts, PDF cheat sheets, and practical speaking tips.',
                'meta_description_pl' => 'Oglądaj relacje wideo w stylu Instagram Stories, pobieraj ściągi i ćwicz płynne mówienie.',
                'keywords' => 'conversational english, gadaj po angielsku, relacje instagram, angielski wideo',
                'og_image' => 'https://images.unsplash.com/photo-1543269865-cbf427eff1d?auto=format&fit=crop&w=1200&q=85',
                'canonical_url' => url('/category/conversational'),
            ],
            [
                'page_key' => 'category-business',
                'meta_title' => 'Business English Hub & Worksheets | English Mama',
                'meta_title_pl' => 'Angielski w Biznesie i Pracy | English Mama',
                'meta_description' => 'Corporate vocabulary, interview preparation, and email templates for Polish professionals.',
                'meta_description_pl' => 'Słownictwo korporacyjne, przygotowanie do rozmów i szablony e-mail dla specjalistów.',
                'keywords' => 'business english, angielski w pracy, maile po angielsku',
                'og_image' => 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=85',
                'canonical_url' => url('/category/business'),
            ],
        ];

        foreach ($seoList as $seo) {
            SeoMeta::updateOrCreate(['page_key' => $seo['page_key']], $seo);
        }

        // 8. Site Settings & Analytics configuration
        $settings = [
            'brand_name' => 'English Mama',
            'tagline' => 'Learn • Speak • Achieve with Joy 🇬🇧🇵🇱',
            'coach_name' => 'Mama Asia (UK Certified English Coach)',
            'email' => 'hello@englishmama.co.uk',
            'phone' => '+44 7700 900077',
            'whatsapp' => 'https://wa.me/447700900077?text=Hi%20English%20Mama!%20I%20would%20like%20to%20learn%20more%20about%20your%20lessons',
            'location' => 'London, United Kingdom (Online worldwide)',
            'facebook_pixel_id' => '123456789012345',
            'google_analytics_id' => 'G-ENGL1SHMAMA',
            'paypal_client_id' => 'sb-demo-client-id-paypal',
            'stripe_public_key' => 'pk_test_demo_stripe_key',
            'instagram_handle' => '@englishmama.uk',
            'tiktok_handle' => '@englishmama_uk',
        ];

        foreach ($settings as $key => $val) {
            SiteSetting::set($key, $val, str_contains($key, 'id') || str_contains($key, 'key') ? 'analytics' : 'general');
        }
    }
}
