/**
 * Puts the coach's signature (name, website, optional logo) diagonally across
 * every page of a PDF. Runs entirely in the browser with pdf-lib, so it works
 * on any server and with every kind of PDF (no server software needed).
 */
import type { PDFFont, PDFImage, PDFPage } from 'pdf-lib';

export type SignatureSettings = {
    text: string;
    url: string | null;
    use_logo: boolean;
    logo_url?: string | null;
    color: string;
    opacity: number; // 3 - 60 (percent)
    font_size: number;
    angle: number; // degrees, counter-clockwise
    layout: 'tiled' | 'center';
    spacing: number; // 0 - 100
    footer_enabled: boolean;
    footer_text: string | null;
};

export class PdfSignError extends Error {}

/** Standard PDF fonts only know Western letters, so Polish letters are swapped for plain ones. */
const PLAIN: Record<string, string> = {
    ą: 'a',
    ć: 'c',
    ę: 'e',
    ł: 'l',
    ń: 'n',
    ó: 'o',
    ś: 's',
    ź: 'z',
    ż: 'z',
    Ą: 'A',
    Ć: 'C',
    Ę: 'E',
    Ł: 'L',
    Ń: 'N',
    Ó: 'O',
    Ś: 'S',
    Ź: 'Z',
    Ż: 'Z',
};
const clean = (s: string) =>
    s
        .replace(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/g, (c) => PLAIN[c] ?? c)
        .replace(/[^\x20-\x7E\u00A0-\u00FF]/g, '');

const hexToRgb = (hex: string): [number, number, number] => {
    const h = hex.replace('#', '');
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return [224 / 255, 6 / 255, 122 / 255];
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [
        number,
        number,
        number,
    ];
};

const loadLogo = async (
    doc: import('pdf-lib').PDFDocument,
    s: SignatureSettings,
): Promise<PDFImage | null> => {
    if (!s.use_logo || !s.logo_url) return null;
    try {
        const res = await fetch(s.logo_url, { credentials: 'same-origin' });
        if (!res.ok) return null;
        const bytes = new Uint8Array(await res.arrayBuffer());
        const isPng = bytes[0] === 0x89 && bytes[1] === 0x50;
        return isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
    } catch {
        return null; // a missing logo should never stop the signing
    }
};

type Ctx = {
    lib: typeof import('pdf-lib');
    bold: PDFFont;
    regular: PDFFont;
    logo: PDFImage | null;
    s: SignatureSettings;
};

const stampPage = (page: PDFPage, c: Ctx) => {
    const { lib, bold, regular, logo, s } = c;
    const { width: w, height: h } = page.getSize();
    const text = clean((s.text || 'EnglishMama').trim()) || 'EnglishMama';
    const url = clean((s.url || '').trim());
    const [r, g, b] = hexToRgb(s.color);
    const opacity = Math.max(0.03, Math.min(0.9, s.opacity / 100));
    const theta = (s.angle * Math.PI) / 180;
    const cos = Math.cos(theta);
    const sin = Math.sin(theta);

    let fs = s.font_size * (s.layout === 'center' ? 1.8 : 1);
    const measure = (size: number) => {
        const urlFs = Math.max(7, size * 0.4);
        const tw = bold.widthOfTextAtSize(text, size);
        const uw = url ? regular.widthOfTextAtSize(url, urlFs) : 0;
        const logoH = logo ? size * 1.3 : 0;
        const logoW = logo ? logoH * (logo.width / logo.height) : 0;
        const tileW = Math.max(tw, uw, logoW);
        const tileH =
            (logo ? logoH + 6 : 0) + size * 1.15 + (url ? urlFs * 1.4 : 0);
        return { tw, uw, urlFs, logoH, logoW, tileW, tileH };
    };
    let m = measure(fs);
    if (s.layout === 'center' && m.tileW > w * 0.82) {
        fs *= (w * 0.82) / m.tileW;
        m = measure(fs);
    }

    const cx = w / 2;
    const cy = h / 2;
    // A point (u, v) in the tilted frame -> page coordinates. v grows downwards, like on screen.
    const at = (u: number, v: number) => ({
        x: cx + u * cos + v * sin,
        y: cy + u * sin - v * cos,
    });
    const rot = lib.degrees(s.angle);

    // One stamp: logo, name, website. (u0, v0) is the top-left corner of the tile.
    const tile = (u0: number, v0: number) => {
        let v = v0;
        if (logo) {
            const p = at(u0 + (m.tileW - m.logoW) / 2, v + m.logoH);
            page.drawImage(logo, {
                x: p.x,
                y: p.y,
                width: m.logoW,
                height: m.logoH,
                rotate: rot,
                opacity,
            });
            v += m.logoH + 6;
        }
        v += fs; // baseline of the name
        const n = at(u0 + (m.tileW - m.tw) / 2, v);
        page.drawText(text, {
            x: n.x,
            y: n.y,
            size: fs,
            font: bold,
            color: lib.rgb(r, g, b),
            opacity,
            rotate: rot,
        });
        if (url) {
            v += m.urlFs * 1.4;
            const p = at(u0 + (m.tileW - m.uw) / 2, v);
            page.drawText(url, {
                x: p.x,
                y: p.y,
                size: m.urlFs,
                font: regular,
                color: lib.rgb(r, g, b),
                opacity,
                rotate: rot,
            });
        }
    };

    if (s.layout === 'center') {
        tile(-m.tileW / 2, -m.tileH / 2);
    } else {
        const gap = Math.max(0, Math.min(100, s.spacing)) / 100;
        const stepX = m.tileW * (1 + gap * 1.2) + 28;
        const stepY = m.tileH * (1 + gap * 1.5) + 22;
        const half = Math.hypot(w, h) / 2;
        let row = 0;
        for (let v = -half; v < half; v += stepY, row++) {
            const offset = row % 2 ? stepX / 2 : 0;
            for (let u = -half - offset; u < half; u += stepX) tile(u, v);
        }
    }

    // Small clickable line at the bottom of the page
    if (s.footer_enabled) {
        const line = [clean((s.footer_text || '').trim()), url]
            .filter(Boolean)
            .join('  -  ');
        if (line) {
            const size = 8;
            const lw = regular.widthOfTextAtSize(line, size);
            const x = (w - lw) / 2;
            const y = 14;
            page.drawText(line, {
                x,
                y,
                size,
                font: regular,
                color: lib.rgb(0.43, 0.41, 0.46),
            });
            if (url) {
                const href = /^https?:\/\//i.test(url) ? url : `https://${url}`;
                const ctx = page.doc.context;
                const link = ctx.obj({
                    Type: 'Annot',
                    Subtype: 'Link',
                    Rect: [x, y - 2, x + lw, y + 10],
                    Border: [0, 0, 0],
                    A: {
                        Type: 'Action',
                        S: 'URI',
                        URI: lib.PDFString.of(href),
                    },
                });
                page.node.addAnnot(ctx.register(link));
            }
        }
    }
};

