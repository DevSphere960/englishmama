import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StudentDashboardController::read
* @see app/Http/Controllers/StudentDashboardController.php:99
* @route '/student/messages/{recipient}/read'
*/
export const read = (args: { recipient: number | { id: number } } | [recipient: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: read.url(args, options),
    method: 'post',
})

read.definition = {
    methods: ["post"],
    url: '/student/messages/{recipient}/read',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentDashboardController::read
* @see app/Http/Controllers/StudentDashboardController.php:99
* @route '/student/messages/{recipient}/read'
*/
read.url = (args: { recipient: number | { id: number } } | [recipient: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return read.definition.url
            .replace('{recipient}', parsedArgs.recipient.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentDashboardController::read
* @see app/Http/Controllers/StudentDashboardController.php:99
* @route '/student/messages/{recipient}/read'
*/
read.post = (args: { recipient: number | { id: number } } | [recipient: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: read.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentDashboardController::read
* @see app/Http/Controllers/StudentDashboardController.php:99
* @route '/student/messages/{recipient}/read'
*/
const readForm = (args: { recipient: number | { id: number } } | [recipient: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: read.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentDashboardController::read
* @see app/Http/Controllers/StudentDashboardController.php:99
* @route '/student/messages/{recipient}/read'
*/
readForm.post = (args: { recipient: number | { id: number } } | [recipient: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: read.url(args, options),
    method: 'post',
})

read.form = readForm

const messages = {
    read: Object.assign(read, read),
}

export default messages