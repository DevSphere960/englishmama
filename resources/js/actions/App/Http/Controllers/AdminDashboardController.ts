import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\AdminDashboardController::categories
* @see app/Http/Controllers/AdminDashboardController.php:29
* @route '/coach/categories'
*/
export const categories = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: categories.url(options),
    method: 'get',
})

categories.definition = {
    methods: ["get","head"],
    url: '/coach/categories',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::categories
* @see app/Http/Controllers/AdminDashboardController.php:29
* @route '/coach/categories'
*/
categories.url = (options?: RouteQueryOptions) => {
    return categories.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::categories
* @see app/Http/Controllers/AdminDashboardController.php:29
* @route '/coach/categories'
*/
categories.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: categories.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::categories
* @see app/Http/Controllers/AdminDashboardController.php:29
* @route '/coach/categories'
*/
categories.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: categories.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::categories
* @see app/Http/Controllers/AdminDashboardController.php:29
* @route '/coach/categories'
*/
const categoriesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: categories.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::categories
* @see app/Http/Controllers/AdminDashboardController.php:29
* @route '/coach/categories'
*/
categoriesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: categories.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::categories
* @see app/Http/Controllers/AdminDashboardController.php:29
* @route '/coach/categories'
*/
categoriesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: categories.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

categories.form = categoriesForm

/**
* @see \App\Http\Controllers\AdminDashboardController::stories
* @see app/Http/Controllers/AdminDashboardController.php:92
* @route '/coach/stories'
*/
export const stories = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: stories.url(options),
    method: 'get',
})

stories.definition = {
    methods: ["get","head"],
    url: '/coach/stories',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::stories
* @see app/Http/Controllers/AdminDashboardController.php:92
* @route '/coach/stories'
*/
stories.url = (options?: RouteQueryOptions) => {
    return stories.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::stories
* @see app/Http/Controllers/AdminDashboardController.php:92
* @route '/coach/stories'
*/
stories.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: stories.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::stories
* @see app/Http/Controllers/AdminDashboardController.php:92
* @route '/coach/stories'
*/
stories.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: stories.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::stories
* @see app/Http/Controllers/AdminDashboardController.php:92
* @route '/coach/stories'
*/
const storiesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: stories.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::stories
* @see app/Http/Controllers/AdminDashboardController.php:92
* @route '/coach/stories'
*/
storiesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: stories.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::stories
* @see app/Http/Controllers/AdminDashboardController.php:92
* @route '/coach/stories'
*/
storiesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: stories.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

stories.form = storiesForm

/**
* @see \App\Http\Controllers\AdminDashboardController::worksheets
* @see app/Http/Controllers/AdminDashboardController.php:101
* @route '/coach/worksheets'
*/
export const worksheets = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: worksheets.url(options),
    method: 'get',
})

worksheets.definition = {
    methods: ["get","head"],
    url: '/coach/worksheets',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::worksheets
* @see app/Http/Controllers/AdminDashboardController.php:101
* @route '/coach/worksheets'
*/
worksheets.url = (options?: RouteQueryOptions) => {
    return worksheets.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::worksheets
* @see app/Http/Controllers/AdminDashboardController.php:101
* @route '/coach/worksheets'
*/
worksheets.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: worksheets.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::worksheets
* @see app/Http/Controllers/AdminDashboardController.php:101
* @route '/coach/worksheets'
*/
worksheets.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: worksheets.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::worksheets
* @see app/Http/Controllers/AdminDashboardController.php:101
* @route '/coach/worksheets'
*/
const worksheetsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: worksheets.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::worksheets
* @see app/Http/Controllers/AdminDashboardController.php:101
* @route '/coach/worksheets'
*/
worksheetsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: worksheets.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::worksheets
* @see app/Http/Controllers/AdminDashboardController.php:101
* @route '/coach/worksheets'
*/
worksheetsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: worksheets.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

worksheets.form = worksheetsForm

/**
* @see \App\Http\Controllers\AdminDashboardController::packages
* @see app/Http/Controllers/AdminDashboardController.php:110
* @route '/coach/packages'
*/
export const packages = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: packages.url(options),
    method: 'get',
})

