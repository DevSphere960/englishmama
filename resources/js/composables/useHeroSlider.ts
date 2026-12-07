import { onBeforeUnmount, onMounted, ref } from 'vue';

/** Auto-playing slider state shared by the home hero variants. */
export function useHeroSlider(count: number, interval = 5000) {
    const current = ref(0);
    const paused = ref(false);
    const autoplay = ref(false);
    let timer: ReturnType<typeof setInterval> | null = null;

    const go = (i: number) => {
        current.value = (i + count) % count;
        restart();
    };
    const next = () => go(current.value + 1);
    const prev = () => go(current.value - 1);

    const stop = () => {
        if (timer) clearInterval(timer);
        timer = null;
    };
    const restart = () => {
        if (!autoplay.value) return;
        stop();
        timer = setInterval(() => {
            if (!paused.value && !document.hidden)
                current.value = (current.value + 1) % count;
        }, interval);
    };

    onMounted(() => {
        autoplay.value = !window.matchMedia?.(
            '(prefers-reduced-motion: reduce)',
        ).matches;
        restart();
    });
    onBeforeUnmount(stop);

    return { current, paused, autoplay, go, next, prev, interval };
}

export const COACH_SLIDES = [
    {
        webp: '/images/banner-coach-1.webp',
        png: '/images/banner-coach-1.png',
        alt: 'Mama Asia - Coach English Mama',
        tag: 'Ja Cię nauczę!',
    },
    {
        webp: '/images/banner-coach-2.webp',
        png: '/images/banner-coach-2.png',
        alt: 'Mama Asia - Speaking Confidence',
        tag: 'Bez stresu i lęku!',
    },
    {
        webp: '/images/banner-coach-3.webp',
        png: '/images/banner-coach-3.png',
        alt: 'Mama Asia - London Slang & Work Meetings',
        tag: 'Prawdziwy Angielski!',
    },
];
