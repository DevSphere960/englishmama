import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\PageController::about
* @see app/Http/Controllers/PageController.php:21
* @route '/about'
*/
export const about = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: about.url(options),
    method: 'get',
})

about.definition = {
    methods: ["get","head"],
    url: '/about',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PageController::about
* @see app/Http/Controllers/PageController.php:21
* @route '/about'
*/
about.url = (options?: RouteQueryOptions) => {
    return about.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PageController::about
* @see app/Http/Controllers/PageController.php:21
* @route '/about'
*/
about.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: about.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::about
* @see app/Http/Controllers/PageController.php:21
* @route '/about'
*/
about.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: about.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PageController::about
* @see app/Http/Controllers/PageController.php:21
* @route '/about'
*/
const aboutForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: about.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::about
* @see app/Http/Controllers/PageController.php:21
* @route '/about'
*/
aboutForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: about.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::about
* @see app/Http/Controllers/PageController.php:21
* @route '/about'
*/
aboutForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: about.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

about.form = aboutForm

/**
* @see \App\Http\Controllers\PageController::booking
* @see app/Http/Controllers/PageController.php:32
* @route '/booking'
*/
export const booking = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: booking.url(options),
    method: 'get',
})

booking.definition = {
    methods: ["get","head"],
    url: '/booking',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PageController::booking
* @see app/Http/Controllers/PageController.php:32
* @route '/booking'
*/
booking.url = (options?: RouteQueryOptions) => {
    return booking.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PageController::booking
* @see app/Http/Controllers/PageController.php:32
* @route '/booking'
*/
booking.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: booking.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::booking
* @see app/Http/Controllers/PageController.php:32
* @route '/booking'
*/
booking.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: booking.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PageController::booking
* @see app/Http/Controllers/PageController.php:32
* @route '/booking'
*/
const bookingForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: booking.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::booking
* @see app/Http/Controllers/PageController.php:32
* @route '/booking'
*/
bookingForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: booking.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::booking
* @see app/Http/Controllers/PageController.php:32
* @route '/booking'
*/
bookingForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: booking.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

booking.form = bookingForm

/**
* @see \App\Http\Controllers\PageController::contact
* @see app/Http/Controllers/PageController.php:46
* @route '/contact'
*/
export const contact = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: contact.url(options),
    method: 'get',
})

contact.definition = {
    methods: ["get","head"],
    url: '/contact',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PageController::contact
* @see app/Http/Controllers/PageController.php:46
* @route '/contact'
*/
contact.url = (options?: RouteQueryOptions) => {
    return contact.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PageController::contact
* @see app/Http/Controllers/PageController.php:46
* @route '/contact'
*/
contact.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: contact.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::contact
* @see app/Http/Controllers/PageController.php:46
* @route '/contact'
*/
contact.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: contact.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PageController::contact
* @see app/Http/Controllers/PageController.php:46
* @route '/contact'
*/
const contactForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: contact.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::contact
* @see app/Http/Controllers/PageController.php:46
* @route '/contact'
*/
contactForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: contact.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::contact
* @see app/Http/Controllers/PageController.php:46
* @route '/contact'
*/
contactForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: contact.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

contact.form = contactForm

/**
* @see \App\Http\Controllers\PageController::category
* @see app/Http/Controllers/PageController.php:57
* @route '/category/{slug}'
*/
export const category = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: category.url(args, options),
    method: 'get',
})

category.definition = {
    methods: ["get","head"],
    url: '/category/{slug}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PageController::category
* @see app/Http/Controllers/PageController.php:57
* @route '/category/{slug}'
*/
category.url = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return category.definition.url
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PageController::category
* @see app/Http/Controllers/PageController.php:57
* @route '/category/{slug}'
*/
category.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: category.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::category
* @see app/Http/Controllers/PageController.php:57
* @route '/category/{slug}'
*/
category.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: category.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PageController::category
* @see app/Http/Controllers/PageController.php:57
* @route '/category/{slug}'
*/
const categoryForm = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: category.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::category
* @see app/Http/Controllers/PageController.php:57
* @route '/category/{slug}'
*/
categoryForm.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: category.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::category
* @see app/Http/Controllers/PageController.php:57
* @route '/category/{slug}'
*/
categoryForm.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: category.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

category.form = categoryForm

/**
* @see \App\Http\Controllers\PageController::categoryVideosMore
* @see app/Http/Controllers/PageController.php:130
* @route '/category/{slug}/videos'
*/
export const categoryVideosMore = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: categoryVideosMore.url(args, options),
    method: 'get',
})

