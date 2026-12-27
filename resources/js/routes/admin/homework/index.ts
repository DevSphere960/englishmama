import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\HomeworkController::store
* @see app/Http/Controllers/Admin/HomeworkController.php:34
* @route '/coach/homework'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/coach/homework',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\HomeworkController::store
* @see app/Http/Controllers/Admin/HomeworkController.php:34
* @route '/coach/homework'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\HomeworkController::store
* @see app/Http/Controllers/Admin/HomeworkController.php:34
* @route '/coach/homework'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::store
* @see app/Http/Controllers/Admin/HomeworkController.php:34
* @route '/coach/homework'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::store
* @see app/Http/Controllers/Admin/HomeworkController.php:34
* @route '/coach/homework'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Admin\HomeworkController::update
* @see app/Http/Controllers/Admin/HomeworkController.php:65
* @route '/coach/homework/{homework}'
*/
export const update = (args: { homework: number | { id: number } } | [homework: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

update.definition = {
    methods: ["post"],
    url: '/coach/homework/{homework}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\HomeworkController::update
* @see app/Http/Controllers/Admin/HomeworkController.php:65
* @route '/coach/homework/{homework}'
*/
update.url = (args: { homework: number | { id: number } } | [homework: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { homework: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { homework: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            homework: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        homework: typeof args.homework === 'object'
        ? args.homework.id
        : args.homework,
    }

    return update.definition.url
            .replace('{homework}', parsedArgs.homework.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\HomeworkController::update
* @see app/Http/Controllers/Admin/HomeworkController.php:65
* @route '/coach/homework/{homework}'
*/
update.post = (args: { homework: number | { id: number } } | [homework: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::update
* @see app/Http/Controllers/Admin/HomeworkController.php:65
* @route '/coach/homework/{homework}'
*/
const updateForm = (args: { homework: number | { id: number } } | [homework: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::update
* @see app/Http/Controllers/Admin/HomeworkController.php:65
* @route '/coach/homework/{homework}'
*/
updateForm.post = (args: { homework: number | { id: number } } | [homework: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, options),
    method: 'post',
})

update.form = updateForm

/**
* @see \App\Http\Controllers\Admin\HomeworkController::deleteMethod
* @see app/Http/Controllers/Admin/HomeworkController.php:75
* @route '/coach/homework/{homework}'
*/
export const deleteMethod = (args: { homework: number | { id: number } } | [homework: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteMethod.url(args, options),
    method: 'delete',
})

deleteMethod.definition = {
    methods: ["delete"],
    url: '/coach/homework/{homework}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Admin\HomeworkController::deleteMethod
* @see app/Http/Controllers/Admin/HomeworkController.php:75
* @route '/coach/homework/{homework}'
*/
deleteMethod.url = (args: { homework: number | { id: number } } | [homework: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { homework: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { homework: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            homework: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        homework: typeof args.homework === 'object'
        ? args.homework.id
        : args.homework,
    }

    return deleteMethod.definition.url
            .replace('{homework}', parsedArgs.homework.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\HomeworkController::deleteMethod
* @see app/Http/Controllers/Admin/HomeworkController.php:75
* @route '/coach/homework/{homework}'
*/
deleteMethod.delete = (args: { homework: number | { id: number } } | [homework: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteMethod.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::deleteMethod
* @see app/Http/Controllers/Admin/HomeworkController.php:75
* @route '/coach/homework/{homework}'
*/
const deleteMethodForm = (args: { homework: number | { id: number } } | [homework: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteMethod.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::deleteMethod
* @see app/Http/Controllers/Admin/HomeworkController.php:75
* @route '/coach/homework/{homework}'
*/
deleteMethodForm.delete = (args: { homework: number | { id: number } } | [homework: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteMethod.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

deleteMethod.form = deleteMethodForm

/**
* @see \App\Http\Controllers\Admin\HomeworkController::file
* @see app/Http/Controllers/Admin/HomeworkController.php:106
* @route '/coach/homework/{homework}/file'
*/
export const file = (args: { homework: number | { id: number } } | [homework: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: file.url(args, options),
    method: 'get',
})

file.definition = {
    methods: ["get","head"],
    url: '/coach/homework/{homework}/file',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\HomeworkController::file
* @see app/Http/Controllers/Admin/HomeworkController.php:106
* @route '/coach/homework/{homework}/file'
*/
file.url = (args: { homework: number | { id: number } } | [homework: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { homework: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { homework: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            homework: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        homework: typeof args.homework === 'object'
        ? args.homework.id
        : args.homework,
    }

    return file.definition.url
            .replace('{homework}', parsedArgs.homework.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\HomeworkController::file
* @see app/Http/Controllers/Admin/HomeworkController.php:106
* @route '/coach/homework/{homework}/file'
*/
file.get = (args: { homework: number | { id: number } } | [homework: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: file.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::file
* @see app/Http/Controllers/Admin/HomeworkController.php:106
* @route '/coach/homework/{homework}/file'
*/
file.head = (args: { homework: number | { id: number } } | [homework: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: file.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::file
* @see app/Http/Controllers/Admin/HomeworkController.php:106
* @route '/coach/homework/{homework}/file'
*/
const fileForm = (args: { homework: number | { id: number } } | [homework: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: file.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::file
* @see app/Http/Controllers/Admin/HomeworkController.php:106
* @route '/coach/homework/{homework}/file'
*/
fileForm.get = (args: { homework: number | { id: number } } | [homework: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: file.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::file
* @see app/Http/Controllers/Admin/HomeworkController.php:106
* @route '/coach/homework/{homework}/file'
*/
fileForm.head = (args: { homework: number | { id: number } } | [homework: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: file.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

file.form = fileForm

/**
* @see \App\Http\Controllers\Admin\HomeworkController::review
* @see app/Http/Controllers/Admin/HomeworkController.php:85
* @route '/coach/homework-answers/{answer}'
*/
export const review = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: review.url(args, options),
    method: 'put',
})

review.definition = {
    methods: ["put"],
    url: '/coach/homework-answers/{answer}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\HomeworkController::review
* @see app/Http/Controllers/Admin/HomeworkController.php:85
* @route '/coach/homework-answers/{answer}'
*/
review.url = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { answer: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { answer: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            answer: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        answer: typeof args.answer === 'object'
        ? args.answer.id
        : args.answer,
    }

    return review.definition.url
            .replace('{answer}', parsedArgs.answer.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\HomeworkController::review
* @see app/Http/Controllers/Admin/HomeworkController.php:85
* @route '/coach/homework-answers/{answer}'
*/
review.put = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: review.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::review
* @see app/Http/Controllers/Admin/HomeworkController.php:85
* @route '/coach/homework-answers/{answer}'
*/
const reviewForm = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: review.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::review
* @see app/Http/Controllers/Admin/HomeworkController.php:85
* @route '/coach/homework-answers/{answer}'
*/
reviewForm.put = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: review.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

review.form = reviewForm

/**
* @see \App\Http\Controllers\Admin\HomeworkController::answerFile
* @see app/Http/Controllers/Admin/HomeworkController.php:111
* @route '/coach/homework-answers/{answer}/file'
*/
export const answerFile = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: answerFile.url(args, options),
    method: 'get',
})

answerFile.definition = {
    methods: ["get","head"],
    url: '/coach/homework-answers/{answer}/file',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\HomeworkController::answerFile
* @see app/Http/Controllers/Admin/HomeworkController.php:111
* @route '/coach/homework-answers/{answer}/file'
*/
answerFile.url = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { answer: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { answer: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            answer: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        answer: typeof args.answer === 'object'
        ? args.answer.id
        : args.answer,
    }

    return answerFile.definition.url
            .replace('{answer}', parsedArgs.answer.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\HomeworkController::answerFile
* @see app/Http/Controllers/Admin/HomeworkController.php:111
* @route '/coach/homework-answers/{answer}/file'
*/
answerFile.get = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: answerFile.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::answerFile
* @see app/Http/Controllers/Admin/HomeworkController.php:111
* @route '/coach/homework-answers/{answer}/file'
*/
answerFile.head = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: answerFile.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::answerFile
* @see app/Http/Controllers/Admin/HomeworkController.php:111
* @route '/coach/homework-answers/{answer}/file'
*/
const answerFileForm = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: answerFile.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::answerFile
* @see app/Http/Controllers/Admin/HomeworkController.php:111
* @route '/coach/homework-answers/{answer}/file'
*/
answerFileForm.get = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: answerFile.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::answerFile
* @see app/Http/Controllers/Admin/HomeworkController.php:111
* @route '/coach/homework-answers/{answer}/file'
*/
answerFileForm.head = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: answerFile.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

answerFile.form = answerFileForm

const homework = {
    store: Object.assign(store, store),
    update: Object.assign(update, update),
    delete: Object.assign(deleteMethod, deleteMethod),
    file: Object.assign(file, file),
    review: Object.assign(review, review),
    answerFile: Object.assign(answerFile, answerFile),
}

export default homework