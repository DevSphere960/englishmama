<!DOCTYPE html>
@php($isDash = (bool) preg_match('#^(admin/|settings/|StudentDashboard$)#', $page['component'] ?? ''))
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}"  @class(['dark' => ($appearance ?? 'system') == 'dark', 'em-site', 'is-dash' => $isDash])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        {{-- Required by the comment, booking and checkout fetch() calls (X-CSRF-TOKEN header) --}}
        <meta name="csrf-token" content="{{ csrf_token() }}">
        <meta name="theme-color" content="#e0067a">

        {{-- Inline script to detect system dark mode preference and apply it immediately --}}
        <script>
            (function() {
                const appearance = '{{ $appearance ?? "system" }}';

                if (appearance === 'system') {
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                    if (prefersDark) {
                        document.documentElement.classList.add('dark');
                    }
                }
            })();
        </script>

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: oklch(1 0 0);
            }

            html.dark {
                background-color: oklch(0.145 0 0);
            }
        </style>

        <link rel="icon" href="/favicon.ico?v=2" sizes="any">
        <link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2">

        {{-- Lesson thumbnails are served from Unsplash: open the connection early --}}
        <link rel="preconnect" href="https://images.unsplash.com" crossorigin>
        <link rel="dns-prefetch" href="https://images.unsplash.com">

        @if (($page['component'] ?? null) === 'Home')
            {{-- Largest above-the-fold image on the home page: fetch it with the HTML --}}
            <link rel="preload" as="image" href="/images/banner-coach-1.webp" type="image/webp" fetchpriority="high" media="(min-width: 769px)">
        @endif

        @fonts

        @vite(['resources/css/app.css', 'resources/js/app.ts', "resources/js/pages/{$page['component']}.vue"])
        <x-inertia::head>
            {{-- Written by the server so Google and WhatsApp link previews see it without running scripts --}}
            @php($seo = $page['props']['seo'] ?? null)
            <title data-inertia="">{{ data_get($seo, 'meta_title') ?: config('app.name', 'Laravel') }}</title>
            @if (is_array($seo) && filled($seo['meta_description'] ?? null))
                <meta data-inertia="description" name="description" content="{{ $seo['meta_description'] }}">
                <meta data-inertia="keywords" name="keywords" content="{{ $seo['keywords'] ?? '' }}">
                <meta data-inertia="og:title" property="og:title" content="{{ $seo['meta_title'] ?? '' }}">
                <meta data-inertia="og:description" property="og:description" content="{{ $seo['meta_description'] }}">
                @if (filled($seo['og_image'] ?? null))
                    <meta data-inertia="og:image" property="og:image" content="{{ url($seo['og_image']) }}">
                @endif
            @endif
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
