import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
import notes from './notes'
/**
* @see \App\Http\Controllers\Admin\StudentsController::show
* @see app/Http/Controllers/Admin/StudentsController.php:28
* @route '/coach/students/{email}'
*/
export const show = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/coach/students/{email}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\StudentsController::show
* @see app/Http/Controllers/Admin/StudentsController.php:28
* @route '/coach/students/{email}'
*/
show.url = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { email: args }
    }

    if (Array.isArray(args)) {
        args = {
            email: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        email: args.email,
    }

    return show.definition.url
            .replace('{email}', parsedArgs.email.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\StudentsController::show
* @see app/Http/Controllers/Admin/StudentsController.php:28
* @route '/coach/students/{email}'
*/
show.get = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::show
* @see app/Http/Controllers/Admin/StudentsController.php:28
* @route '/coach/students/{email}'
*/
show.head = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::show
* @see app/Http/Controllers/Admin/StudentsController.php:28
* @route '/coach/students/{email}'
*/
const showForm = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::show
* @see app/Http/Controllers/Admin/StudentsController.php:28
* @route '/coach/students/{email}'
*/
showForm.get = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::show
* @see app/Http/Controllers/Admin/StudentsController.php:28
* @route '/coach/students/{email}'
*/
showForm.head = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

show.form = showForm

/**
* @see \App\Http\Controllers\Admin\StudentsController::update
* @see app/Http/Controllers/Admin/StudentsController.php:45
* @route '/coach/students/{email}'
*/
export const update = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/coach/students/{email}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\StudentsController::update
* @see app/Http/Controllers/Admin/StudentsController.php:45
* @route '/coach/students/{email}'
*/
update.url = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { email: args }
    }

    if (Array.isArray(args)) {
        args = {
            email: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        email: args.email,
    }

    return update.definition.url
            .replace('{email}', parsedArgs.email.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\StudentsController::update
* @see app/Http/Controllers/Admin/StudentsController.php:45
* @route '/coach/students/{email}'
*/
update.put = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::update
* @see app/Http/Controllers/Admin/StudentsController.php:45
* @route '/coach/students/{email}'
*/
const updateForm = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::update
* @see app/Http/Controllers/Admin/StudentsController.php:45
* @route '/coach/students/{email}'
*/
updateForm.put = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update.form = updateForm

const students = {
    show: Object.assign(show, show),
    update: Object.assign(update, update),
    notes: Object.assign(notes, notes),
}

export default students