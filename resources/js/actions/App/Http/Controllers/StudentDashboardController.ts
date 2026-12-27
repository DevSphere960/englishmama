import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StudentDashboardController::index
* @see app/Http/Controllers/StudentDashboardController.php:24
* @route '/student'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/student',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StudentDashboardController::index
* @see app/Http/Controllers/StudentDashboardController.php:24
* @route '/student'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentDashboardController::index
* @see app/Http/Controllers/StudentDashboardController.php:24
* @route '/student'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentDashboardController::index
* @see app/Http/Controllers/StudentDashboardController.php:24
* @route '/student'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StudentDashboardController::index
* @see app/Http/Controllers/StudentDashboardController.php:24
* @route '/student'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentDashboardController::index
* @see app/Http/Controllers/StudentDashboardController.php:24
* @route '/student'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentDashboardController::index
* @see app/Http/Controllers/StudentDashboardController.php:24
* @route '/student'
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
* @see \App\Http\Controllers\StudentDashboardController::markRead
* @see app/Http/Controllers/StudentDashboardController.php:99
* @route '/student/messages/{recipient}/read'
*/
export const markRead = (args: { recipient: number | { id: number } } | [recipient: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: markRead.url(args, options),
    method: 'post',
})

markRead.definition = {
    methods: ["post"],
    url: '/student/messages/{recipient}/read',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentDashboardController::markRead
* @see app/Http/Controllers/StudentDashboardController.php:99
* @route '/student/messages/{recipient}/read'
*/
markRead.url = (args: { recipient: number | { id: number } } | [recipient: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { recipient: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { recipient: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            recipient: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        recipient: typeof args.recipient === 'object'
        ? args.recipient.id
        : args.recipient,
    }

    return markRead.definition.url
            .replace('{recipient}', parsedArgs.recipient.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentDashboardController::markRead
* @see app/Http/Controllers/StudentDashboardController.php:99
* @route '/student/messages/{recipient}/read'
*/
markRead.post = (args: { recipient: number | { id: number } } | [recipient: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: markRead.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentDashboardController::markRead
* @see app/Http/Controllers/StudentDashboardController.php:99
* @route '/student/messages/{recipient}/read'
*/
const markReadForm = (args: { recipient: number | { id: number } } | [recipient: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: markRead.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentDashboardController::markRead
* @see app/Http/Controllers/StudentDashboardController.php:99
* @route '/student/messages/{recipient}/read'
*/
markReadForm.post = (args: { recipient: number | { id: number } } | [recipient: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: markRead.url(args, options),
    method: 'post',
})

markRead.form = markReadForm

const StudentDashboardController = { index, markRead }

export default StudentDashboardController