packages.definition = {
    methods: ["get","head"],
    url: '/coach/packages',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::packages
* @see app/Http/Controllers/AdminDashboardController.php:110
* @route '/coach/packages'
*/
packages.url = (options?: RouteQueryOptions) => {
    return packages.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::packages
* @see app/Http/Controllers/AdminDashboardController.php:110
* @route '/coach/packages'
*/
packages.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: packages.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::packages
* @see app/Http/Controllers/AdminDashboardController.php:110
* @route '/coach/packages'
*/
packages.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: packages.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::packages
* @see app/Http/Controllers/AdminDashboardController.php:110
* @route '/coach/packages'
*/
const packagesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: packages.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::packages
* @see app/Http/Controllers/AdminDashboardController.php:110
* @route '/coach/packages'
*/
packagesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: packages.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::packages
* @see app/Http/Controllers/AdminDashboardController.php:110
* @route '/coach/packages'
*/
packagesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: packages.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

packages.form = packagesForm

/**
* @see \App\Http\Controllers\AdminDashboardController::reviews
* @see app/Http/Controllers/AdminDashboardController.php:118
* @route '/coach/reviews'
*/
export const reviews = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: reviews.url(options),
    method: 'get',
})

reviews.definition = {
    methods: ["get","head"],
    url: '/coach/reviews',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::reviews
* @see app/Http/Controllers/AdminDashboardController.php:118
* @route '/coach/reviews'
*/
reviews.url = (options?: RouteQueryOptions) => {
    return reviews.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::reviews
* @see app/Http/Controllers/AdminDashboardController.php:118
* @route '/coach/reviews'
*/
reviews.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: reviews.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::reviews
* @see app/Http/Controllers/AdminDashboardController.php:118
* @route '/coach/reviews'
*/
reviews.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: reviews.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::reviews
* @see app/Http/Controllers/AdminDashboardController.php:118
* @route '/coach/reviews'
*/
const reviewsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: reviews.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::reviews
* @see app/Http/Controllers/AdminDashboardController.php:118
* @route '/coach/reviews'
*/
reviewsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: reviews.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::reviews
* @see app/Http/Controllers/AdminDashboardController.php:118
* @route '/coach/reviews'
*/
reviewsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: reviews.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

reviews.form = reviewsForm

/**
* @see \App\Http\Controllers\AdminDashboardController::seo
* @see app/Http/Controllers/AdminDashboardController.php:125
* @route '/coach/seo'
*/
export const seo = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: seo.url(options),
    method: 'get',
})

seo.definition = {
    methods: ["get","head"],
    url: '/coach/seo',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::seo
* @see app/Http/Controllers/AdminDashboardController.php:125
* @route '/coach/seo'
*/
seo.url = (options?: RouteQueryOptions) => {
    return seo.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::seo
* @see app/Http/Controllers/AdminDashboardController.php:125
* @route '/coach/seo'
*/
seo.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: seo.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::seo
* @see app/Http/Controllers/AdminDashboardController.php:125
* @route '/coach/seo'
*/
seo.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: seo.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::seo
* @see app/Http/Controllers/AdminDashboardController.php:125
* @route '/coach/seo'
*/
const seoForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: seo.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::seo
* @see app/Http/Controllers/AdminDashboardController.php:125
* @route '/coach/seo'
*/
seoForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: seo.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::seo
* @see app/Http/Controllers/AdminDashboardController.php:125
* @route '/coach/seo'
*/
seoForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: seo.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

seo.form = seoForm

/**
* @see \App\Http\Controllers\AdminDashboardController::settings
* @see app/Http/Controllers/AdminDashboardController.php:197
* @route '/coach/settings'
*/
export const settings = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: settings.url(options),
    method: 'get',
})

