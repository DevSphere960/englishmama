import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Auth\CoachLoginController::home
* @see app/Http/Controllers/Auth/CoachLoginController.php:25
* @route '/coach'
*/
export const home = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: home.url(options),
    method: 'get',
})

home.definition = {
    methods: ["get","head"],
    url: '/coach',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::home
* @see app/Http/Controllers/Auth/CoachLoginController.php:25
* @route '/coach'
*/
home.url = (options?: RouteQueryOptions) => {
    return home.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::home
* @see app/Http/Controllers/Auth/CoachLoginController.php:25
* @route '/coach'
*/
home.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: home.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::home
* @see app/Http/Controllers/Auth/CoachLoginController.php:25
* @route '/coach'
*/
home.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: home.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::home
* @see app/Http/Controllers/Auth/CoachLoginController.php:25
* @route '/coach'
*/
const homeForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: home.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::home
* @see app/Http/Controllers/Auth/CoachLoginController.php:25
* @route '/coach'
*/
homeForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: home.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::home
* @see app/Http/Controllers/Auth/CoachLoginController.php:25
* @route '/coach'
*/
homeForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: home.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

home.form = homeForm

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::login
* @see app/Http/Controllers/Auth/CoachLoginController.php:38
* @route '/coach/login'
*/
export const login = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: login.url(options),
    method: 'post',
})

login.definition = {
    methods: ["post"],
    url: '/coach/login',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::login
* @see app/Http/Controllers/Auth/CoachLoginController.php:38
* @route '/coach/login'
*/
login.url = (options?: RouteQueryOptions) => {
    return login.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::login
* @see app/Http/Controllers/Auth/CoachLoginController.php:38
* @route '/coach/login'
*/
login.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: login.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::login
* @see app/Http/Controllers/Auth/CoachLoginController.php:38
* @route '/coach/login'
*/
const loginForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: login.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Auth\CoachLoginController::login
* @see app/Http/Controllers/Auth/CoachLoginController.php:38
* @route '/coach/login'
*/
loginForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: login.url(options),
    method: 'post',
})

login.form = loginForm

const coach = {
    home: Object.assign(home, home),
    login: Object.assign(login, login),
}

export default coach