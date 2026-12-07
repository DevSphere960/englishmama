// All content below is demo data. Replace it with API responses when the backend is ready.
const demoVideo = '/videos/demo-story.mp4';

export const siteContent = {
    brand: 'English Coach',
    tagline: 'Learn • Speak • Achieve',
    email: 'hello@example.com',
    whatsapp: 'https://wa.me/440000000000',
    location: 'UK-based English coach',
    phone: '+44 0000 000 000',
};

export const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'About Me', href: '#about' },
    { label: 'Services', href: '#services' },
    { label: 'Learning Hub', href: '#learning' },
    { label: 'Shop', href: '#shop' },
    { label: 'Contact', href: '#contact' },
];

export const shorts = [
    {
        id: 1,
        title: 'Speak with confidence',
        category: 'Speaking tip',
        image: 'https://images.unsplash.com/photo-1543269865-cbf427eff1d?auto=format&fit=crop&w=600&q=85',
        videoUrl: demoVideo,
        duration: '0:24',
    },
    {
        id: 2,
        title: '5 phrases Brits really use',
        category: 'Real-life English',
        image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=600&q=85',
        videoUrl: demoVideo,
        duration: '0:31',
    },
    {
        id: 3,
        title: 'A tiny grammar upgrade',
        category: 'Grammar',
        image: 'https://images.unsplash.com/photo-1455390582262-044c1242d4b6?auto=format&fit=crop&w=600&q=85',
        videoUrl: demoVideo,
        duration: '0:19',
    },
    {
        id: 4,
        title: 'Order coffee like a local',
        category: 'Role-play',
        image: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=600&q=85',
        videoUrl: demoVideo,
        duration: '0:42',
    },
    {
        id: 5,
        title: 'Pronunciation mini lesson',
        category: 'Pronunciation',
        image: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=600&q=85',
        videoUrl: demoVideo,
        duration: '0:28',
    },
];

export const benefits = [
    {
        icon: '🚀',
        title: 'Build confidence',
        text: 'Speak more naturally in everyday situations.',
    },
    {
        icon: '💬',
        title: 'Real conversations',
        text: 'Practise useful English, not just textbook rules.',
    },
    {
        icon: '🎓',
        title: 'Expert guidance',
        text: 'Get supportive feedback and a clear learning plan.',
    },
    {
        icon: '🗓️',
        title: 'Flexible learning',
        text: 'Choose lesson times that fit your routine.',
    },
    {
        icon: '💗',
        title: 'Your own pace',
        text: 'Learn in a friendly, encouraging environment.',
    },
];

export const learningTabs = [
    {
        id: 'listening',
        label: 'Listening',
        icon: '🎧',
        materials: [
            {
                id: 1,
                title: 'Everyday Listening Practice',
                level: 'A2–B1',
                type: 'PDF',
                price: 'Free',
                href: '#download-demo',
            },
            {
                id: 2,
                title: 'Real Conversation Worksheet',
                level: 'B1–B2',
                type: 'PDF',
                price: '£3.00',
                href: '#shop',
            },
            {
                id: 3,
                title: 'Listening Challenge Pack',
                level: 'All levels',
                type: 'PDF',
                price: '£5.00',
                href: '#shop',
            },
        ],
    },
    {
        id: 'vocabulary',
        label: 'Vocabulary',
        icon: '📚',
        materials: [
            {
                id: 4,
                title: 'Useful Everyday Vocabulary',
                level: 'A2–B1',
                type: 'PDF',
                price: 'Free',
                href: '#download-demo',
            },
            {
                id: 5,
                title: 'English Phrasal Verbs',
                level: 'B1–B2',
                type: 'PDF',
                price: '£4.00',
                href: '#shop',
            },
            {
                id: 6,
                title: 'Business Vocabulary Builder',
                level: 'B2–C1',
                type: 'PDF',
                price: '£5.00',
                href: '#shop',
            },
        ],
    },
    {
        id: 'roleplays',
        label: 'Role-plays',
        icon: '🎭',
        materials: [
            {
                id: 7,
                title: 'At the Restaurant',
                level: 'A2–B1',
                type: 'PDF',
                price: 'Free',
                href: '#download-demo',
            },
            {
                id: 8,
                title: 'Travel Situations Pack',
                level: 'B1–B2',
                type: 'PDF',
                price: '£3.00',
                href: '#shop',
            },
            {
                id: 9,
                title: 'Job Interview Practice',
                level: 'B2–C1',
                type: 'PDF',
                price: '£5.00',
                href: '#shop',
            },
        ],
    },
    {
        id: 'grammar',
        label: 'Grammar',
        icon: '✍️',
        materials: [
            {
                id: 10,
                title: 'Grammar Essentials',
                level: 'A1–A2',
                type: 'PDF',
                price: 'Free',
                href: '#download-demo',
            },
            {
                id: 11,
                title: 'Tenses Made Simple',
                level: 'B1–B2',
                type: 'PDF',
                price: '£4.00',
                href: '#shop',
            },
            {
                id: 12,
                title: 'Grammar Confidence Pack',
                level: 'B2–C1',
                type: 'PDF',
                price: '£6.00',
                href: '#shop',
            },
        ],
    },
];

export const packages = [
    {
        id: 1,
        icon: '👩‍🏫',
        name: '1-to-1 Lessons',
        description: 'Personal lessons shaped around your goals.',
        price: '£25',
        unit: 'per hour',
        featured: true,
        features: [
            'Personal learning plan',
            'One-to-one feedback',
            'Flexible scheduling',
        ],
    },
    {
        id: 2,
        icon: '👥',
        name: 'Group Lessons',
        description: 'Learn together and practise with others.',
        price: '£15',
        unit: 'per person / hour',
        features: [
            'Small friendly groups',
            'Conversation activities',
            'Shared resources',
        ],
    },
    {
        id: 3,
        icon: '💬',
        name: 'Conversational English',
        description: 'Feel comfortable speaking in real situations.',
        price: '£20',
        unit: 'per hour',
        features: [
            'Speaking practice',
            'Useful expressions',
            'Pronunciation feedback',
        ],
    },
    {
        id: 4,
        icon: '💼',
        name: 'Business English',
        description: 'Communicate clearly and confidently at work.',
        price: '£30',
        unit: 'per hour',
        features: [
            'Workplace vocabulary',
            'Meeting role-plays',
            'Professional communication',
        ],
    },
];

export const testimonials = [
    {
        id: 1,
        name: 'Anna K.',
        location: 'Warsaw, Poland',
        quote: 'The lessons helped me feel much more confident speaking English.',
        rating: 5,
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&q=80',
    },
    {
        id: 2,
        name: 'Mateusz P.',
        location: 'Kraków, Poland',
        quote: 'Friendly, practical lessons. I finally understand how to use phrases in real life.',
        rating: 5,
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80',
    },
    {
        id: 3,
        name: 'Kasia W.',
        location: 'Gdańsk, Poland',
        quote: 'I enjoy every class. The materials are useful and easy to follow.',
        rating: 5,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80',
    },
];

export const initialComments = [
    {
        id: 1,
        name: 'Marta',
        message: 'The short pronunciation videos are so helpful!',
        time: '2 days ago',
        likes: 12,
    },
    {
        id: 2,
        name: 'Tomasz',
        message: 'Would love to see more business English role-plays.',
        time: '4 days ago',
        likes: 8,
    },
];
