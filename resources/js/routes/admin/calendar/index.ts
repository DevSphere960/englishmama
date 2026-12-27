import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
import block4f66d8 from './block'
/**
* @see \App\Http\Controllers\Admin\CalendarController::store
* @see app/Http/Controllers/Admin/CalendarController.php:71
* @route '/coach/calendar/lessons'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/coach/calendar/lessons',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\CalendarController::store
* @see app/Http/Controllers/Admin/CalendarController.php:71
* @route '/coach/calendar/lessons'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CalendarController::store
* @see app/Http/Controllers/Admin/CalendarController.php:71
* @route '/coach/calendar/lessons'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::store
* @see app/Http/Controllers/Admin/CalendarController.php:71
* @route '/coach/calendar/lessons'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::store
* @see app/Http/Controllers/Admin/CalendarController.php:71
* @route '/coach/calendar/lessons'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Admin\CalendarController::update
* @see app/Http/Controllers/Admin/CalendarController.php:180
* @route '/coach/calendar/lessons/{booking}'
*/
export const update = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/coach/calendar/lessons/{booking}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\CalendarController::update
* @see app/Http/Controllers/Admin/CalendarController.php:180
* @route '/coach/calendar/lessons/{booking}'
*/
update.url = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { booking: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { booking: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            booking: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        booking: typeof args.booking === 'object'
        ? args.booking.id
        : args.booking,
    }

    return update.definition.url
            .replace('{booking}', parsedArgs.booking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CalendarController::update
* @see app/Http/Controllers/Admin/CalendarController.php:180
* @route '/coach/calendar/lessons/{booking}'
*/
update.put = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::update
* @see app/Http/Controllers/Admin/CalendarController.php:180
* @route '/coach/calendar/lessons/{booking}'
*/
const updateForm = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see app/Http/Controllers/Admin/CalendarController.php:180
* @route '/coach/calendar/lessons/{booking}'
*/
updateForm.put = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\Admin\CalendarController::restore
* @see app/Http/Controllers/Admin/CalendarController.php:140
* @route '/coach/calendar/lessons/{booking}/restore'
*/
export const restore = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: restore.url(args, options),
    method: 'post',
})

restore.definition = {
    methods: ["post"],
    url: '/coach/calendar/lessons/{booking}/restore',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\CalendarController::restore
* @see app/Http/Controllers/Admin/CalendarController.php:140
* @route '/coach/calendar/lessons/{booking}/restore'
*/
restore.url = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { booking: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { booking: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            booking: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        booking: typeof args.booking === 'object'
        ? args.booking.id
        : args.booking,
    }

    return restore.definition.url
            .replace('{booking}', parsedArgs.booking.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CalendarController::restore
* @see app/Http/Controllers/Admin/CalendarController.php:140
* @route '/coach/calendar/lessons/{booking}/restore'
*/
restore.post = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: restore.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::restore
* @see app/Http/Controllers/Admin/CalendarController.php:140
* @route '/coach/calendar/lessons/{booking}/restore'
*/
const restoreForm = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: restore.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::restore
* @see app/Http/Controllers/Admin/CalendarController.php:140
* @route '/coach/calendar/lessons/{booking}/restore'
*/
restoreForm.post = (args: { booking: number | { id: number } } | [booking: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: restore.url(args, options),
    method: 'post',
})

restore.form = restoreForm

/**
* @see \App\Http\Controllers\Admin\CalendarController::weekly
* @see app/Http/Controllers/Admin/CalendarController.php:224
* @route '/coach/calendar/availability'
*/
export const weekly = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: weekly.url(options),
    method: 'put',
})

weekly.definition = {
    methods: ["put"],
    url: '/coach/calendar/availability',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\CalendarController::weekly
* @see app/Http/Controllers/Admin/CalendarController.php:224
* @route '/coach/calendar/availability'
*/
weekly.url = (options?: RouteQueryOptions) => {
    return weekly.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CalendarController::weekly
* @see app/Http/Controllers/Admin/CalendarController.php:224
* @route '/coach/calendar/availability'
*/
weekly.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: weekly.url(options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::weekly
* @see app/Http/Controllers/Admin/CalendarController.php:224
* @route '/coach/calendar/availability'
*/
const weeklyForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: weekly.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::weekly
* @see app/Http/Controllers/Admin/CalendarController.php:224
* @route '/coach/calendar/availability'
*/
weeklyForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: weekly.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

weekly.form = weeklyForm

/**
* @see \App\Http\Controllers\Admin\CalendarController::block
* @see app/Http/Controllers/Admin/CalendarController.php:237
* @route '/coach/calendar/time-off'
*/
export const block = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: block.url(options),
    method: 'post',
})

block.definition = {
    methods: ["post"],
    url: '/coach/calendar/time-off',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\CalendarController::block
* @see app/Http/Controllers/Admin/CalendarController.php:237
* @route '/coach/calendar/time-off'
*/
block.url = (options?: RouteQueryOptions) => {
    return block.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CalendarController::block
* @see app/Http/Controllers/Admin/CalendarController.php:237
* @route '/coach/calendar/time-off'
*/
block.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: block.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::block
* @see app/Http/Controllers/Admin/CalendarController.php:237
* @route '/coach/calendar/time-off'
*/
const blockForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: block.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::block
* @see app/Http/Controllers/Admin/CalendarController.php:237
* @route '/coach/calendar/time-off'
*/
blockForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: block.url(options),
    method: 'post',
})

block.form = blockForm

/**
* @see \App\Http\Controllers\Admin\CalendarController::notes
* @see app/Http/Controllers/Admin/CalendarController.php:266
* @route '/coach/calendar/notes'
*/
export const notes = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: notes.url(options),
    method: 'put',
})

