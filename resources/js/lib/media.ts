export interface ParsedMedia {
    kind: 'iframe' | 'video';
    provider:
        | 'youtube'
        | 'vimeo'
        | 'instagram'
        | 'tiktok'
        | 'snapchat'
        | 'cloudflare'
        | 'direct';
    src: string;
    originalUrl: string;
}

/**
 * Detect whether a video URL is an online social/streaming link (YouTube, Shorts,
 * Instagram Reels, TikTok, Snapchat, Vimeo, Cloudflare Stream) or a direct
 * video file (.mp4, .webm, .mov, /storage/..., R2 bucket).
 */
export function parseMediaUrl(rawUrl?: string | null): ParsedMedia {
    const url = (rawUrl || '').trim();
    if (!url) {
        return { kind: 'video', provider: 'direct', src: '', originalUrl: '' };
    }

    // 1. YouTube & YouTube Shorts
    const ytMatch = url.match(
        /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i,
    );
    if (ytMatch?.[1]) {
        return {
            kind: 'iframe',
            provider: 'youtube',
            src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?autoplay=1&rel=0&playsinline=1`,
            originalUrl: url,
        };
    }

    // 2. Vimeo
    const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
    if (vimeoMatch?.[1]) {
        return {
            kind: 'iframe',
            provider: 'vimeo',
            src: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
            originalUrl: url,
        };
    }

    // 3. Instagram Reels / Posts / TV
    const igMatch = url.match(/instagram\.com\/(reel|p|tv)\/([A-Za-z0-9_-]+)/i);
    if (igMatch?.[1] && igMatch?.[2]) {
        return {
            kind: 'iframe',
            provider: 'instagram',
            src: `https://www.instagram.com/${igMatch[1]}/${igMatch[2]}/embed/`,
            originalUrl: url,
        };
    }

    // 4. TikTok
    const ttMatch = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/i);
    if (ttMatch?.[1]) {
        return {
            kind: 'iframe',
            provider: 'tiktok',
            src: `https://www.tiktok.com/embed/v2/${ttMatch[1]}`,
            originalUrl: url,
        };
    }

    // 5. Snapchat Spotlight / Story
    if (/snapchat\.com/i.test(url)) {
        const clean = url.split('?')[0].replace(/\/$/, '');
        return {
            kind: 'iframe',
            provider: 'snapchat',
            src: clean.endsWith('/embed') ? clean : `${clean}/embed`,
            originalUrl: url,
        };
    }

    // 6. Cloudflare Stream iframe
    if (
        /videodelivery\.net|cloudflarestream\.com/i.test(url) &&
        !/\.(mp4|m3u8|webm)(\?|$)/i.test(url)
    ) {
        return {
            kind: 'iframe',
            provider: 'cloudflare',
            src: url,
            originalUrl: url,
        };
    }

    // 7. Direct MP4/WebM/MOV (Laravel /storage/... or Cloudflare R2 bucket)
    return {
        kind: 'video',
        provider: 'direct',
        src: url,
        originalUrl: url,
    };
}
