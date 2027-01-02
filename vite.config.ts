import inertia from '@inertiajs/vite';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import laravel from 'laravel-vite-plugin';
import { bunny } from 'laravel-vite-plugin/fonts';
import { defineConfig, lazyPlugins } from 'vite-plus';

/**
 * Development only: load just the icons a page uses. Without this the browser
 * downloads the whole icon library (20 MB) on every page. Builds already do it.
 */
const onlyUsedIcons = () => ({
    name: 'only-used-icons',
    apply: 'serve' as const,
    enforce: 'post' as const,
    config: () => ({
        optimizeDeps: { exclude: ['@phosphor-icons/vue'] },
    }),
    transform(code: string, id: string) {
        if (
            id.includes('/node_modules/') ||
            !code.includes('@phosphor-icons/vue')
        ) {
            return null;
        }

        return {
            code: code.replace(
                /import\s*\{([^}]*)\}\s*from\s*["']@phosphor-icons\/vue["'];?/g,
                (_, names: string) =>
                    names
                        .split(',')
                        .map((name) => name.trim())
                        .filter(Boolean)
                        .map((name) => {
                            const [icon, alias = icon] = name.split(/\s+as\s+/);

                            return `import ${alias} from "/node_modules/@phosphor-icons/vue/dist/icons/${icon}.vue.mjs";`;
                        })
                        .join(' '),
            ),
            map: null,
        };
    },
});

/**
 * The font tool lists every font twice (WOFF2 and the older, larger WOFF) and
 * browsers then download both. Every current browser reads WOFF2, so keep only that.
 */
const onlyModernFonts = () => ({
    name: 'only-modern-fonts',
    apply: 'build' as const,
    enforce: 'post' as const,
    generateBundle(this: any, _options: unknown, bundle: Record<string, any>) {
        const manifest = bundle['fonts-manifest.json'];

        if (!manifest) {
            return;
        }

        const withoutWoff = (css: string) =>
            css.replace(/@font-face\s*\{[^}]*\}\s*/g, (face) =>
                face.includes('.woff2') || !face.includes('.woff') ? face : '',
            );
        const data = JSON.parse(String(manifest.source));
        const css = bundle[data.style.file];

        // A new file name, because browsers keep the old one for a year
        const ref = this.emitFile({
            type: 'asset',
            name: 'fonts.css',
            source: withoutWoff(String(css.source)),
        });
        delete bundle[data.style.file];
        data.style.file = this.getFileName(ref);

        for (const family of Object.keys(data.style.familyStyles)) {
            data.style.familyStyles[family] = withoutWoff(
                data.style.familyStyles[family],
            );
        }

        for (const family of Object.values<any>(data.families)) {
            for (const variant of Object.values<any>(family.variants)) {
                variant.files = variant.files.filter(
                    (file: any) => file.format !== 'woff',
                );
            }
        }

        manifest.source = JSON.stringify(data, null, 2);

        for (const name of Object.keys(bundle)) {
            if (name.endsWith('.woff')) {
                delete bundle[name];
            }
        }
    },
});

/**
 * When a package is missing from node_modules the build still "succeeds", but the
 * page that needs it is broken for visitors. Stop the build instead.
 */
const noMissingPackages = () => {
    let ssr = false;

    return {
        name: 'no-missing-packages',
        apply: 'build' as const,
        enforce: 'post' as const,
        configResolved(config: any) {
            ssr = Boolean(config.build.ssr);
        },
        generateBundle(
            this: any,
            _options: unknown,
            bundle: Record<string, any>,
        ) {
            if (ssr) {
                return;
            }

            const missing = new Set<string>();

            for (const file of Object.values(bundle)) {
                for (const name of [
                    ...(file.imports ?? []),
                    ...(file.dynamicImports ?? []),
                ]) {
                    if (!bundle[name] && !/^(https?:|data:|\/)/.test(name)) {
                        missing.add(name);
                    }
                }
            }

            if (missing.size) {
                this.error(
                    `Missing packages: ${[...missing].join(', ')}. Run "npm install", then build again.`,
                );
            }
        },
    };
};

export default defineConfig({
    plugins: lazyPlugins(() => [
        onlyUsedIcons(),
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.ts'],
            refresh: true,
            // Self-hosted at build time (no render-blocking Google Fonts @import).
            // latin-ext is required for Polish characters (ą, ę, ł, ś, ż, ź).
            fonts: [
                bunny('Nunito', {
                    weights: [400, 600, 700, 800, 900],
                    subsets: ['latin', 'latin-ext'],
                    preload: [
                        { weight: 400, style: 'normal' },
                        { weight: 900, style: 'normal' },
                    ],
                }),
                bunny('Playfair Display', {
                    weights: [700, 900],
                    subsets: ['latin', 'latin-ext'],
                    preload: false,
                }),
                bunny('Patrick Hand', {
                    weights: [400],
                    subsets: ['latin', 'latin-ext'],
                    preload: false,
                }),
            ],
        }),
        onlyModernFonts(),
        noMissingPackages(),
        inertia(),
        tailwindcss(),
        vue({
            template: {
                transformAssetUrls: {
                    base: null,
                    includeAbsolute: false,
                },
            },
        }),
    ]),
    server: {
        host: '0.0.0.0',
        port: 5173,
        strictPort: true,
        hmr: {
            host: 'localhost',
        },
        watch: {
            ignored: [
                '**/.agents/**',
                '**/.claude/**',
                '**/.cursor/**',
                '**/.junie/**',
                '**/vendor/**',
            ],
        },
    },
    lint: {
        ignorePatterns: [
            'vendor/**',
            'node_modules/**',
            'public/**',
            'bootstrap/ssr/**',
            'tailwind.config.js',
            'resources/js/actions/**',
            'resources/js/components/ui/*',
            'resources/js/routes/**',
            'resources/js/wayfinder/**',
        ],
        options: {
            denyWarnings: true,
            typeAware: true,
        },
    },
    fmt: {
        printWidth: 80,
        tabWidth: 4,
        singleQuote: true,
        semi: true,
        singleAttributePerLine: false,
        htmlWhitespaceSensitivity: 'css',
        ignorePatterns: [
            '.github/**',
            'composer.json',
            // Made by "php artisan wayfinder:generate"
            'resources/js/actions/**',
            'resources/js/routes/**',
            'resources/js/wayfinder/**',
            'resources/js/components/ui/*',
            'resources/views/mail/*',
        ],
        sortTailwindcss: {
            functions: ['clsx', 'cn', 'cva'],
            stylesheet: 'resources/css/app.css',
        },
    },
});
