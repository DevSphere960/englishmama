import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\ShopPageController::index
* @see app/Http/Controllers/Admin/ShopPageController.php:14
* @route '/coach/shop-page'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/coach/shop-page',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\ShopPageController::index
* @see app/Http/Controllers/Admin/ShopPageController.php:14
* @route '/coach/shop-page'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ShopPageController::index
* @see app/Http/Controllers/Admin/ShopPageController.php:14
* @route '/coach/shop-page'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\ShopPageController::index
* @see app/Http/Controllers/Admin/ShopPageController.php:14
* @route '/coach/shop-page'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\ShopPageController::index
* @see app/Http/Controllers/Admin/ShopPageController.php:14
* @route '/coach/shop-page'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\ShopPageController::index
* @see app/Http/Controllers/Admin/ShopPageController.php:14
* @route '/coach/shop-page'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\ShopPageController::index
* @see app/Http/Controllers/Admin/ShopPageController.php:14
* @route '/coach/shop-page'
*/
indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

index.form = indexForm

/**
* @see \App\Http\Controllers\Admin\ShopPageController::update
* @see app/Http/Controllers/Admin/ShopPageController.php:22
* @route '/admin/shop-page'
*/
export const update = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(options),
    method: 'post',
})

update.definition = {
    methods: ["post"],
    url: '/admin/shop-page',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\ShopPageController::update
* @see app/Http/Controllers/Admin/ShopPageController.php:22
* @route '/admin/shop-page'
*/
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ShopPageController::update
* @see app/Http/Controllers/Admin/ShopPageController.php:22
* @route '/admin/shop-page'
*/
update.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\ShopPageController::update
* @see app/Http/Controllers/Admin/ShopPageController.php:22
* @route '/admin/shop-page'
*/
const updateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\ShopPageController::update
* @see app/Http/Controllers/Admin/ShopPageController.php:22
* @route '/admin/shop-page'
*/
updateForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(options),
    method: 'post',
})

update.form = updateForm

/**
* @see \App\Http\Controllers\Admin\ShopPageController::reset
* @see app/Http/Controllers/Admin/ShopPageController.php:50
* @route '/admin/shop-page/reset'
*/
export const reset = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reset.url(options),
    method: 'post',
})

reset.definition = {
    methods: ["post"],
    url: '/admin/shop-page/reset',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\ShopPageController::reset
* @see app/Http/Controllers/Admin/ShopPageController.php:50
* @route '/admin/shop-page/reset'
*/
reset.url = (options?: RouteQueryOptions) => {
    return reset.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ShopPageController::reset
* @see app/Http/Controllers/Admin/ShopPageController.php:50
* @route '/admin/shop-page/reset'
*/
reset.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: reset.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\ShopPageController::reset
* @see app/Http/Controllers/Admin/ShopPageController.php:50
* @route '/admin/shop-page/reset'
*/
const resetForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: reset.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\ShopPageController::reset
* @see app/Http/Controllers/Admin/ShopPageController.php:50
* @route '/admin/shop-page/reset'
*/
resetForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: reset.url(options),
    method: 'post',
})

reset.form = resetForm

const ShopPageController = { index, update, reset }

export default ShopPageController