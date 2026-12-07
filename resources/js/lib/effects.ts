import type { Directive } from 'vue';

const reducedMotion = (): boolean =>
    typeof window !== 'undefined' &&
    !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const finePointer = (): boolean =>
    typeof window !== 'undefined' &&
    !!window.matchMedia?.('(pointer: fine)').matches;

/**
 * v-spotlight — exposes the cursor position as --mx / --my on the element so CSS can
 * paint a soft radial highlight that follows the mouse (see `.spotlight::after`).
 * Desktop pointers only; one rAF-throttled listener per element.
 */
type SpotlightEl = HTMLElement & { __spot?: (e: PointerEvent) => void };

export const spotlight: Directive<SpotlightEl> = {
    mounted(el) {
        if (!finePointer() || reducedMotion()) {
            return;
        }

        let frame = 0;
        el.__spot = (e: PointerEvent) => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const r = el.getBoundingClientRect();
                el.style.setProperty('--mx', `${e.clientX - r.left}px`);
                el.style.setProperty('--my', `${e.clientY - r.top}px`);
            });
        };
        el.addEventListener('pointermove', el.__spot, { passive: true });
    },
    beforeUnmount(el) {
        if (el.__spot) {
            el.removeEventListener('pointermove', el.__spot);
        }
    },
    getSSRProps() {
        return {};
    },
};

/**
 * v-count-up — animates the number inside an element from 0 to its value when it
 * scrolls into view. Keeps any prefix/suffix text, e.g. "500+" or "100%".
 */
export const countUp: Directive<HTMLElement> = {
    mounted(el) {
        const original = el.textContent?.trim() ?? '';
        const match = original.match(/^(\D*)(\d+(?:[.,]\d+)?)(.*)$/);

        if (!match || reducedMotion() || !('IntersectionObserver' in window)) {
            return;
        }

        const [, prefix, num, suffix] = match;
        const target = parseFloat(num.replace(',', '.'));
        const decimals = (num.split(/[.,]/)[1] || '').length;
        el.textContent = `${prefix}${(0).toFixed(decimals)}${suffix}`;

        const io = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) {
                    return;
                }

                io.disconnect();
                const start = performance.now();
                const duration = 1400;
                const tick = (now: number) => {
                    const p = Math.min(1, (now - start) / duration);
                    const eased = 1 - Math.pow(1 - p, 4);
                    el.textContent = `${prefix}${(target * eased).toFixed(decimals)}${suffix}`;

                    if (p < 1) {
                        requestAnimationFrame(tick);
                    }
                };
                requestAnimationFrame(tick);
            },
            { threshold: 0.4 },
        );
        io.observe(el);
    },
    getSSRProps() {
        return {};
    },
};

/**
 * v-magnetic — the element leans slightly towards the cursor (desktop only).
 * Value = strength in px (default 8).
 */
type MagneticEl = HTMLElement & {
    __magMove?: (e: PointerEvent) => void;
    __magLeave?: () => void;
};

export const magnetic: Directive<MagneticEl, number | undefined> = {
    mounted(el, binding) {
        if (!finePointer() || reducedMotion()) {
            return;
        }

        const strength = binding.value ?? 8;
        let frame = 0;
        el.style.transition = 'transform .35s cubic-bezier(.22,1,.36,1)';

        el.__magMove = (e: PointerEvent) => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const r = el.getBoundingClientRect();
                const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
                const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
                el.style.transform = `translate(${x * strength}px, ${y * strength * 0.6}px)`;
            });
        };
        el.__magLeave = () => {
            cancelAnimationFrame(frame);
            el.style.transform = '';
        };
        el.addEventListener('pointermove', el.__magMove, { passive: true });
        el.addEventListener('pointerleave', el.__magLeave);
    },
    beforeUnmount(el) {
        if (el.__magMove) el.removeEventListener('pointermove', el.__magMove);
        if (el.__magLeave)
            el.removeEventListener('pointerleave', el.__magLeave);
    },
    getSSRProps() {
        return {};
    },
};

/**
 * Fade lazy images in once they have decoded instead of popping in.
 * One capturing listener for the whole document.
 */
export const initImageFadeIn = (): void => {
    if (typeof document === 'undefined') {
        return;
    }

    const done = (e: Event) => {
        const t = e.target as HTMLElement;

        if (t && t.tagName === 'IMG') {
            t.classList.add('is-loaded');
        }
    };
    document.addEventListener('load', done, true);
    document.addEventListener('error', done, true);
};
