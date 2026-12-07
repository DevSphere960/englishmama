/** Formatting helpers shared by the coach dashboard pages. */

/** A date as it arrives from Laravel (ISO string) or a Date already parsed. */
export type DateInput = string | Date | null | undefined;
/** A short code from the database (status, lesson type, …). */
type Code = string | null | undefined;

export const money = (v: unknown, digits = 2) =>
    `£${Number(v || 0).toLocaleString('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;

export const moneyShort = (v: unknown) => {
    const n = Number(v || 0);
    if (Math.abs(n) >= 10000) return `£${(n / 1000).toFixed(0)}k`;
    if (Math.abs(n) >= 1000) return `£${(n / 1000).toFixed(1)}k`;
    return `£${n.toFixed(0)}`;
};

/** Parse "2026-12-01" or "2026-12-01T00:00:00.000000Z" as a local calendar date. */
export const toDate = (d: DateInput): Date | null => {
    if (!d) return null;
    if (d instanceof Date) return Number.isNaN(d.getTime()) ? null : d;
    const m = d.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    const parsed = new Date(d);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
};

export const ymd = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const fmtDate = (
    d: DateInput,
    opts: Intl.DateTimeFormatOptions = {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    },
) => {
    const date = toDate(d);
    return date ? date.toLocaleDateString('en-GB', opts) : '—';
};

export const fmtDateTime = (d: DateInput) => {
    if (!d) return '—';
    const date = new Date(d);
    return Number.isNaN(date.getTime())
        ? '—'
        : date.toLocaleString('en-GB', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
          });
};

export const relativeDay = (d: DateInput) => {
    const date = toDate(d);
    if (!date) return '';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = Math.round((date.getTime() - today.getTime()) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Tomorrow';
    if (diff === -1) return 'Yesterday';
    if (diff > 1 && diff < 7) return `In ${diff} days`;
    if (diff < -1 && diff > -31) return `${-diff} days ago`;
    return fmtDate(date);
};

export const LESSON_TYPES: Record<string, string> = {
    free_consultation: 'Free consultation',
    trial_lesson: 'Trial lesson',
    '1to1': '1-to-1 coaching',
    group: 'Group class',
    conversational: 'Conversational club',
    business: 'Business English',
};

export const lessonLabel = (t: Code) => LESSON_TYPES[t ?? ''] ?? t ?? '';

export const PLATFORMS: Record<string, string> = {
    zoom: 'Zoom',
    google_meet: 'Google Meet',
    whatsapp: 'WhatsApp',
};
export const platformLabel = (p: Code) => PLATFORMS[p ?? ''] ?? p ?? '';

/** Booking / order status → pill tone + readable label (always shown as text, not colour alone). */
export const STATUS: Record<string, { label: string; tone: string }> = {
    pending: { label: 'Pending', tone: 'warn' },
    confirmed: { label: 'Confirmed', tone: 'info' },
    completed: { label: 'Completed', tone: 'good' },
    cancelled: { label: 'Cancelled', tone: 'bad' },
    failed: { label: 'Failed', tone: 'bad' },
    refunded: { label: 'Refunded', tone: '' },
};

export const statusOf = (s: Code) =>
    STATUS[s ?? ''] ?? { label: s ?? '', tone: '' };

export const STAGES: Record<string, { label: string; tone: string }> = {
    lead: { label: 'Lead', tone: 'yellow' },
    active: { label: 'Active', tone: 'pink' },
    paused: { label: 'Paused', tone: '' },
    alumni: { label: 'Alumni', tone: 'good' },
};

export const stageOf = (s: Code) =>
    STAGES[s ?? ''] ?? { label: s ?? '', tone: '' };

export const initials = (name: Code) =>
    (name || '?')
        .split(/[\s@.]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]!.toUpperCase())
        .join('');

export const studentUrl = (email: string) =>
    `/coach/students/${encodeURIComponent(email)}`;

/** Percentage change vs. a previous value, for KPI deltas. */
export const delta = (now: number, prev: number) => {
    if (!prev)
        return now ? { dir: 'up', text: 'New' } : { dir: 'flat', text: '—' };
    const pct = ((now - prev) / prev) * 100;
    if (Math.abs(pct) < 0.5) return { dir: 'flat', text: '0%' };
    return {
        dir: pct > 0 ? 'up' : 'down',
        text: `${Math.abs(pct).toFixed(0)}%`,
    };
};

export const itemsOf = (order: { items?: unknown }) =>
    Array.isArray(order?.items)
        ? (order.items as Array<Record<string, unknown>>)
        : [];
