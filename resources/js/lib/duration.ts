/** "2:05" or "1:02:05" from a number of seconds. */
export const formatDuration = (total: number): string => {
    const s = Math.max(0, Math.round(total));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = String(s % 60).padStart(2, '0');

    return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
};

/**
 * Reads the length of a video from the file itself, in the browser.
 * Works for a chosen File or a direct video address. Returns null when the
 * length cannot be read (for example a YouTube link), so the caller can leave
 * the field for the coach to fill in.
 */
export const readVideoDuration = (source: File | string): Promise<string | null> =>
    new Promise((resolve) => {
        const video = document.createElement('video');
        const objectUrl = typeof source === 'string' ? '' : URL.createObjectURL(source);
        const finish = (value: string | null) => {
            if (objectUrl) URL.revokeObjectURL(objectUrl);
            video.removeAttribute('src');
            video.load();
            resolve(value);
        };
        const timer = window.setTimeout(() => finish(null), 8000);

        video.preload = 'metadata';
        video.muted = true;
        video.onloadedmetadata = () => {
            window.clearTimeout(timer);
            finish(Number.isFinite(video.duration) && video.duration > 0 ? formatDuration(video.duration) : null);
        };
        video.onerror = () => {
            window.clearTimeout(timer);
            finish(null);
        };
        video.src = objectUrl || (source as string);
    });

/** Direct video files can be measured; YouTube, Vimeo and friends cannot. */
export const isDirectVideo = (url: string): boolean =>
    /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url) || url.startsWith('/storage/');