const prepare = async (
    doc: import('pdf-lib').PDFDocument,
    s: SignatureSettings,
): Promise<Ctx> => {
    const lib = await import('pdf-lib');
    return {
        lib,
        bold: await doc.embedFont(lib.StandardFonts.HelveticaBold),
        regular: await doc.embedFont(lib.StandardFonts.Helvetica),
        logo: await loadLogo(doc, s),
        s,
    };
};

/** Signs a PDF and returns the new file with its page count. */
export async function signPdf(
    input: ArrayBuffer,
    settings: SignatureSettings,
): Promise<{ bytes: Uint8Array; pages: number }> {
    const lib = await import('pdf-lib').catch(() => {
        throw new PdfSignError(
            'The signing tool could not load. Please refresh the page and try again.',
        );
    });
    let doc: import('pdf-lib').PDFDocument;
    try {
        doc = await lib.PDFDocument.load(input);
    } catch (e: any) {
        const msg = String(e?.message || e).toLowerCase();
        if (e instanceof lib.EncryptedPDFError || msg.includes('encrypt')) {
            throw new PdfSignError(
                'This PDF is password-protected. Remove the password first, then try again.',
            );
        }
        throw new PdfSignError(
            'We could not read this file. Please check that it is a normal PDF and try again.',
        );
    }
    const ctx = await prepare(doc, settings);
    const pages = doc.getPages();
    pages.forEach((p) => stampPage(p, ctx));
    doc.setCreator('EnglishMama');
    doc.setProducer('EnglishMama');
    return { bytes: await doc.save(), pages: pages.length };
}

/** A one-page sample, so the coach can see the result without choosing a file. */
export async function samplePdf(
    settings: SignatureSettings,
): Promise<Uint8Array> {
    const lib = await import('pdf-lib');
    const doc = await lib.PDFDocument.create();
    const page = doc.addPage([595.28, 841.89]);
    const bold = await doc.embedFont(lib.StandardFonts.HelveticaBold);
    const reg = await doc.embedFont(lib.StandardFonts.Helvetica);
    page.drawText('Sample worksheet', {
        x: 50,
        y: 770,
        size: 22,
        font: bold,
        color: lib.rgb(0.16, 0.14, 0.18),
    });
    page.drawText('This is what your signature looks like on a page.', {
        x: 50,
        y: 745,
        size: 11,
        font: reg,
        color: lib.rgb(0.47, 0.45, 0.5),
    });
    for (let i = 0, y = 700; y > 120; y -= 26, i++) {
        page.drawRectangle({
            x: 50,
            y,
            width: 495 - (i % 3) * 40,
            height: 8,
            color: lib.rgb(0.93, 0.91, 0.94),
        });
    }
    const ctx = await prepare(doc, settings);
    stampPage(page, ctx);
    return doc.save();
}

export const pdfBlobUrl = (bytes: Uint8Array) =>
    URL.createObjectURL(
        new Blob([bytes as BlobPart], { type: 'application/pdf' }),
    );
