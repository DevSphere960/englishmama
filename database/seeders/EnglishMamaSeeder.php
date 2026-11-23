<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\Comment;
use App\Models\LearningMaterial;
use App\Models\Order;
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
        // 1. Users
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

        $student = User::firstOrCreate(
            ['email' => 'student@example.com'],
            [
                'name' => 'Kasia Kowalska',
                'password' => Hash::make('password123'),
                'role' => 'student',
                'phone' => '+48 501 234 567',
                'avatar' => 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
            ]
        );

        // 2. Heavy Stories & Short Video Trials across EACH Category
        $stories = [
            // Conversational Feed
            [
                'title' => 'Speak with Confidence 💬 (Trial Lesson)',
                'title_pl' => 'Mów bez lęku w 3 krokach 💬 (Lekcja Próbna)',
                'category' => 'conversational',
                'type' => 'video',
                'media_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'storage_provider' => 'cloudflare',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1543269865-cbf427eff1d?auto=format&fit=crop&w=600&q=85',
                'duration' => '0:45',
                'is_trending' => true,
                'views_count' => 3420,
                'caption' => 'Cloudflare video trial: How to switch your brain from Polish grammar analysis to automatic English speech in 30 seconds.',
                'sort_order' => 1,
            ],
            [
                'title' => '5 Authentic London Phrases 🇬🇧',
                'title_pl' => '5 zwrotów z ulic Londynu 🇬🇧',
                'category' => 'conversational',
                'type' => 'video',
                'media_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'storage_provider' => 'cloudflare',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=600&q=85',
                'duration' => '0:38',
                'is_trending' => true,
                'views_count' => 4890,
                'caption' => 'Ditch "I am fine thank you"! Discover "Proper good", "Cheerio", and "Not my cup of tea".',
                'sort_order' => 2,
            ],
            [
                'title' => 'Small Talk in the UK Pub 🍺',
                'title_pl' => 'Jak swobodnie pogadać w brytyjskim pubie 🍺',
                'category' => 'conversational',
                'type' => 'video',
                'media_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'storage_provider' => 'cloudflare',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=600&q=85',
                'duration' => '0:50',
                'is_trending' => false,
                'views_count' => 2190,
                'caption' => 'How to order your drink and join a conversation naturally without looking awkward.',
                'sort_order' => 3,
            ],

            // Business English Feed
            [
                'title' => 'Corporate Meeting Power Phrases 💼',
                'title_pl' => 'Zwroty dyplomatyczne na spotkaniach zarządu 💼',
                'category' => 'business',
                'type' => 'video',
                'media_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'storage_provider' => 'cloudflare',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=600&q=85',
                'duration' => '0:42',
                'is_trending' => true,
                'views_count' => 5120,
                'caption' => 'Video trial: Polite pushback in English: "I see your point, however..." vs "No, you are wrong".',
                'sort_order' => 4,
            ],
            [
                'title' => 'Tech & IT Interview Pitch 💻',
                'title_pl' => 'Angielski na rozmowie o pracę w IT / Tech 💻',
                'category' => 'business',
                'type' => 'video',
                'media_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'storage_provider' => 'cloudflare',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=85',
                'duration' => '0:35',
                'is_trending' => true,
                'views_count' => 3890,
                'caption' => 'How Polish software developers describe architecture, sprint agile planning and problem solving.',
                'sort_order' => 5,
            ],
            [
                'title' => 'Email Cheat Sheet Pack 📄',
                'title_pl' => 'Ściąga z Maili Biznesowych (PDF) 📄',
                'category' => 'business',
                'type' => 'pdf',
                'media_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'storage_provider' => 'cloudflare',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1455390582262-044c1242d4b6?auto=format&fit=crop&w=600&q=85',
                'duration' => 'PDF Pack',
                'is_trending' => true,
                'views_count' => 4100,
                'caption' => '25 copy-paste corporate email templates for client escalation, negotiations and follow-ups.',
                'sort_order' => 6,
            ],

            // Grammar & False Friends Feed
            [
                'title' => 'Actually ≠ Aktualnie! (False Friends) 🚫',
                'title_pl' => 'Pułapka: Actually nie znaczy aktualnie! 🚫',
                'category' => 'grammar',
                'type' => 'video',
                'media_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'storage_provider' => 'cloudflare',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=85',
                'duration' => '0:25',
                'is_trending' => true,
                'views_count' => 6820,
                'caption' => 'Short video lecture explaining the top 7 Polish false friends that cause funny misunderstandings.',
                'sort_order' => 7,
            ],
            [
                'title' => 'Present Perfect in 60 Seconds ⏱️',
                'title_pl' => 'Present Perfect wytłumaczony w 60 sekund ⏱️',
                'category' => 'grammar',
                'type' => 'video',
                'media_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'storage_provider' => 'cloudflare',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=600&q=85',
                'duration' => '0:58',
                'is_trending' => true,
                'views_count' => 5410,
                'caption' => 'Stop stressing over "have done" vs "did"! Understand the result link to now.',
                'sort_order' => 8,
            ],
            [
                'title' => 'Tenses Cheat Sheet (Freemium PDF) 📄',
                'title_pl' => 'Ściąga z Czasów z Częścią Darmową 📄',
                'category' => 'grammar',
                'type' => 'pdf',
                'media_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'storage_provider' => 'cloudflare',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=85',
                'duration' => 'PDF Guide',
                'is_trending' => false,
                'views_count' => 3120,
                'caption' => 'Visual infographic comparison of all 12 tenses with Polish translation hints.',
                'sort_order' => 9,
            ],

            // Listening Feed
            [
                'title' => 'Train Station Announcements UK 🚆',
                'title_pl' => 'Zapowiedzi na stacjach w Anglii 🚆',
                'category' => 'listening',
                'type' => 'video',
                'media_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'storage_provider' => 'cloudflare',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=85',
                'duration' => '0:40',
                'is_trending' => true,
                'views_count' => 3980,
                'caption' => 'Listen to fast British railway announcements and decode them line by line with Mama Asia.',
                'sort_order' => 10,
            ],
            [
                'title' => 'The "TH" & "W/V" Pronunciation Hack 👅',
                'title_pl' => 'Dźwięki "TH" oraz "W/V" bez kaleczenia języka 👅',
                'category' => 'listening',
                'type' => 'video',
                'media_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'storage_provider' => 'cloudflare',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=85',
                'duration' => '0:30',
                'is_trending' => true,
                'views_count' => 4500,
                'caption' => 'Zero "senk ju" or "fenk ju"! Instant tongue placement technique for flawless English sound.',
                'sort_order' => 11,
            ],

            // Roleplays Feed
            [
                'title' => 'London Cafe: Oat Flat White, Please! ☕',
                'title_pl' => 'W kawiarni w Soho: Zamawianie bez stresu ☕',
                'category' => 'roleplays',
                'type' => 'video',
                'media_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'storage_provider' => 'cloudflare',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=600&q=85',
                'duration' => '0:45',
                'is_trending' => true,
                'views_count' => 3100,
                'caption' => 'Interactive roleplay: ordering takeaway, asking for the Wi-Fi code, and paying with contactless.',
                'sort_order' => 12,
            ],
            [
                'title' => 'Doctor / NHS Emergency Roleplay 🏥',
                'title_pl' => 'Wizyta u lekarza GP w Anglii: Scenka 🏥',
                'category' => 'roleplays',
                'type' => 'video',
                'media_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'storage_provider' => 'cloudflare',
                'thumbnail_url' => 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=85',
                'duration' => '0:55',
                'is_trending' => false,
                'views_count' => 2400,
                'caption' => 'How to describe symptoms clearly at an NHS walk-in clinic or GP appointment.',
                'sort_order' => 13,
            ],
        ];

        foreach ($stories as $story) {
            Story::updateOrCreate(['title' => $story['title']], $story);
        }

        // 3. Heavy Packages with Trial Videos & Free Preview Descriptions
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
                'free_preview_text' => "What you get in your Free 20-min Trial: Comprehensive speaking level diagnosis, identification of your Polish speech patterns, customized 6-week curriculum blueprint, and 10 conversational triggers you can use today.",
                'features' => [
                    'Short video trial preview included (Cloudflare streaming)',
                    'Tailored 1-to-1 curriculum for Polish speakers',
                    'Direct WhatsApp pronunciation audio checks between sessions',
                    'Flexible scheduling (morning & evening UK/PL time)',
                    'Session recordings & customized PDF lesson notes sent to your email',
                ],
                'features_pl' => [
                    'Darmowy podgląd wideo lekcji (Cloudflare stream)',
                    'Program nauki szyty na miarę dla osób z Polski',
                    'Wsparcie na WhatsApp i korekta wymowy audio między lekcjami',
                    'Elastyczne godziny lekcji (strefy UK i PL)',
                    'Nagrania z lekcji i autorskie notatki w PDF przesyłane na e-mail',
                ],
                'icon' => '👩‍🏫',
                'image_url' => 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80',
                'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'pdf_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'featured' => true,
                'storage_provider' => 'cloudflare',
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
                'free_preview_text' => "Free Trial Excerpt: Learn the 'Golden 5 Reaction Words' that keep native English dialogues flowing naturally even when you forget vocabulary.",
                'features' => [
                    'Free 30-sec video lecture teaser',
                    'Everyday topics: travel, socialising, UK culture',
                    'Idioms, slang & real British expressions',
                    'Accent softening & rhythm practice',
                    'Interactive role-plays and debates',
                ],
                'features_pl' => [
                    'Krótki podgląd wideo w jakości Cloudflare',
                    'Tematy z życia: podróże, praca, kultura brytyjska',
                    'Idiomy, slang i autentyczny język codzienny',
                    'Płynność, intonacja i naturalny akcent',
                    'Praktyczne scenki sytuacyjne i dyskusje',
                ],
                'icon' => '💬',
                'image_url' => 'https://images.unsplash.com/photo-1543269865-cbf427eff1d?auto=format&fit=crop&w=800&q=80',
                'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'pdf_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'featured' => false,
                'storage_provider' => 'cloudflare',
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
                'free_preview_text' => "Free Trial Excerpt: 3 executive phrases for opening meeting agendas with authority and diplomatic phrasing for disagreeing without offending British colleagues.",
                'features' => [
                    'Video lecture preview included',
                    'Executive communication & meeting diplomacy',
                    'CV & LinkedIn profile review in English',
                    'Interview preparation with simulated mock calls',
                    'Negotiations and corporate email mastery',
                ],
                'features_pl' => [
                    'Podgląd wideo z Cloudflare storage',
                    'Dyplomacja językowa i komunikacja w korporacji',
                    'Audyt CV i profilu na LinkedIn po angielsku',
                    'Przygotowanie do rozmów rekrutacyjnych (mock interviews)',
                    'Negocjacje handlowe i profesjonalny e-mail',
                ],
                'icon' => '💼',
                'image_url' => 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=800&q=80',
                'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'pdf_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'featured' => false,
                'storage_provider' => 'cloudflare',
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
                'free_preview_text' => "Free Trial Excerpt: Watch a 45-second teaser of our group debating British habits and sharing funny culture shocks.",
                'features' => [
                    'Sample group video trial available',
                    'Max 4 students per group for maximum speaking time',
                    'Fun lively topics with weekly debate themes',
                    'Access to private student Discord / Telegram group',
                    'Shared learning resources and vocabulary packs',
                ],
                'features_pl' => [
                    'Wideo podgląd atmosfery w grupie',
                    'Tylko 4 osoby w grupie – każdy dużo mówi',
                    'Ciekawe, angażujące tematy i gry komunikacyjne',
                    'Dostęp do prywatnej grupy Discord / Telegram',
                    'Wspólne materiały powtórkowe i fiszki',
                ],
                'icon' => '👥',
                'image_url' => 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80',
                'video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'pdf_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'featured' => false,
                'storage_provider' => 'cloudflare',
            ],
        ];

        foreach ($packages as $pkg) {
            Package::updateOrCreate(['slug' => $pkg['slug']], $pkg);
        }

        // 4. Heavy Learning Materials with Free Excerpt + Blurred Paid Content
        $materials = [
            [
                'slug' => 'everyday-listening-practice',
                'title' => 'Everyday British Listening Practice & Audio Pack',
                'title_pl' => 'Trening Słuchania ze Słuchu: Brytyjski Angielski',
                'category' => 'listening',
                'level' => 'A2–B1',
                'type' => 'PDF + Audio',
                'price' => 0.00, // 100% Free
                'file_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'storage_provider' => 'cloudflare',
                'preview_image' => 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=400&q=80',
                'description' => 'Free 15-page PDF with audio transcripts and comprehension quizzes for everyday life in the UK.',
                'description_pl' => 'Darmowy e-book (15 stron) z transkrypcjami i ćwiczeniami ze słuchu na codzienne sytuacje w UK.',
                'free_preview_text' => "Exercise 1: Listening to Heathrow Airport Announcement.\nAudio Transcript: 'Attention passengers on British Airways flight 842 to Warsaw Chopin...'\nVocabulary: Gate change, Delayed due to adverse weather, Final boarding call.",
                'locked_content_summary' => null,
                'downloads_count' => 1850,
            ],
            [
                'slug' => 'real-conversation-worksheet',
                'title' => 'Real Conversation Master Worksheet (20 Pages)',
                'title_pl' => 'Arkusz Praktycznych Konwersacji B1-B2',
                'category' => 'vocabulary',
                'level' => 'B1–B2',
                'type' => 'PDF',
                'price' => 4.99,
                'file_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'storage_provider' => 'cloudflare',
                'preview_image' => 'https://images.unsplash.com/photo-1455390582262-044c1242d4b6?auto=format&fit=crop&w=400&q=80',
                'description' => 'Essential connectors, opinions, and natural reactions to keep dialogues going effortlessly.',
                'description_pl' => 'Niezbędne łączniki zdań, wyrażanie opinii i naturalne reakcje, by dialog płynął lekko.',
                'free_preview_text' => "FREE SAMPLE EXCERPT:\n1. 'As far as I'm concerned...' (Jeśli o mnie chodzi...)\n2. 'To be completely honest with you...' (Szczerze mówiąc...)\n3. 'That makes total sense!' (To ma absolutny sens!)\n[Exercise A]: Fill in the blanks with natural connectors for conversation with a colleague.",
                'locked_content_summary' => "LOCKED PAGES (2 to 20): Contains 45 advanced conversational connectors, 8 interactive roleplay scripts, answer keys, and audio pronunciation MP3s.",
                'downloads_count' => 1240,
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
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'storage_provider' => 'cloudflare',
                'preview_image' => 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=400&q=80',
                'description' => 'Step-by-step roleplay dialogues: airport customs, hotels, calling a taxi, and emergency visits.',
                'description_pl' => 'Dialogi krok po kroku: odprawa na lotnisku, hotel, zamawianie taksówki i wizyta u lekarza.',
                'free_preview_text' => "FREE SAMPLE EXCERPT:\nAt the Hotel Reception:\nReceptionist: 'Good evening, checking in?'\nGuest: 'Yes, I have a reservation under Kowalski for two nights.'\nReceptionist: 'Could I see your ID and booking reference please?'",
                'locked_content_summary' => "LOCKED PAGES (2 to 14): Handling missing baggage, asking for refund at the train station, medical pharmacy roleplays, and emergency phrases with Polish phonetic guides.",
                'downloads_count' => 920,
            ],
            [
                'slug' => 'tenses-made-simple-polish-speakers',
                'title' => 'English Tenses Made Simple (For Polish Minds)',
                'title_pl' => 'Czasy w Angielskim w Pigułce (Dla Polaków)',
                'category' => 'grammar',
                'level' => 'A1–B2',
                'type' => 'PDF',
                'price' => 5.00,
                'file_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'storage_provider' => 'cloudflare',
                'preview_image' => 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=400&q=80',
                'description' => 'Clear diagrams explaining Present Perfect vs Past Simple without grammatical headache.',
                'description_pl' => 'Przejrzyste infografiki tłumaczące Present Perfect vs Past Simple bez bólu głowy.',
                'free_preview_text' => "FREE SAMPLE EXCERPT:\nRule 1: Past Simple = The time is FINISHED ('I lost my keys yesterday' - and maybe I found them).\nRule 2: Present Perfect = The result affects NOW ('I have lost my keys' - I still cannot enter my house!).",
                'locked_content_summary' => "LOCKED PAGES (2 to 18): Full timeline diagrams for all 12 tenses, 50 practice sentences tailored to Polish grammar habits, and full solution keys.",
                'downloads_count' => 2840,
            ],
            [
                'slug' => 'business-email-templates-pack',
                'title' => 'Executive Business Email Templates & Negotiations',
                'title_pl' => 'Szablony Maile Biznesowe & Negocjacje',
                'category' => 'business',
                'level' => 'B2–C1',
                'type' => 'PDF',
                'price' => 6.50,
                'file_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'trial_video_url' => 'https://www.w3schools.com/html/mov_bbb.mp4',
                'storage_provider' => 'cloudflare',
                'preview_image' => 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=400&q=80',
                'description' => 'Polite follow-ups, negotiations, meeting scheduling, and deadline requests.',
                'description_pl' => 'Profesjonalne szablony e-mail na trudne sytuacje w korporacji i kontaktach z zagranicznymi klientami.',
                'free_preview_text' => "FREE SAMPLE TEMPLATE 1:\nSubject: Quick follow-up regarding [Project Name]\nDear [Name],\nI hope this email finds you well. I am writing to kindly check if you have had a moment to review the proposal sent on Tuesday...",
                'locked_content_summary' => "LOCKED PAGES (2 to 22): 20 advanced templates: Handling delayed payments, polite diplomatic disagreements, salary review requests, and contract closing letters.",
                'downloads_count' => 1410,
            ],
        ];

        foreach ($materials as $mat) {
            LearningMaterial::updateOrCreate(['slug' => $mat['slug']], $mat);
        }

        // 5. Heavy Comments & Testimonials
        $comments = [
            [
                'name' => 'Ania Kowalczyk',
                'email' => 'ania.k@example.pl',
                'avatar' => 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80',
                'commentable_type' => 'package',
                'commentable_id' => 1,
                'content' => 'Przez lata bałam się mówić po angielsku w pracy w Londynie. Po 6 tygodniach z English Mama poprowadziłam całe spotkanie zarządu bez potu na czole! Niesamowita energia.',
                'rating' => 5,
                'likes' => 38,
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
                'likes' => 27,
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
                'likes' => 19,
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
                'likes' => 14,
                'is_approved' => true,
            ],
            [
                'name' => 'Monika Lewandowska',
                'email' => 'monika.l@example.pl',
                'avatar' => 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=160&q=80',
                'commentable_type' => 'package',
                'commentable_id' => 3,
                'content' => 'Angielski biznesowy przygotował mnie perfekcyjnie do rozmowy rekrutacyjnej w firmie fintech w City of London. Dostałam tę pracę!',
                'rating' => 5,
                'likes' => 31,
                'is_approved' => true,
            ],
        ];

        foreach ($comments as $comm) {
            Comment::create($comm);
        }

        // 6. Sample Customer Orders & Billing History (for Student Portal)
        $orders = [
            [
                'order_number' => 'EM-74291A',
                'user_id' => $student->id,
                'customer_name' => 'Kasia Kowalska',
                'customer_email' => 'student@example.com',
                'customer_phone' => '+48 501 234 567',
                'payment_method' => 'paypal',
                'transaction_id' => 'PAYID-MT7918234190',
                'items' => [
                    [
                        'id' => 1,
                        'name' => '1-to-1 Intensive Coaching (Hour 1)',
                        'price' => 35.00,
                        'quantity' => 1,
                        'zoom_link' => 'https://zoom.us/j/9812481923',
                    ],
                    [
                        'id' => 'mat-2',
                        'name' => 'Real Conversation Master Worksheet (20 Pages)',
                        'price' => 4.99,
                        'quantity' => 1,
                        'download_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                    ],
                ],
                'subtotal' => 39.99,
                'total' => 39.99,
                'currency' => 'GBP',
                'payment_status' => 'completed',
                'created_at' => now()->subDays(3),
            ],
            [
                'order_number' => 'EM-91823B',
                'user_id' => $student->id,
                'customer_name' => 'Kasia Kowalska',
                'customer_email' => 'student@example.com',
                'customer_phone' => '+48 501 234 567',
                'payment_method' => 'stripe',
                'transaction_id' => 'ch_3N1K892BFy5Xh3dYr1aBc9',
                'items' => [
                    [
                        'id' => 'mat-4',
                        'name' => 'English Tenses Made Simple (Full PDF Guide)',
                        'price' => 5.00,
                        'quantity' => 1,
                        'download_url' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                    ],
                ],
                'subtotal' => 5.00,
                'total' => 5.00,
                'currency' => 'GBP',
                'payment_status' => 'completed',
                'created_at' => now()->subDays(1),
            ],
        ];

        foreach ($orders as $ord) {
            Order::updateOrCreate(['order_number' => $ord['order_number']], $ord);
        }

        // 7. Site Settings & Cloudflare credentials
        $settings = [
            'brand_name' => 'English Mama',
            'tagline' => 'Learn • Speak • Achieve with Joy 🇬🇧🇵🇱',
            'coach_name' => 'Mama Asia (UK Certified English Coach)',
            'email' => 'hello@englishmama.co.uk',
            'phone' => '+44 7700 900077',
            'whatsapp' => 'https://wa.me/447700900077?text=Hi%20English%20Mama!%20I%20would%20like%20to%20learn%20more%20about%20your%20lessons',
            'location' => 'London, United Kingdom (Online worldwide)',
            'cloudflare_storage_url' => 'https://pub-demo-r2.englishmama.co.uk',
            'cloudflare_stream_active' => 'true',
            'facebook_pixel_id' => '123456789012345',
            'google_analytics_id' => 'G-ENGL1SHMAMA',
            'paypal_client_id' => 'BAAIdjeEuNVKDdn-GNPX7yW10xbnIVXA0MMD8pg6L4q9BmbyvHRP93xg-jxTOSP80WdOH2XDuPQuG9to4g',
            'stripe_public_key' => 'pk_test_demo_stripe_key',
            'instagram_handle' => '@englishmama.uk',
            'tiktok_handle' => '@englishmama_uk',
        ];

        foreach ($settings as $key => $val) {
            SiteSetting::set($key, $val);
        }
    }
}
