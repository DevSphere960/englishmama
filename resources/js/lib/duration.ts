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
export const readVideoDuration = (
    source: File | string,
): Promise<string | null> =>
    new Promise((resolve) => {
        const video = document.createElement('video');
        const objectUrl =
            typeof source === 'string' ? '' : URL.createObjectURL(source);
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
            finish(
                Number.isFinite(video.duration) && video.duration > 0
                    ? formatDuration(video.duration)
                    : null,
            );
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

/**
 * Takes a still picture from a video, to use as its cover.
 * Works for a chosen File or a direct video address on this website.
 * Returns null when the browser cannot read the video (e.g. a YouTube link).
 */
export const captureVideoFrame = (
    source: File | string,
    at = 1,
): Promise<File | null> =>
    new Promise((resolve) => {
        const video = document.createElement('video');
        const objectUrl =
            typeof source === 'string' ? '' : URL.createObjectURL(source);
        let done = false;
        const finish = (file: File | null) => {
            if (done) return;
            done = true;
            window.clearTimeout(timer);
            if (objectUrl) URL.revokeObjectURL(objectUrl);
            video.removeAttribute('src');
            video.load();
            resolve(file);
        };
        const timer = window.setTimeout(() => finish(null), 12000);

        video.preload = 'auto';
        video.muted = true;
        video.playsInline = true;
        video.onerror = () => finish(null);
        video.onloadedmetadata = () => {
            const length = Number.isFinite(video.duration) ? video.duration : 0;
            // A moment in, so the picture is not a black first frame.
            video.currentTime = Math.min(at, Math.max(0, length * 0.2));
        };
        video.onseeked = () => {
            if (!video.videoWidth) return finish(null);
            const width = Math.min(960, video.videoWidth);
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = Math.round(
                (width * video.videoHeight) / video.videoWidth,
            );
            canvas
                .getContext('2d')
                ?.drawImage(video, 0, 0, canvas.width, canvas.height);
            canvas.toBlob(
                (blob) =>
                    finish(
                        blob
                            ? new File([blob], 'cover.jpg', {
                                  type: 'image/jpeg',
                              })
                            : null,
                    ),
                'image/jpeg',
                0.85,
            );
        };
        video.src = objectUrl || (source as string);
    });
