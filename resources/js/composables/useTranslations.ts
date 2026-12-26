import { ref, computed } from 'vue';

export type Locale = 'en' | 'pl';

const getInitialLocale = (): Locale => {
    if (
        typeof window !== 'undefined' &&
        typeof window.localStorage !== 'undefined'
    ) {
        return (
            (window.localStorage.getItem('englishmama_locale') as Locale) ||
            'en'
        );
    }
    return 'en';
};

const currentLocale = ref<Locale>(getInitialLocale());

const dictionary: Record<string, Record<Locale, string>> = {
    // Navigation
    'nav.home': { en: 'Home', pl: 'Start' },
    'nav.about': { en: 'About Us', pl: 'O Nas' },
    'nav.services': { en: 'Packages & Shop', pl: 'Pakiety & Sklep' },
    'nav.booking': { en: 'Free Trial', pl: 'Darmowa Lekcja' },
    'nav.contact': { en: 'Contact', pl: 'Kontakt' },
    'nav.stories': { en: 'Instagram Stories', pl: 'Relacje Instagram' },
    'nav.login': { en: 'Log In', pl: 'Zaloguj Się' },
    'nav.enroll': { en: 'Enroll Now', pl: 'Zapisz Się' },
    'nav.dashboard': { en: 'My Dashboard', pl: 'Mój Panel' },
    'nav.book_now': { en: 'Book a Lesson', pl: 'Zarezerwuj Lekcję' },

    // Hero Section
    'hero.badge': {
        en: 'Speak English with Confidence! Tailored for Polish Students',
        pl: 'Mów po angielsku bez wstydu! Kurs stworzony dla Polaków',
    },
    'hero.title_part1': {
        en: 'Learn British English',
        pl: 'Ucz się angielskiego',
    },
    'hero.title_part2': {
        en: 'the fun & fearless way!',
        pl: 'z energią i bez stresu!',
    },
    'hero.lead': {
        en: '1-to-1 lessons, group speaking clubs & real-life immersion with a friendly UK-based English coach. Say goodbye to language anxiety!',
        pl: 'Lekcje 1-na-1, kluby konwersacyjne i autentyczny brytyjski angielski z uśmiechniętą trenerką z UK. Pokonaj barierę mówienia!',
    },
    'hero.point1': { en: 'Zero judgment zone', pl: 'Bez oceniania i stresu' },
    'hero.point2': {
        en: 'Real British conversations',
        pl: 'Żywy język z Londynu',
    },
    'hero.point3': {
        en: 'Tailored for Polish natives',
        pl: 'Dla polskich nawyków',
    },
    'hero.book_cta': {
        en: 'Book Free 20-min Consultation →',
        pl: 'Zarezerwuj darmową konsultację 20 min →',
    },
    'hero.explore_stories': {
        en: '▷ Watch Instagram Stories',
        pl: '▷ Zobacz Relacje Instagram',
    },
    'hero.subtext': {
        en: ' Small steps, huge confidence. Over 500+ happy Polish students in the UK and Poland.',
        pl: ' Małe kroki, wielka pewność siebie. Ponad 500 zadowolonych polskich uczniów w UK i Polsce.',
    },
    'hero.glow_title': { en: 'YOUR ENGLISH', pl: 'TWÓJ ANGIELSKI' },
    'hero.glow_sub': { en: 'Glow-up starts now!', pl: 'Rozbłyśnie już dziś!' },

    // Stories Strip
    'stories.eyebrow': {
        en: 'Daily Bite-Sized Boosts',
        pl: 'Codzienna Dawka Wiedzy',
    },
    'stories.title': {
        en: 'Trending Lessons & PDFs',
        pl: 'Relacje & Rolki na Instagramie',
    },
    'stories.desc': {
        en: 'Tap any bubble to watch real-life British tips or download cheat sheet PDFs!',
        pl: 'Kliknij kółko, aby obejrzeć filmik lub pobrać darmowy poradnik PDF!',
    },
    'stories.trending': { en: 'TRENDING', pl: 'NA CZASIE' },
    'stories.video': { en: 'Video', pl: 'Wideo' },
    'stories.pdf': { en: 'PDF Guide', pl: 'Poradnik PDF' },
    'stories.have_request': {
        en: 'Have a topic request?',
        pl: 'Masz pomysł na temat?',
    },
    'stories.suggest_topic': {
        en: 'Tell English Mama what to explain next',
        pl: 'Napisz, co English Mama ma wyjaśnić',
    },

    // Benefits
    'benefit.confidence_title': {
        en: 'Break Speech Anxiety',
        pl: 'Przełam strach przed mówieniem',
    },
    'benefit.confidence_desc': {
        en: 'Stop translating word-for-word from Polish in your head.',
        pl: 'Przestań tłumaczyć słowo w słowo w głowie.',
    },
    'benefit.conversations_title': {
        en: 'Authentic British Slang',
        pl: 'Prawdziwy brytyjski slang',
    },
    'benefit.conversations_desc': {
        en: 'Learn what Brits really say, not textbook clichés.',
        pl: 'Poznaj zwroty, którymi Anglicy mówią na co dzień.',
    },
    'benefit.false_friends_title': {
        en: 'Polish False Friends',
        pl: 'Fałszywi Przyjaciele',
    },
    'benefit.false_friends_desc': {
        en: 'Master tricky words like actually, eventually, sympathetic.',
        pl: 'Opanuj pułapki językowe typowe dla Polaków.',
    },
    'benefit.flexible_title': {
        en: 'Flexible UK/PL Hours',
        pl: 'Elastyczne godziny UK/PL',
    },
    'benefit.flexible_desc': {
        en: 'Morning, evening & weekend slots adapted to busy schedules.',
        pl: 'Ranne i wieczorne terminy dopasowane do Ciebie.',
    },
    'benefit.warm_title': {
        en: 'Warm & High-Energy',
        pl: 'Wspierająca atmosfera',
    },
    'benefit.warm_desc': {
        en: 'Feel cheered on every single lesson. You can do this!',
        pl: 'Zero presji, mnóstwo uśmiechu i motywacji.',
    },

    // Learning Hub
    'hub.eyebrow': {
        en: 'Learn A Little Every Day',
        pl: 'Ucz się po trochu każdego dnia',
    },
    'hub.title': {
        en: 'English Learning Hub & Freebies',
        pl: 'Centrum Nauki & Darmowe Materiały',
    },
    'hub.desc': {
        en: 'Explore bite-sized worksheets, listening practice and role-plays designed for Polish learners.',
        pl: 'Sprawdź praktyczne karty pracy, treningi słuchu i scenki stworzone dla Polaków.',
    },
    'hub.all_tab': { en: 'All Materials', pl: 'Wszystkie materiały' },
    'hub.free_btn': { en: 'Download Free PDF', pl: 'Pobierz Darmowy PDF' },
    'hub.buy_btn': { en: 'Add to Cart', pl: 'Dodaj do koszyka' },

    // Services / Packages
    'services.eyebrow': {
        en: 'Find Your Perfect Fit',
        pl: 'Wybierz Swój Pakiet',
    },
    'services.title': {
        en: 'Lessons & Packages',
        pl: 'Pakiety Lekcji & Cennik',
    },
    'services.desc': {
        en: 'Choose the learning style that matches your goals, whether 1-to-1 coaching or lively group clubs.',
        pl: 'Wybierz formę nauki, która najbardziej Ci odpowiada – indywidualnie lub w kameralnej grupie.',
    },
    'services.filter_all': { en: 'All Offerings', pl: 'Wszystkie opcje' },
    'services.filter_1to1': { en: '1-to-1 Coaching', pl: 'Lekcje 1-na-1' },
    'services.filter_group': {
        en: 'Group Speaking Club',
        pl: 'Klub Konwersacyjny',
    },
    'services.filter_conversational': {
        en: 'Conversational',
        pl: 'Konwersacje',
    },
    'services.filter_business': {
        en: 'Business English',
        pl: 'Angielski Biznesowy',
    },
    'services.filter_level': {
        en: 'Filter by Level:',
        pl: 'Filtruj wg Poziomu:',
    },
    'services.add_to_cart': { en: 'Add to Cart', pl: 'Dodaj do koszyka' },
    'services.instant_buy': { en: 'Instant Checkout', pl: 'Kup Teraz' },
    'services.view_details': {
        en: 'View Details & Stories →',
        pl: 'Szczegóły & Relacje →',
    },

    // Booking Banner
    'booking.eyebrow': {
        en: 'No Pressure. Just A Friendly Chat.',
        pl: 'Zero presji. Przyjacielska rozmowa.',
    },
    'booking.title': {
        en: 'Ready to speak fearless English?',
        pl: 'Gotowy/a na swobodne mówienie?',
    },
    'booking.desc': {
        en: 'Reserve a 20-minute free trial session to test your level, discuss your goals, and meet Mama Asia.',
        pl: 'Zarezerwuj darmową 20-minutową konsultację: sprawdzimy Twój poziom i zaplanujemy naukę.',
    },
    'booking.btn': {
        en: 'Open Booking Calendar',
        pl: 'Otwórz Kalendarz Rezerwacji',
    },

    // Cart
    'cart.title': { en: 'Your Shopping Cart', pl: 'Twój Koszyk' },
    'cart.empty': {
        en: 'Your cart is currently empty.',
        pl: 'Twój koszyk jest pusty.',
    },
    'cart.total': { en: 'Total:', pl: 'Suma:' },
    'cart.checkout_paypal': {
        en: 'Pay with PayPal',
        pl: 'Zapłać przez PayPal',
    },
    'cart.checkout_stripe': {
        en: 'Pay with Card (Stripe)',
        pl: 'Zapłać Kartą (Stripe)',
    },
    'cart.continue': { en: 'Continue Browsing', pl: 'Kontynuuj Przeglądanie' },

    // Footer & General
    'footer.rights': {
        en: 'All rights reserved.',
        pl: 'Wszelkie prawa zastrzeżone.',
    },
    'footer.credit': {
        en: 'Made with love by',
        pl: 'Stworzone z miłością przez',
    },
    'footer.whatsapp_cta': { en: 'Chat on WhatsApp', pl: 'Napisz na WhatsApp' },
    'footer.tagline': {
        en: 'Learn • Speak • Achieve with Joy',
        pl: 'Ucz się • Mów • Zdobywaj cele z uśmiechem',
    },
};

export function useTranslations() {
    const locale = computed(() => currentLocale.value);

    const t = (key: string): string => {
        if (dictionary[key] && dictionary[key][currentLocale.value]) {
            return dictionary[key][currentLocale.value];
        }
        return key;
    };

    const toggleLocale = () => {
        currentLocale.value = currentLocale.value === 'en' ? 'pl' : 'en';
        if (
            typeof window !== 'undefined' &&
            typeof window.localStorage !== 'undefined'
        ) {
            window.localStorage.setItem(
                'englishmama_locale',
                currentLocale.value,
            );
        }
    };

    const setLocale = (lang: Locale) => {
        currentLocale.value = lang;
        if (
            typeof window !== 'undefined' &&
            typeof window.localStorage !== 'undefined'
        ) {
            window.localStorage.setItem('englishmama_locale', lang);
        }
    };

    return {
        locale,
        t,
        toggleLocale,
        setLocale,
    };
}
