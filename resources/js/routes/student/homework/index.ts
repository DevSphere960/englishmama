import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StudentHomeworkController::submit
* @see app/Http/Controllers/StudentHomeworkController.php:31
* @route '/student/homework/{answer}'
*/
export const submit = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submit.url(args, options),
    method: 'post',
})

submit.definition = {
    methods: ["post"],
    url: '/student/homework/{answer}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentHomeworkController::submit
* @see app/Http/Controllers/StudentHomeworkController.php:31
* @route '/student/homework/{answer}'
*/
submit.url = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return submit.definition.url
            .replace('{answer}', parsedArgs.answer.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentHomeworkController::submit
* @see app/Http/Controllers/StudentHomeworkController.php:31
* @route '/student/homework/{answer}'
*/
submit.post = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: submit.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::submit
* @see app/Http/Controllers/StudentHomeworkController.php:31
* @route '/student/homework/{answer}'
*/
const submitForm = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: submit.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::submit
* @see app/Http/Controllers/StudentHomeworkController.php:31
* @route '/student/homework/{answer}'
*/
submitForm.post = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: submit.url(args, options),
    method: 'post',
})

submit.form = submitForm

/**
* @see \App\Http\Controllers\StudentHomeworkController::file
* @see app/Http/Controllers/StudentHomeworkController.php:58
* @route '/student/homework/{answer}/file'
*/
export const file = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: file.url(args, options),
    method: 'get',
})

file.definition = {
    methods: ["get","head"],
    url: '/student/homework/{answer}/file',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StudentHomeworkController::file
* @see app/Http/Controllers/StudentHomeworkController.php:58
* @route '/student/homework/{answer}/file'
*/
file.url = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return file.definition.url
            .replace('{answer}', parsedArgs.answer.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentHomeworkController::file
* @see app/Http/Controllers/StudentHomeworkController.php:58
* @route '/student/homework/{answer}/file'
*/
file.get = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: file.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::file
* @see app/Http/Controllers/StudentHomeworkController.php:58
* @route '/student/homework/{answer}/file'
*/
file.head = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: file.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::file
* @see app/Http/Controllers/StudentHomeworkController.php:58
* @route '/student/homework/{answer}/file'
*/
const fileForm = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: file.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::file
* @see app/Http/Controllers/StudentHomeworkController.php:58
* @route '/student/homework/{answer}/file'
*/
fileForm.get = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: file.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::file
* @see app/Http/Controllers/StudentHomeworkController.php:58
* @route '/student/homework/{answer}/file'
*/
fileForm.head = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\StudentHomeworkController::myFile
* @see app/Http/Controllers/StudentHomeworkController.php:65
* @route '/student/homework/{answer}/my-file'
*/
export const myFile = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: myFile.url(args, options),
    method: 'get',
})

myFile.definition = {
    methods: ["get","head"],
    url: '/student/homework/{answer}/my-file',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StudentHomeworkController::myFile
* @see app/Http/Controllers/StudentHomeworkController.php:65
* @route '/student/homework/{answer}/my-file'
*/
myFile.url = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return myFile.definition.url
            .replace('{answer}', parsedArgs.answer.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentHomeworkController::myFile
* @see app/Http/Controllers/StudentHomeworkController.php:65
* @route '/student/homework/{answer}/my-file'
*/
myFile.get = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: myFile.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::myFile
* @see app/Http/Controllers/StudentHomeworkController.php:65
* @route '/student/homework/{answer}/my-file'
*/
myFile.head = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: myFile.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::myFile
* @see app/Http/Controllers/StudentHomeworkController.php:65
* @route '/student/homework/{answer}/my-file'
*/
const myFileForm = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: myFile.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::myFile
* @see app/Http/Controllers/StudentHomeworkController.php:65
* @route '/student/homework/{answer}/my-file'
*/
myFileForm.get = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: myFile.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::myFile
* @see app/Http/Controllers/StudentHomeworkController.php:65
* @route '/student/homework/{answer}/my-file'
*/
myFileForm.head = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: myFile.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

myFile.form = myFileForm

const homework = {
    submit: Object.assign(submit, submit),
    file: Object.assign(file, file),
    myFile: Object.assign(myFile, myFile),
}

export default homework