import inertia from '@inertiajs/vite';
import { wayfinder } from '@laravel/vite-plugin-wayfinder';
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
        if (id.includes('/node_modules/') || !code.includes('@phosphor-icons/vue')) {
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
        // wayfinder({
        //     formVariants: true,
        //     command: '',
        // }),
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
            'resources/js/components/ui/*',
            'resources/views/mail/*',
        ],
        sortTailwindcss: {
            functions: ['clsx', 'cn', 'cva'],
            stylesheet: 'resources/css/app.css',
        },
    },
});