settings.definition = {
    methods: ["get","head"],
    url: '/coach/settings',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::settings
* @see app/Http/Controllers/AdminDashboardController.php:197
* @route '/coach/settings'
*/
settings.url = (options?: RouteQueryOptions) => {
    return settings.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::settings
* @see app/Http/Controllers/AdminDashboardController.php:197
* @route '/coach/settings'
*/
settings.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: settings.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::settings
* @see app/Http/Controllers/AdminDashboardController.php:197
* @route '/coach/settings'
*/
settings.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: settings.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::settings
* @see app/Http/Controllers/AdminDashboardController.php:197
* @route '/coach/settings'
*/
const settingsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: settings.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::settings
* @see app/Http/Controllers/AdminDashboardController.php:197
* @route '/coach/settings'
*/
settingsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: settings.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::settings
* @see app/Http/Controllers/AdminDashboardController.php:197
* @route '/coach/settings'
*/
settingsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: settings.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

settings.form = settingsForm

/**
* @see \App\Http\Controllers\AdminDashboardController::storeCategory
* @see app/Http/Controllers/AdminDashboardController.php:36
* @route '/admin/categories'
*/
export const storeCategory = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeCategory.url(options),
    method: 'post',
})

storeCategory.definition = {
    methods: ["post"],
    url: '/admin/categories',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::storeCategory
* @see app/Http/Controllers/AdminDashboardController.php:36
* @route '/admin/categories'
*/
storeCategory.url = (options?: RouteQueryOptions) => {
    return storeCategory.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::storeCategory
* @see app/Http/Controllers/AdminDashboardController.php:36
* @route '/admin/categories'
*/
storeCategory.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeCategory.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::storeCategory
* @see app/Http/Controllers/AdminDashboardController.php:36
* @route '/admin/categories'
*/
const storeCategoryForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeCategory.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::storeCategory
* @see app/Http/Controllers/AdminDashboardController.php:36
* @route '/admin/categories'
*/
storeCategoryForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeCategory.url(options),
    method: 'post',
})

storeCategory.form = storeCategoryForm

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteCategory
* @see app/Http/Controllers/AdminDashboardController.php:85
* @route '/admin/categories/{category}'
*/
export const deleteCategory = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteCategory.url(args, options),
    method: 'delete',
})