notes.definition = {
    methods: ["put"],
    url: '/coach/calendar/notes',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\CalendarController::notes
* @see app/Http/Controllers/Admin/CalendarController.php:266
* @route '/coach/calendar/notes'
*/
notes.url = (options?: RouteQueryOptions) => {
    return notes.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CalendarController::notes
* @see app/Http/Controllers/Admin/CalendarController.php:266
* @route '/coach/calendar/notes'
*/
notes.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: notes.url(options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::notes
* @see app/Http/Controllers/Admin/CalendarController.php:266
* @route '/coach/calendar/notes'
*/
const notesForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: notes.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::notes
* @see app/Http/Controllers/Admin/CalendarController.php:266
* @route '/coach/calendar/notes'
*/
notesForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: notes.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

notes.form = notesForm

/**
* @see \App\Http\Controllers\Admin\CalendarController::unblock
* @see app/Http/Controllers/Admin/CalendarController.php:301
* @route '/coach/calendar/time-off/{blocked}'
*/
export const unblock = (args: { blocked: number | { id: number } } | [blocked: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: unblock.url(args, options),
    method: 'delete',
})

unblock.definition = {
    methods: ["delete"],
    url: '/coach/calendar/time-off/{blocked}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Admin\CalendarController::unblock
* @see app/Http/Controllers/Admin/CalendarController.php:301
* @route '/coach/calendar/time-off/{blocked}'
*/
unblock.url = (args: { blocked: number | { id: number } } | [blocked: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return unblock.definition.url
            .replace('{blocked}', parsedArgs.blocked.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CalendarController::unblock
* @see app/Http/Controllers/Admin/CalendarController.php:301
* @route '/coach/calendar/time-off/{blocked}'
*/
unblock.delete = (args: { blocked: number | { id: number } } | [blocked: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: unblock.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::unblock
* @see app/Http/Controllers/Admin/CalendarController.php:301
* @route '/coach/calendar/time-off/{blocked}'
*/
const unblockForm = (args: { blocked: number | { id: number } } | [blocked: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: unblock.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::unblock
* @see app/Http/Controllers/Admin/CalendarController.php:301
* @route '/coach/calendar/time-off/{blocked}'
*/
unblockForm.delete = (args: { blocked: number | { id: number } } | [blocked: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: unblock.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

unblock.form = unblockForm

const calendar = {
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    restore: Object.assign(restore, restore),
    weekly: Object.assign(weekly, weekly),
    block: Object.assign(block, block4f66d8),
    notes: Object.assign(notes, notes),
    unblock: Object.assign(unblock, unblock),
}

export default calendar