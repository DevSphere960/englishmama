import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\PageController::videos
* @see app/Http/Controllers/PageController.php:130
* @route '/category/{slug}/videos'
*/
export const videos = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: videos.url(args, options),
    method: 'get',
})

videos.definition = {
    methods: ["get","head"],
    url: '/category/{slug}/videos',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PageController::videos
* @see app/Http/Controllers/PageController.php:130
* @route '/category/{slug}/videos'
*/
videos.url = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { slug: args }
    }

    if (Array.isArray(args)) {
        args = {
            slug: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        slug: args.slug,
    }

    return videos.definition.url
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PageController::videos
* @see app/Http/Controllers/PageController.php:130
* @route '/category/{slug}/videos'
*/
videos.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: videos.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::videos
* @see app/Http/Controllers/PageController.php:130
* @route '/category/{slug}/videos'
*/
videos.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: videos.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PageController::videos
* @see app/Http/Controllers/PageController.php:130
* @route '/category/{slug}/videos'
*/
const videosForm = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: videos.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::videos
* @see app/Http/Controllers/PageController.php:130
* @route '/category/{slug}/videos'
*/
videosForm.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: videos.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::videos
* @see app/Http/Controllers/PageController.php:130
* @route '/category/{slug}/videos'
*/
videosForm.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: videos.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

videos.form = videosForm

const category = {
    videos: Object.assign(videos, videos),
}

export default category