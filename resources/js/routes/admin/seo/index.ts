import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\AdminDashboardController::update
* @see app/Http/Controllers/AdminDashboardController.php:545
* @route '/admin/seo'
*/
export const update = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(options),
    method: 'post',
})

update.definition = {
    methods: ["post"],
    url: '/admin/seo',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::update
* @see app/Http/Controllers/AdminDashboardController.php:545
* @route '/admin/seo'
*/
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::update
* @see app/Http/Controllers/AdminDashboardController.php:545
* @route '/admin/seo'
*/
update.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::update
* @see app/Http/Controllers/AdminDashboardController.php:545
* @route '/admin/seo'
*/
const updateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::update
* @see app/Http/Controllers/AdminDashboardController.php:545
* @route '/admin/seo'
*/
updateForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(options),
    method: 'post',
})

update.form = updateForm

/**
* @see \App\Http\Controllers\AdminDashboardController::reset
* @see app/Http/Controllers/AdminDashboardController.php:189
* @route '/admin/seo'
*/
export const reset = (options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: reset.url(options),
    method: 'delete',
})

reset.definition = {
    methods: ["delete"],
    url: '/admin/seo',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::reset
* @see app/Http/Controllers/AdminDashboardController.php:189
* @route '/admin/seo'
*/
reset.url = (options?: RouteQueryOptions) => {
    return reset.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::reset
* @see app/Http/Controllers/AdminDashboardController.php:189
* @route '/admin/seo'
*/
reset.delete = (options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: reset.url(options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::reset
* @see app/Http/Controllers/AdminDashboardController.php:189
* @route '/admin/seo'
*/
const resetForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: reset.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::reset
* @see app/Http/Controllers/AdminDashboardController.php:189
* @route '/admin/seo'
*/
resetForm.delete = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: reset.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

reset.form = resetForm

const seo = {
    update: Object.assign(update, update),
    reset: Object.assign(reset, reset),
}

export default seo