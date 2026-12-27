import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\CalendarController::update
* @see app/Http/Controllers/Admin/CalendarController.php:292
* @route '/coach/calendar/time-off/{blocked}'
*/
export const update = (args: { blocked: number | { id: number } } | [blocked: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/coach/calendar/time-off/{blocked}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\CalendarController::update
* @see app/Http/Controllers/Admin/CalendarController.php:292
* @route '/coach/calendar/time-off/{blocked}'
*/
update.url = (args: { blocked: number | { id: number } } | [blocked: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { blocked: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { blocked: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            blocked: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        blocked: typeof args.blocked === 'object'
        ? args.blocked.id
        : args.blocked,
    }

    return update.definition.url
            .replace('{blocked}', parsedArgs.blocked.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CalendarController::update
* @see app/Http/Controllers/Admin/CalendarController.php:292
* @route '/coach/calendar/time-off/{blocked}'
*/
update.put = (args: { blocked: number | { id: number } } | [blocked: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::update
* @see app/Http/Controllers/Admin/CalendarController.php:292
* @route '/coach/calendar/time-off/{blocked}'
*/
const updateForm = (args: { blocked: number | { id: number } } | [blocked: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::update
* @see app/Http/Controllers/Admin/CalendarController.php:292
* @route '/coach/calendar/time-off/{blocked}'
*/
updateForm.put = (args: { blocked: number | { id: number } } | [blocked: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update.form = updateForm

const block = {
    update: Object.assign(update, update),
}

export default block