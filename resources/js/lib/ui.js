import {
    PhBriefcase as Briefcase,
    PhHeadphones as Headphones,
    PhChatsCircle as MessageCircle,
    PhPencilLine as PenLine,
    PhAirplaneTilt as Plane,
    PhBooks as BookOpen,
    PhGraduationCap as GraduationCap,
    PhUsersThree as Users,
    PhMicrophoneStage as Mic,
} from '@phosphor-icons/vue';

/** One consistent line icon per lesson category (replaces emoji icons). */
export const categoryIcons = {
    conversational: MessageCircle,
    business: Briefcase,
    grammar: PenLine,
    listening: Headphones,
    roleplays: Plane,
    vocabulary: BookOpen,
    '1-to-1': GraduationCap,
    group: Users,
    pronunciation: Mic,
};

export const categoryIcon = (slug) => categoryIcons[slug] || BookOpen;

export const categoryLinks = [
    {
        name: 'Conversational English',
        name_pl: 'Konwersacje',
        slug: 'conversational',
        desc: 'Speak naturally, without awkward pauses',
        desc_pl: 'Mów swobodnie, bez niezręcznych pauz',
    },
    {
        name: 'Business English',
        name_pl: 'Angielski Biznesowy',
        slug: 'business',
        desc: 'Meetings, interviews & emails',
        desc_pl: 'Spotkania, rekrutacje i maile',
    },
    {
        name: 'Grammar & False Friends',
        name_pl: 'Gramatyka & Fałszywi Przyjaciele',
        slug: 'grammar',
        desc: 'Tenses and traps for Polish speakers',
        desc_pl: 'Czasy i pułapki dla Polaków',
    },
    {
        name: 'British Listening Hub',
        name_pl: 'Rozumienie ze Słuchu',
        slug: 'listening',
        desc: 'Understand fast, real British speech',
        desc_pl: 'Zrozum szybką, brytyjską mowę',
    },
    {
        name: 'Travel & Role-plays',
        name_pl: 'Podróże & Scenki',
        slug: 'roleplays',
        desc: 'Airports, cafés, doctors & more',
        desc_pl: 'Lotnisko, kawiarnia, lekarz i więcej',
    },
];

/**
 * Ask Unsplash for an image at the size it is actually displayed
 * (stories were downloading 600px images for 70px circles).
 * Non-Unsplash URLs are returned unchanged.
 */
export const sizedImage = (url, width, fallback = '') => {
    const src = url || fallback;
    if (!src || !src.includes('images.unsplash.com')) {
        return src;
    }
    try {
        const u = new URL(src);
        u.searchParams.set('w', String(width));
        u.searchParams.set('auto', 'format');
        u.searchParams.set('fit', 'crop');
        u.searchParams.set('q', '70');
        return u.toString();
    } catch {
        return src;
    }
};

export const PLACEHOLDER_IMAGE =
    'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=70';

/**
 * Strip decorative emoji from CMS text (titles like "Small Talk in the UK Pub 🍺")
 * so the UI stays clean and renders the same on every OS.
 */
const EMOJI_RE =
    /(?:[\u{1F1E6}-\u{1F1FF}]{2}|[\u{1F000}-\u{1FAFF}\u{2300}-\u{23FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}])\u{FE0F}?(?:\u{200D}[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]\u{FE0F}?)*/gu;
export const plain = (text) =>
    typeof text === 'string'
        ? text
              .replace(EMOJI_RE, '')
              .replace(/\s{2,}/g, ' ')
              .replace(/\s+([),.!?:])/g, '$1')
              .trim()
        : text;

/** <img @error="imgFallback"> — swap a broken remote image for the placeholder (once). */
export const imgFallback = (event) => {
    const img = event.target;
    if (img && !img.dataset.fallback) {
        img.dataset.fallback = '1';
        img.src = PLACEHOLDER_IMAGE;
    }
};
