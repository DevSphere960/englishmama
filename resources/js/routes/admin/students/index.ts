import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
import notes from './notes'
/**
* @see \App\Http\Controllers\Admin\StudentsController::show
* @see app/Http/Controllers/Admin/StudentsController.php:31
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
* @see app/Http/Controllers/Admin/StudentsController.php:31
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
* @see app/Http/Controllers/Admin/StudentsController.php:31
* @route '/coach/students/{email}'
*/
show.get = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::show
* @see app/Http/Controllers/Admin/StudentsController.php:31
* @route '/coach/students/{email}'
*/
show.head = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::show
* @see app/Http/Controllers/Admin/StudentsController.php:31
* @route '/coach/students/{email}'
*/
const showForm = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::show
* @see app/Http/Controllers/Admin/StudentsController.php:31
* @route '/coach/students/{email}'
*/
showForm.get = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::show
* @see app/Http/Controllers/Admin/StudentsController.php:31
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
* @see app/Http/Controllers/Admin/StudentsController.php:48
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
* @see app/Http/Controllers/Admin/StudentsController.php:48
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
* @see app/Http/Controllers/Admin/StudentsController.php:48
* @route '/coach/students/{email}'
*/
update.put = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::update
* @see app/Http/Controllers/Admin/StudentsController.php:48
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
* @see app/Http/Controllers/Admin/StudentsController.php:48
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

/**
* @see \App\Http\Controllers\Admin\StudentsController::confirmEmail
* @see app/Http/Controllers/Admin/StudentsController.php:66
* @route '/coach/students/{email}/confirm-email'
*/
export const confirmEmail = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: confirmEmail.url(args, options),
    method: 'post',
})

confirmEmail.definition = {
    methods: ["post"],
    url: '/coach/students/{email}/confirm-email',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\StudentsController::confirmEmail
* @see app/Http/Controllers/Admin/StudentsController.php:66
* @route '/coach/students/{email}/confirm-email'
*/
confirmEmail.url = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return confirmEmail.definition.url
            .replace('{email}', parsedArgs.email.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\StudentsController::confirmEmail
* @see app/Http/Controllers/Admin/StudentsController.php:66
* @route '/coach/students/{email}/confirm-email'
*/
confirmEmail.post = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: confirmEmail.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::confirmEmail
* @see app/Http/Controllers/Admin/StudentsController.php:66
* @route '/coach/students/{email}/confirm-email'
*/
const confirmEmailForm = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: confirmEmail.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::confirmEmail
* @see app/Http/Controllers/Admin/StudentsController.php:66
* @route '/coach/students/{email}/confirm-email'
*/
confirmEmailForm.post = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: confirmEmail.url(args, options),
    method: 'post',
})

confirmEmail.form = confirmEmailForm

const students = {
    show: Object.assign(show, show),
    update: Object.assign(update, update),
    notes: Object.assign(notes, notes),
    confirmEmail: Object.assign(confirmEmail, confirmEmail),
}

export default students