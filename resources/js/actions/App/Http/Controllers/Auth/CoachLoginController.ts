import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Auth\CoachLoginController::show
* @see app/Http/Controllers/Auth/CoachLoginController.php:25
* @route '/coach'
*/
export const show = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/coach',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::show
* @see app/Http/Controllers/Auth/CoachLoginController.php:25
* @route '/coach'
*/
show.url = (options?: RouteQueryOptions) => {
    return show.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::show
* @see app/Http/Controllers/Auth/CoachLoginController.php:25
* @route '/coach'
*/
show.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::show
* @see app/Http/Controllers/Auth/CoachLoginController.php:25
* @route '/coach'
*/
show.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::show
* @see app/Http/Controllers/Auth/CoachLoginController.php:25
* @route '/coach'
*/
const showForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::show
* @see app/Http/Controllers/Auth/CoachLoginController.php:25
* @route '/coach'
*/
showForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::show
* @see app/Http/Controllers/Auth/CoachLoginController.php:25
* @route '/coach'
*/
showForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::store
* @see app/Http/Controllers/Auth/CoachLoginController.php:38
* @route '/coach/login'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/coach/login',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::store
* @see app/Http/Controllers/Auth/CoachLoginController.php:38
* @route '/coach/login'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::store
* @see app/Http/Controllers/Auth/CoachLoginController.php:38
* @route '/coach/login'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::store
* @see app/Http/Controllers/Auth/CoachLoginController.php:38
* @route '/coach/login'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::store
* @see app/Http/Controllers/Auth/CoachLoginController.php:38
* @route '/coach/login'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

const CoachLoginController = { show, store }

export default CoachLoginController