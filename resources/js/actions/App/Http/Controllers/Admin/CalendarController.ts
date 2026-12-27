import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\CalendarController::index
* @see app/Http/Controllers/Admin/CalendarController.php:22
* @route '/coach/calendar'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/coach/calendar',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\CalendarController::index
* @see app/Http/Controllers/Admin/CalendarController.php:22
* @route '/coach/calendar'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CalendarController::index
* @see app/Http/Controllers/Admin/CalendarController.php:22
* @route '/coach/calendar'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::index
* @see app/Http/Controllers/Admin/CalendarController.php:22
* @route '/coach/calendar'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::index
* @see app/Http/Controllers/Admin/CalendarController.php:22
* @route '/coach/calendar'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::index
* @see app/Http/Controllers/Admin/CalendarController.php:22
* @route '/coach/calendar'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::index
* @see app/Http/Controllers/Admin/CalendarController.php:22
* @route '/coach/calendar'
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
* @see \App\Http\Controllers\Admin\CalendarController::updateWeekly
* @see app/Http/Controllers/Admin/CalendarController.php:224
* @route '/coach/calendar/availability'
*/
export const updateWeekly = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateWeekly.url(options),
    method: 'put',
})

updateWeekly.definition = {
    methods: ["put"],
    url: '/coach/calendar/availability',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\CalendarController::updateWeekly
* @see app/Http/Controllers/Admin/CalendarController.php:224
* @route '/coach/calendar/availability'
*/
updateWeekly.url = (options?: RouteQueryOptions) => {
    return updateWeekly.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CalendarController::updateWeekly
* @see app/Http/Controllers/Admin/CalendarController.php:224
* @route '/coach/calendar/availability'
*/
updateWeekly.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateWeekly.url(options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::updateWeekly
* @see app/Http/Controllers/Admin/CalendarController.php:224
* @route '/coach/calendar/availability'
*/
const updateWeeklyForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateWeekly.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::updateWeekly
* @see app/Http/Controllers/Admin/CalendarController.php:224
* @route '/coach/calendar/availability'
*/
updateWeeklyForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateWeekly.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

updateWeekly.form = updateWeeklyForm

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
* @see \App\Http\Controllers\Admin\CalendarController::saveNote
* @see app/Http/Controllers/Admin/CalendarController.php:266
* @route '/coach/calendar/notes'
*/
export const saveNote = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: saveNote.url(options),
    method: 'put',
})

saveNote.definition = {
    methods: ["put"],
    url: '/coach/calendar/notes',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\CalendarController::saveNote
* @see app/Http/Controllers/Admin/CalendarController.php:266
* @route '/coach/calendar/notes'
*/
saveNote.url = (options?: RouteQueryOptions) => {
    return saveNote.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CalendarController::saveNote
* @see app/Http/Controllers/Admin/CalendarController.php:266
* @route '/coach/calendar/notes'
*/
saveNote.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: saveNote.url(options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::saveNote
* @see app/Http/Controllers/Admin/CalendarController.php:266
* @route '/coach/calendar/notes'
*/
const saveNoteForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: saveNote.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::saveNote
* @see app/Http/Controllers/Admin/CalendarController.php:266
* @route '/coach/calendar/notes'
*/
saveNoteForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: saveNote.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

saveNote.form = saveNoteForm

/**
* @see \App\Http\Controllers\Admin\CalendarController::updateBlock
* @see app/Http/Controllers/Admin/CalendarController.php:292
* @route '/coach/calendar/time-off/{blocked}'
*/
export const updateBlock = (args: { blocked: number | { id: number } } | [blocked: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateBlock.url(args, options),
    method: 'put',
})

updateBlock.definition = {
    methods: ["put"],
    url: '/coach/calendar/time-off/{blocked}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\CalendarController::updateBlock
* @see app/Http/Controllers/Admin/CalendarController.php:292
* @route '/coach/calendar/time-off/{blocked}'
*/
updateBlock.url = (args: { blocked: number | { id: number } } | [blocked: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return updateBlock.definition.url
            .replace('{blocked}', parsedArgs.blocked.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CalendarController::updateBlock
* @see app/Http/Controllers/Admin/CalendarController.php:292
* @route '/coach/calendar/time-off/{blocked}'
*/
updateBlock.put = (args: { blocked: number | { id: number } } | [blocked: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateBlock.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::updateBlock
* @see app/Http/Controllers/Admin/CalendarController.php:292
* @route '/coach/calendar/time-off/{blocked}'
*/
const updateBlockForm = (args: { blocked: number | { id: number } } | [blocked: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateBlock.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::updateBlock
* @see app/Http/Controllers/Admin/CalendarController.php:292
* @route '/coach/calendar/time-off/{blocked}'
*/
updateBlockForm.put = (args: { blocked: number | { id: number } } | [blocked: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateBlock.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

updateBlock.form = updateBlockForm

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

const CalendarController = { index, store, update, restore, updateWeekly, block, saveNote, updateBlock, unblock }

export default CalendarController