categoryVideosMore.definition = {
    methods: ["get","head"],
    url: '/category/{slug}/videos',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PageController::categoryVideosMore
* @see app/Http/Controllers/PageController.php:130
* @route '/category/{slug}/videos'
*/
categoryVideosMore.url = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return categoryVideosMore.definition.url
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PageController::categoryVideosMore
* @see app/Http/Controllers/PageController.php:130
* @route '/category/{slug}/videos'
*/
categoryVideosMore.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: categoryVideosMore.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::categoryVideosMore
* @see app/Http/Controllers/PageController.php:130
* @route '/category/{slug}/videos'
*/
categoryVideosMore.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: categoryVideosMore.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PageController::categoryVideosMore
* @see app/Http/Controllers/PageController.php:130
* @route '/category/{slug}/videos'
*/
const categoryVideosMoreForm = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: categoryVideosMore.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::categoryVideosMore
* @see app/Http/Controllers/PageController.php:130
* @route '/category/{slug}/videos'
*/
categoryVideosMoreForm.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: categoryVideosMore.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::categoryVideosMore
* @see app/Http/Controllers/PageController.php:130
* @route '/category/{slug}/videos'
*/
categoryVideosMoreForm.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: categoryVideosMore.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

categoryVideosMore.form = categoryVideosMoreForm

/**
* @see \App\Http\Controllers\PageController::packageDetail
* @see app/Http/Controllers/PageController.php:138
* @route '/package/{slug}'
*/
export const packageDetail = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: packageDetail.url(args, options),
    method: 'get',
})

packageDetail.definition = {
    methods: ["get","head"],
    url: '/package/{slug}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PageController::packageDetail
* @see app/Http/Controllers/PageController.php:138
* @route '/package/{slug}'
*/
packageDetail.url = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return packageDetail.definition.url
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PageController::packageDetail
* @see app/Http/Controllers/PageController.php:138
* @route '/package/{slug}'
*/
packageDetail.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: packageDetail.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::packageDetail
* @see app/Http/Controllers/PageController.php:138
* @route '/package/{slug}'
*/
packageDetail.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: packageDetail.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PageController::packageDetail
* @see app/Http/Controllers/PageController.php:138
* @route '/package/{slug}'
*/
const packageDetailForm = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: packageDetail.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::packageDetail
* @see app/Http/Controllers/PageController.php:138
* @route '/package/{slug}'
*/
packageDetailForm.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: packageDetail.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::packageDetail
* @see app/Http/Controllers/PageController.php:138
* @route '/package/{slug}'
*/
packageDetailForm.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: packageDetail.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

packageDetail.form = packageDetailForm

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/material/{slug}'
*/
const materialDetail21dd3e3cca47f3be9836d19e8e64c403 = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: materialDetail21dd3e3cca47f3be9836d19e8e64c403.url(args, options),
    method: 'get',
})

materialDetail21dd3e3cca47f3be9836d19e8e64c403.definition = {
    methods: ["get","head"],
    url: '/material/{slug}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/material/{slug}'
*/
materialDetail21dd3e3cca47f3be9836d19e8e64c403.url = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return materialDetail21dd3e3cca47f3be9836d19e8e64c403.definition.url
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/material/{slug}'
*/
materialDetail21dd3e3cca47f3be9836d19e8e64c403.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: materialDetail21dd3e3cca47f3be9836d19e8e64c403.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/material/{slug}'
*/
materialDetail21dd3e3cca47f3be9836d19e8e64c403.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: materialDetail21dd3e3cca47f3be9836d19e8e64c403.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/material/{slug}'
*/
const materialDetail21dd3e3cca47f3be9836d19e8e64c403Form = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: materialDetail21dd3e3cca47f3be9836d19e8e64c403.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/material/{slug}'
*/
materialDetail21dd3e3cca47f3be9836d19e8e64c403Form.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: materialDetail21dd3e3cca47f3be9836d19e8e64c403.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/material/{slug}'
*/
materialDetail21dd3e3cca47f3be9836d19e8e64c403Form.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: materialDetail21dd3e3cca47f3be9836d19e8e64c403.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

materialDetail21dd3e3cca47f3be9836d19e8e64c403.form = materialDetail21dd3e3cca47f3be9836d19e8e64c403Form
/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/materials/{slug}'
*/
const materialDetailfc435cef6f8b3eda52ec43a2d1a50e20 = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: materialDetailfc435cef6f8b3eda52ec43a2d1a50e20.url(args, options),
    method: 'get',
})

