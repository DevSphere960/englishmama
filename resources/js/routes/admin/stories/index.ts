import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\AdminDashboardController::store
* @see app/Http/Controllers/AdminDashboardController.php:269
* @route '/admin/stories'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/admin/stories',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::store
* @see app/Http/Controllers/AdminDashboardController.php:269
* @route '/admin/stories'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::store
* @see app/Http/Controllers/AdminDashboardController.php:269
* @route '/admin/stories'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::store
* @see app/Http/Controllers/AdminDashboardController.php:269
* @route '/admin/stories'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::store
* @see app/Http/Controllers/AdminDashboardController.php:269
* @route '/admin/stories'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteMethod
* @see app/Http/Controllers/AdminDashboardController.php:340
* @route '/admin/stories/{story}'
*/
export const deleteMethod = (args: { story: number | { id: number } } | [story: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteMethod.url(args, options),
    method: 'delete',
})

deleteMethod.definition = {
    methods: ["delete"],
    url: '/admin/stories/{story}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteMethod
* @see app/Http/Controllers/AdminDashboardController.php:340
* @route '/admin/stories/{story}'
*/
deleteMethod.url = (args: { story: number | { id: number } } | [story: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return deleteMethod.definition.url
            .replace('{story}', parsedArgs.story.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteMethod
* @see app/Http/Controllers/AdminDashboardController.php:340
* @route '/admin/stories/{story}'
*/
deleteMethod.delete = (args: { story: number | { id: number } } | [story: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteMethod.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteMethod
* @see app/Http/Controllers/AdminDashboardController.php:340
* @route '/admin/stories/{story}'
*/
const deleteMethodForm = (args: { story: number | { id: number } } | [story: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteMethod.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::deleteMethod
* @see app/Http/Controllers/AdminDashboardController.php:340
* @route '/admin/stories/{story}'
*/
deleteMethodForm.delete = (args: { story: number | { id: number } } | [story: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteMethod.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

deleteMethod.form = deleteMethodForm

const stories = {
    store: Object.assign(store, store),
    delete: Object.assign(deleteMethod, deleteMethod),
}

export default stories