deleteCategory.definition = {
    methods: ["delete"],
    url: '/admin/categories/{category}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteCategory
* @see app/Http/Controllers/AdminDashboardController.php:85
* @route '/admin/categories/{category}'
*/
deleteCategory.url = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { category: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { category: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            category: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        category: typeof args.category === 'object'
        ? args.category.id
        : args.category,
    }

    return deleteCategory.definition.url
            .replace('{category}', parsedArgs.category.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteCategory
* @see app/Http/Controllers/AdminDashboardController.php:85
* @route '/admin/categories/{category}'
*/
deleteCategory.delete = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteCategory.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteCategory
* @see app/Http/Controllers/AdminDashboardController.php:85
* @route '/admin/categories/{category}'
*/
const deleteCategoryForm = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteCategory.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteCategory
* @see app/Http/Controllers/AdminDashboardController.php:85
* @route '/admin/categories/{category}'
*/
deleteCategoryForm.delete = (args: { category: number | { id: number } } | [category: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteCategory.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

deleteCategory.form = deleteCategoryForm

/**
* @see \App\Http\Controllers\AdminDashboardController::storeStory
* @see app/Http/Controllers/AdminDashboardController.php:269
* @route '/admin/stories'
*/
export const storeStory = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeStory.url(options),
    method: 'post',
})

storeStory.definition = {
    methods: ["post"],
    url: '/admin/stories',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::storeStory
* @see app/Http/Controllers/AdminDashboardController.php:269
* @route '/admin/stories'
*/
storeStory.url = (options?: RouteQueryOptions) => {
    return storeStory.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::storeStory
* @see app/Http/Controllers/AdminDashboardController.php:269
* @route '/admin/stories'
*/
storeStory.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeStory.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::storeStory
* @see app/Http/Controllers/AdminDashboardController.php:269
* @route '/admin/stories'
*/
const storeStoryForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeStory.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::storeStory
* @see app/Http/Controllers/AdminDashboardController.php:269
* @route '/admin/stories'
*/
storeStoryForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeStory.url(options),
    method: 'post',
})

storeStory.form = storeStoryForm

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteStory
* @see app/Http/Controllers/AdminDashboardController.php:340
* @route '/admin/stories/{story}'
*/
export const deleteStory = (args: { story: number | { id: number } } | [story: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteStory.url(args, options),
    method: 'delete',
})

deleteStory.definition = {
    methods: ["delete"],
    url: '/admin/stories/{story}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteStory
* @see app/Http/Controllers/AdminDashboardController.php:340
* @route '/admin/stories/{story}'
*/
deleteStory.url = (args: { story: number | { id: number } } | [story: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { story: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { story: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            story: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        story: typeof args.story === 'object'
        ? args.story.id
        : args.story,
    }

    return deleteStory.definition.url
            .replace('{story}', parsedArgs.story.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteStory
* @see app/Http/Controllers/AdminDashboardController.php:340
* @route '/admin/stories/{story}'
*/
deleteStory.delete = (args: { story: number | { id: number } } | [story: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteStory.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteStory
* @see app/Http/Controllers/AdminDashboardController.php:340
* @route '/admin/stories/{story}'
*/
const deleteStoryForm = (args: { story: number | { id: number } } | [story: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteStory.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteStory
* @see app/Http/Controllers/AdminDashboardController.php:340
* @route '/admin/stories/{story}'
*/
deleteStoryForm.delete = (args: { story: number | { id: number } } | [story: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteStory.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

deleteStory.form = deleteStoryForm

/**
* @see \App\Http\Controllers\AdminDashboardController::storeMaterial
* @see app/Http/Controllers/AdminDashboardController.php:350
* @route '/admin/materials'
*/
export const storeMaterial = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeMaterial.url(options),
    method: 'post',
})

storeMaterial.definition = {
    methods: ["post"],
    url: '/admin/materials',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::storeMaterial
* @see app/Http/Controllers/AdminDashboardController.php:350
* @route '/admin/materials'
*/
storeMaterial.url = (options?: RouteQueryOptions) => {
    return storeMaterial.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::storeMaterial
* @see app/Http/Controllers/AdminDashboardController.php:350
* @route '/admin/materials'
*/
storeMaterial.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeMaterial.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::storeMaterial
* @see app/Http/Controllers/AdminDashboardController.php:350
* @route '/admin/materials'
*/
const storeMaterialForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeMaterial.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::storeMaterial
* @see app/Http/Controllers/AdminDashboardController.php:350
* @route '/admin/materials'
*/
storeMaterialForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeMaterial.url(options),
    method: 'post',
})

storeMaterial.form = storeMaterialForm

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteMaterial
* @see app/Http/Controllers/AdminDashboardController.php:419
* @route '/admin/materials/{material}'
*/
export const deleteMaterial = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteMaterial.url(args, options),
    method: 'delete',
})

deleteMaterial.definition = {
    methods: ["delete"],
    url: '/admin/materials/{material}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteMaterial
* @see app/Http/Controllers/AdminDashboardController.php:419
* @route '/admin/materials/{material}'
*/
deleteMaterial.url = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { material: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { material: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            material: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        material: typeof args.material === 'object'
        ? args.material.id
        : args.material,
    }

    return deleteMaterial.definition.url
            .replace('{material}', parsedArgs.material.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteMaterial
* @see app/Http/Controllers/AdminDashboardController.php:419
* @route '/admin/materials/{material}'
*/
deleteMaterial.delete = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteMaterial.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteMaterial
* @see app/Http/Controllers/AdminDashboardController.php:419
* @route '/admin/materials/{material}'
*/
const deleteMaterialForm = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteMaterial.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteMaterial
* @see app/Http/Controllers/AdminDashboardController.php:419
* @route '/admin/materials/{material}'
*/
deleteMaterialForm.delete = (args: { material: number | { id: number } } | [material: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteMaterial.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

deleteMaterial.form = deleteMaterialForm

/**
* @see \App\Http\Controllers\AdminDashboardController::storePackage
* @see app/Http/Controllers/AdminDashboardController.php:459
* @route '/admin/packages'
*/
export const storePackage = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storePackage.url(options),
    method: 'post',
})

storePackage.definition = {
    methods: ["post"],
    url: '/admin/packages',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::storePackage
* @see app/Http/Controllers/AdminDashboardController.php:459
* @route '/admin/packages'
*/
storePackage.url = (options?: RouteQueryOptions) => {
    return storePackage.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::storePackage
* @see app/Http/Controllers/AdminDashboardController.php:459
* @route '/admin/packages'
*/
storePackage.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storePackage.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::storePackage
* @see app/Http/Controllers/AdminDashboardController.php:459
* @route '/admin/packages'
*/
const storePackageForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storePackage.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::storePackage
* @see app/Http/Controllers/AdminDashboardController.php:459
* @route '/admin/packages'
*/
storePackageForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storePackage.url(options),
    method: 'post',
})

storePackage.form = storePackageForm

/**
* @see \App\Http\Controllers\AdminDashboardController::updatePackage
* @see app/Http/Controllers/AdminDashboardController.php:474
* @route '/admin/packages/{package}'
*/
export const updatePackage = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updatePackage.url(args, options),
    method: 'put',
})

updatePackage.definition = {
    methods: ["put"],
    url: '/admin/packages/{package}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::updatePackage
* @see app/Http/Controllers/AdminDashboardController.php:474
* @route '/admin/packages/{package}'
*/
updatePackage.url = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { package: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { package: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            package: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        package: typeof args.package === 'object'
        ? args.package.id
        : args.package,
    }

    return updatePackage.definition.url
            .replace('{package}', parsedArgs.package.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::updatePackage
* @see app/Http/Controllers/AdminDashboardController.php:474
* @route '/admin/packages/{package}'
*/
updatePackage.put = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updatePackage.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::updatePackage
* @see app/Http/Controllers/AdminDashboardController.php:474
* @route '/admin/packages/{package}'
*/
const updatePackageForm = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updatePackage.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::updatePackage
* @see app/Http/Controllers/AdminDashboardController.php:474
* @route '/admin/packages/{package}'
*/
updatePackageForm.put = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updatePackage.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

updatePackage.form = updatePackageForm

/**
* @see \App\Http\Controllers\AdminDashboardController::deletePackage
* @see app/Http/Controllers/AdminDashboardController.php:481
* @route '/admin/packages/{package}'
*/
export const deletePackage = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deletePackage.url(args, options),
    method: 'delete',
})

deletePackage.definition = {
    methods: ["delete"],
    url: '/admin/packages/{package}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::deletePackage
* @see app/Http/Controllers/AdminDashboardController.php:481
* @route '/admin/packages/{package}'
*/
deletePackage.url = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { package: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { package: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            package: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        package: typeof args.package === 'object'
        ? args.package.id
        : args.package,
    }

    return deletePackage.definition.url
            .replace('{package}', parsedArgs.package.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::deletePackage
* @see app/Http/Controllers/AdminDashboardController.php:481
* @route '/admin/packages/{package}'
*/
deletePackage.delete = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deletePackage.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::deletePackage
* @see app/Http/Controllers/AdminDashboardController.php:481
* @route '/admin/packages/{package}'
*/
const deletePackageForm = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deletePackage.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::deletePackage
* @see app/Http/Controllers/AdminDashboardController.php:481
* @route '/admin/packages/{package}'
*/
deletePackageForm.delete = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deletePackage.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

deletePackage.form = deletePackageForm

/**
* @see \App\Http\Controllers\AdminDashboardController::updateBookingStatus
* @see app/Http/Controllers/AdminDashboardController.php:491
* @route '/admin/bookings/{booking}'
*/
export const updateBookingStatus = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateBookingStatus.url(args, options),
    method: 'put',
})

updateBookingStatus.definition = {
    methods: ["put"],
    url: '/admin/bookings/{booking}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::updateBookingStatus
* @see app/Http/Controllers/AdminDashboardController.php:491
* @route '/admin/bookings/{booking}'
*/
updateBookingStatus.url = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { booking: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { booking: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            booking: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        booking: typeof args.booking === 'object'
        ? args.booking.id
        : args.booking,
    }

    return updateBookingStatus.definition.url
            .replace('{booking}', parsedArgs.booking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::updateBookingStatus
* @see app/Http/Controllers/AdminDashboardController.php:491
* @route '/admin/bookings/{booking}'
*/
updateBookingStatus.put = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateBookingStatus.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::updateBookingStatus
* @see app/Http/Controllers/AdminDashboardController.php:491
* @route '/admin/bookings/{booking}'
*/
const updateBookingStatusForm = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateBookingStatus.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::updateBookingStatus
* @see app/Http/Controllers/AdminDashboardController.php:491
* @route '/admin/bookings/{booking}'
*/
updateBookingStatusForm.put = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateBookingStatus.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

updateBookingStatus.form = updateBookingStatusForm

/**
* @see \App\Http\Controllers\AdminDashboardController::updateComment
* @see app/Http/Controllers/AdminDashboardController.php:524
* @route '/admin/comments/{comment}'
*/
export const updateComment = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateComment.url(args, options),
    method: 'put',
})

updateComment.definition = {
    methods: ["put"],
    url: '/admin/comments/{comment}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::updateComment
* @see app/Http/Controllers/AdminDashboardController.php:524
* @route '/admin/comments/{comment}'
*/
updateComment.url = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { comment: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { comment: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            comment: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        comment: typeof args.comment === 'object'
        ? args.comment.id
        : args.comment,
    }

    return updateComment.definition.url
            .replace('{comment}', parsedArgs.comment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::updateComment
* @see app/Http/Controllers/AdminDashboardController.php:524
* @route '/admin/comments/{comment}'
*/
updateComment.put = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateComment.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::updateComment
* @see app/Http/Controllers/AdminDashboardController.php:524
* @route '/admin/comments/{comment}'
*/
const updateCommentForm = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateComment.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::updateComment
* @see app/Http/Controllers/AdminDashboardController.php:524
* @route '/admin/comments/{comment}'
*/
updateCommentForm.put = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateComment.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

updateComment.form = updateCommentForm

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteComment
* @see app/Http/Controllers/AdminDashboardController.php:535
* @route '/admin/comments/{comment}'
*/
export const deleteComment = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteComment.url(args, options),
    method: 'delete',
})

deleteComment.definition = {
    methods: ["delete"],
    url: '/admin/comments/{comment}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteComment
* @see app/Http/Controllers/AdminDashboardController.php:535
* @route '/admin/comments/{comment}'
*/
deleteComment.url = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { comment: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { comment: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            comment: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        comment: typeof args.comment === 'object'
        ? args.comment.id
        : args.comment,
    }

    return deleteComment.definition.url
            .replace('{comment}', parsedArgs.comment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteComment
* @see app/Http/Controllers/AdminDashboardController.php:535
* @route '/admin/comments/{comment}'
*/
deleteComment.delete = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteComment.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteComment
* @see app/Http/Controllers/AdminDashboardController.php:535
* @route '/admin/comments/{comment}'
*/
const deleteCommentForm = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteComment.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteComment
* @see app/Http/Controllers/AdminDashboardController.php:535
* @route '/admin/comments/{comment}'
*/
deleteCommentForm.delete = (args: { comment: number | { id: number } } | [comment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteComment.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

deleteComment.form = deleteCommentForm

/**
* @see \App\Http\Controllers\AdminDashboardController::updateSeo
* @see app/Http/Controllers/AdminDashboardController.php:545
* @route '/admin/seo'
*/
export const updateSeo = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: updateSeo.url(options),
    method: 'post',
})

updateSeo.definition = {
    methods: ["post"],
    url: '/admin/seo',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::updateSeo
* @see app/Http/Controllers/AdminDashboardController.php:545
* @route '/admin/seo'
*/
updateSeo.url = (options?: RouteQueryOptions) => {
    return updateSeo.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::updateSeo
* @see app/Http/Controllers/AdminDashboardController.php:545
* @route '/admin/seo'
*/
updateSeo.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: updateSeo.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::updateSeo
* @see app/Http/Controllers/AdminDashboardController.php:545
* @route '/admin/seo'
*/
const updateSeoForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateSeo.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::updateSeo
* @see app/Http/Controllers/AdminDashboardController.php:545
* @route '/admin/seo'
*/
updateSeoForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateSeo.url(options),
    method: 'post',
})

updateSeo.form = updateSeoForm

/**
* @see \App\Http\Controllers\AdminDashboardController::resetSeo
* @see app/Http/Controllers/AdminDashboardController.php:189
* @route '/admin/seo'
*/
export const resetSeo = (options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: resetSeo.url(options),
    method: 'delete',
})

resetSeo.definition = {
    methods: ["delete"],
    url: '/admin/seo',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::resetSeo
* @see app/Http/Controllers/AdminDashboardController.php:189
* @route '/admin/seo'
*/
resetSeo.url = (options?: RouteQueryOptions) => {
    return resetSeo.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::resetSeo
* @see app/Http/Controllers/AdminDashboardController.php:189
* @route '/admin/seo'
*/
resetSeo.delete = (options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: resetSeo.url(options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::resetSeo
* @see app/Http/Controllers/AdminDashboardController.php:189
* @route '/admin/seo'
*/
const resetSeoForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: resetSeo.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::resetSeo
* @see app/Http/Controllers/AdminDashboardController.php:189
* @route '/admin/seo'
*/
resetSeoForm.delete = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: resetSeo.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

resetSeo.form = resetSeoForm

/**
* @see \App\Http\Controllers\AdminDashboardController::updateSettings
* @see app/Http/Controllers/AdminDashboardController.php:568
* @route '/admin/settings'
*/
export const updateSettings = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: updateSettings.url(options),
    method: 'post',
})

updateSettings.definition = {
    methods: ["post"],
    url: '/admin/settings',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::updateSettings
* @see app/Http/Controllers/AdminDashboardController.php:568
* @route '/admin/settings'
*/
updateSettings.url = (options?: RouteQueryOptions) => {
    return updateSettings.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::updateSettings
* @see app/Http/Controllers/AdminDashboardController.php:568
* @route '/admin/settings'
*/
updateSettings.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: updateSettings.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::updateSettings
* @see app/Http/Controllers/AdminDashboardController.php:568
* @route '/admin/settings'
*/
const updateSettingsForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateSettings.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::updateSettings
* @see app/Http/Controllers/AdminDashboardController.php:568
* @route '/admin/settings'
*/
updateSettingsForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateSettings.url(options),
    method: 'post',
})

updateSettings.form = updateSettingsForm

const AdminDashboardController = { categories, stories, worksheets, packages, reviews, seo, settings, storeCategory, deleteCategory, storeStory, deleteStory, storeMaterial, deleteMaterial, storePackage, updatePackage, deletePackage, updateBookingStatus, updateComment, deleteComment, updateSeo, resetSeo, updateSettings }

export default AdminDashboardController