materialDetailfc435cef6f8b3eda52ec43a2d1a50e20.definition = {
    methods: ["get","head"],
    url: '/materials/{slug}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/materials/{slug}'
*/
materialDetailfc435cef6f8b3eda52ec43a2d1a50e20.url = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return materialDetailfc435cef6f8b3eda52ec43a2d1a50e20.definition.url
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/materials/{slug}'
*/
materialDetailfc435cef6f8b3eda52ec43a2d1a50e20.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: materialDetailfc435cef6f8b3eda52ec43a2d1a50e20.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/materials/{slug}'
*/
materialDetailfc435cef6f8b3eda52ec43a2d1a50e20.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: materialDetailfc435cef6f8b3eda52ec43a2d1a50e20.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/materials/{slug}'
*/
const materialDetailfc435cef6f8b3eda52ec43a2d1a50e20Form = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: materialDetailfc435cef6f8b3eda52ec43a2d1a50e20.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/materials/{slug}'
*/
materialDetailfc435cef6f8b3eda52ec43a2d1a50e20Form.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: materialDetailfc435cef6f8b3eda52ec43a2d1a50e20.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/materials/{slug}'
*/
materialDetailfc435cef6f8b3eda52ec43a2d1a50e20Form.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: materialDetailfc435cef6f8b3eda52ec43a2d1a50e20.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

materialDetailfc435cef6f8b3eda52ec43a2d1a50e20.form = materialDetailfc435cef6f8b3eda52ec43a2d1a50e20Form
/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/pdf/{slug}'
*/
const materialDetail94060ffc9b90583d7b91a8a9c4436f24 = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: materialDetail94060ffc9b90583d7b91a8a9c4436f24.url(args, options),
    method: 'get',
})

materialDetail94060ffc9b90583d7b91a8a9c4436f24.definition = {
    methods: ["get","head"],
    url: '/pdf/{slug}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/pdf/{slug}'
*/
materialDetail94060ffc9b90583d7b91a8a9c4436f24.url = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return materialDetail94060ffc9b90583d7b91a8a9c4436f24.definition.url
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/pdf/{slug}'
*/
materialDetail94060ffc9b90583d7b91a8a9c4436f24.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: materialDetail94060ffc9b90583d7b91a8a9c4436f24.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/pdf/{slug}'
*/
materialDetail94060ffc9b90583d7b91a8a9c4436f24.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: materialDetail94060ffc9b90583d7b91a8a9c4436f24.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/pdf/{slug}'
*/
const materialDetail94060ffc9b90583d7b91a8a9c4436f24Form = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: materialDetail94060ffc9b90583d7b91a8a9c4436f24.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/pdf/{slug}'
*/
materialDetail94060ffc9b90583d7b91a8a9c4436f24Form.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: materialDetail94060ffc9b90583d7b91a8a9c4436f24.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/pdf/{slug}'
*/
materialDetail94060ffc9b90583d7b91a8a9c4436f24Form.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: materialDetail94060ffc9b90583d7b91a8a9c4436f24.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

materialDetail94060ffc9b90583d7b91a8a9c4436f24.form = materialDetail94060ffc9b90583d7b91a8a9c4436f24Form
/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/worksheet/{slug}'
*/
const materialDetail8de39c062596365d20c5a22ffdb26ec3 = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: materialDetail8de39c062596365d20c5a22ffdb26ec3.url(args, options),
    method: 'get',
})

materialDetail8de39c062596365d20c5a22ffdb26ec3.definition = {
    methods: ["get","head"],
    url: '/worksheet/{slug}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/worksheet/{slug}'
*/
materialDetail8de39c062596365d20c5a22ffdb26ec3.url = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return materialDetail8de39c062596365d20c5a22ffdb26ec3.definition.url
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/worksheet/{slug}'
*/
materialDetail8de39c062596365d20c5a22ffdb26ec3.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: materialDetail8de39c062596365d20c5a22ffdb26ec3.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/worksheet/{slug}'
*/
materialDetail8de39c062596365d20c5a22ffdb26ec3.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: materialDetail8de39c062596365d20c5a22ffdb26ec3.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/worksheet/{slug}'
*/
const materialDetail8de39c062596365d20c5a22ffdb26ec3Form = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: materialDetail8de39c062596365d20c5a22ffdb26ec3.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/worksheet/{slug}'
*/
materialDetail8de39c062596365d20c5a22ffdb26ec3Form.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: materialDetail8de39c062596365d20c5a22ffdb26ec3.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\PageController::materialDetail
* @see app/Http/Controllers/PageController.php:189
* @route '/worksheet/{slug}'
*/
materialDetail8de39c062596365d20c5a22ffdb26ec3Form.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: materialDetail8de39c062596365d20c5a22ffdb26ec3.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

materialDetail8de39c062596365d20c5a22ffdb26ec3.form = materialDetail8de39c062596365d20c5a22ffdb26ec3Form

/**
* Multiple routes resolve to \App\Http\Controllers\PageController::materialDetail, so this export is a
* dictionary keyed by URI rather than a callable, with the verbs prefixed where two routes share a URI.
* Call a specific route with `materialDetail['<key>'](...)`, or import the route by name from your
* generated `routes/` directory.
*/
export const materialDetail = {
    '/material/{slug}': materialDetail21dd3e3cca47f3be9836d19e8e64c403,
    '/materials/{slug}': materialDetailfc435cef6f8b3eda52ec43a2d1a50e20,
    '/pdf/{slug}': materialDetail94060ffc9b90583d7b91a8a9c4436f24,
    '/worksheet/{slug}': materialDetail8de39c062596365d20c5a22ffdb26ec3,
}

const PageController = { about, booking, contact, category, categoryVideosMore, packageDetail, materialDetail }

export default PageController