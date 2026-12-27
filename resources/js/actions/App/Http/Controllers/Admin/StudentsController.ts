import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\StudentsController::index
* @see app/Http/Controllers/Admin/StudentsController.php:21
* @route '/coach/students'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/coach/students',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\StudentsController::index
* @see app/Http/Controllers/Admin/StudentsController.php:21
* @route '/coach/students'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\StudentsController::index
* @see app/Http/Controllers/Admin/StudentsController.php:21
* @route '/coach/students'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::index
* @see app/Http/Controllers/Admin/StudentsController.php:21
* @route '/coach/students'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::index
* @see app/Http/Controllers/Admin/StudentsController.php:21
* @route '/coach/students'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::index
* @see app/Http/Controllers/Admin/StudentsController.php:21
* @route '/coach/students'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::index
* @see app/Http/Controllers/Admin/StudentsController.php:21
* @route '/coach/students'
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
* @see \App\Http\Controllers\Admin\StudentsController::storeNote
* @see app/Http/Controllers/Admin/StudentsController.php:74
* @route '/coach/students/{email}/notes'
*/
export const storeNote = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeNote.url(args, options),
    method: 'post',
})

storeNote.definition = {
    methods: ["post"],
    url: '/coach/students/{email}/notes',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\StudentsController::storeNote
* @see app/Http/Controllers/Admin/StudentsController.php:74
* @route '/coach/students/{email}/notes'
*/
storeNote.url = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return storeNote.definition.url
            .replace('{email}', parsedArgs.email.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\StudentsController::storeNote
* @see app/Http/Controllers/Admin/StudentsController.php:74
* @route '/coach/students/{email}/notes'
*/
storeNote.post = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeNote.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::storeNote
* @see app/Http/Controllers/Admin/StudentsController.php:74
* @route '/coach/students/{email}/notes'
*/
const storeNoteForm = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeNote.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::storeNote
* @see app/Http/Controllers/Admin/StudentsController.php:74
* @route '/coach/students/{email}/notes'
*/
storeNoteForm.post = (args: { email: string | number } | [email: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: storeNote.url(args, options),
    method: 'post',
})

storeNote.form = storeNoteForm

/**
* @see \App\Http\Controllers\Admin\StudentsController::deleteNote
* @see app/Http/Controllers/Admin/StudentsController.php:89
* @route '/coach/notes/{note}'
*/
export const deleteNote = (args: { note: number | { id: number } } | [note: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteNote.url(args, options),
    method: 'delete',
})

deleteNote.definition = {
    methods: ["delete"],
    url: '/coach/notes/{note}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Admin\StudentsController::deleteNote
* @see app/Http/Controllers/Admin/StudentsController.php:89
* @route '/coach/notes/{note}'
*/
deleteNote.url = (args: { note: number | { id: number } } | [note: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { note: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { note: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            note: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        note: typeof args.note === 'object'
        ? args.note.id
        : args.note,
    }

    return deleteNote.definition.url
            .replace('{note}', parsedArgs.note.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\StudentsController::deleteNote
* @see app/Http/Controllers/Admin/StudentsController.php:89
* @route '/coach/notes/{note}'
*/
deleteNote.delete = (args: { note: number | { id: number } } | [note: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteNote.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::deleteNote
* @see app/Http/Controllers/Admin/StudentsController.php:89
* @route '/coach/notes/{note}'
*/
const deleteNoteForm = (args: { note: number | { id: number } } | [note: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteNote.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::deleteNote
* @see app/Http/Controllers/Admin/StudentsController.php:89
* @route '/coach/notes/{note}'
*/
deleteNoteForm.delete = (args: { note: number | { id: number } } | [note: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteNote.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

deleteNote.form = deleteNoteForm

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

const StudentsController = { index, show, update, storeNote, deleteNote, confirmEmail }

export default StudentsController