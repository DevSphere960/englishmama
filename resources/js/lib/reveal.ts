import type { Directive } from 'vue';

/**
 * v-reveal — fades/slides an element in when it scrolls into view.
 *
 * Usage:  <div v-reveal>…</div>   or   <div v-reveal="120">…</div>  (delay in ms)
 *
 * One shared IntersectionObserver is used for the whole page, and each element is
 * unobserved after it has been revealed, so the cost stays close to zero.
 * Content is never hidden when JS/IntersectionObserver is unavailable or when the
 * user prefers reduced motion.
 */
let observer: IntersectionObserver | null = null;

const getObserver = (): IntersectionObserver | null => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
        return null;
    }

    if (!observer) {
        observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        const el = entry.target as HTMLElement;
                        el.classList.add('is-visible');
                        observer?.unobserve(el);

                        // Hand control back to the element's own transitions/hover
                        // effects once the entrance animation has finished.
                        const delay = parseInt(
                            el.style.getPropertyValue('--reveal-delay') || '0',
                            10,
                        );
                        window.setTimeout(() => {
                            el.classList.remove('reveal', 'is-visible');
                            el.style.removeProperty('--reveal-delay');
                        }, 750 + delay);
                    }
                }
            },
            { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
        );
    }

    return observer;
};

const prefersReducedMotion = (): boolean =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const reveal: Directive<HTMLElement, number | undefined> = {
    mounted(el, binding) {
        const io = getObserver();

        if (!io || prefersReducedMotion()) {
            return;
        }

        if (binding.value) {
            el.style.setProperty('--reveal-delay', `${binding.value}ms`);
        }

        el.classList.add('reveal');
        io.observe(el);
    },
    beforeUnmount(el) {
        observer?.unobserve(el);
    },
    getSSRProps() {
        return {};
    },
};
