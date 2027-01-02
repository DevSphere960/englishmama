/**
 * Passes a finished cover picture from the Cover Maker page to the form that
 * will use it. It lives in this browser tab only and is removed once taken.
 */
const KEY = 'em-cover-handoff';

export const stashCover = (file: File): Promise<void> =>
    new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
            try {
                sessionStorage.setItem(
                    KEY,
                    JSON.stringify({ name: file.name, data: reader.result }),
                );
            } catch {
                // Storage full or blocked: the form simply opens without the cover
            }
            resolve();
        };
        reader.readAsDataURL(file);
    });

export const takeCover = async (): Promise<File | null> => {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    sessionStorage.removeItem(KEY);
    try {
        const { name, data } = JSON.parse(raw);
        const blob = await (await fetch(data)).blob();

        return new File([blob], name || 'cover.png', { type: 'image/png' });
    } catch {
        return null;
    }
};
