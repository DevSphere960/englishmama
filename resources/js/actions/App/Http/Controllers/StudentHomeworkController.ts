import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StudentHomeworkController::chat
* @see app/Http/Controllers/StudentHomeworkController.php:72
* @route '/student/chat'
*/
export const chat = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: chat.url(options),
    method: 'post',
})

chat.definition = {
    methods: ["post"],
    url: '/student/chat',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentHomeworkController::chat
* @see app/Http/Controllers/StudentHomeworkController.php:72
* @route '/student/chat'
*/
chat.url = (options?: RouteQueryOptions) => {
    return chat.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentHomeworkController::chat
* @see app/Http/Controllers/StudentHomeworkController.php:72
* @route '/student/chat'
*/
chat.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: chat.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::chat
* @see app/Http/Controllers/StudentHomeworkController.php:72
* @route '/student/chat'
*/
const chatForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: chat.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::chat
* @see app/Http/Controllers/StudentHomeworkController.php:72
* @route '/student/chat'
*/
chatForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: chat.url(options),
    method: 'post',
})

chat.form = chatForm

/**
* @see \App\Http\Controllers\StudentHomeworkController::chatRead
* @see app/Http/Controllers/StudentHomeworkController.php:81
* @route '/student/chat/read'
*/
export const chatRead = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: chatRead.url(options),
    method: 'post',
})

chatRead.definition = {
    methods: ["post"],
    url: '/student/chat/read',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentHomeworkController::chatRead
* @see app/Http/Controllers/StudentHomeworkController.php:81
* @route '/student/chat/read'
*/
chatRead.url = (options?: RouteQueryOptions) => {
    return chatRead.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentHomeworkController::chatRead
* @see app/Http/Controllers/StudentHomeworkController.php:81
* @route '/student/chat/read'
*/
chatRead.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: chatRead.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::chatRead
* @see app/Http/Controllers/StudentHomeworkController.php:81
* @route '/student/chat/read'
*/
const chatReadForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: chatRead.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::chatRead
* @see app/Http/Controllers/StudentHomeworkController.php:81
* @route '/student/chat/read'
*/
chatReadForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: chatRead.url(options),
    method: 'post',
})

chatRead.form = chatReadForm

/**
* @see \App\Http\Controllers\StudentHomeworkController::index
* @see app/Http/Controllers/StudentHomeworkController.php:19
* @route '/student/homework'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/student/homework',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StudentHomeworkController::index
* @see app/Http/Controllers/StudentHomeworkController.php:19
* @route '/student/homework'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentHomeworkController::index
* @see app/Http/Controllers/StudentHomeworkController.php:19
* @route '/student/homework'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::index
* @see app/Http/Controllers/StudentHomeworkController.php:19
* @route '/student/homework'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::index
* @see app/Http/Controllers/StudentHomeworkController.php:19
* @route '/student/homework'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::index
* @see app/Http/Controllers/StudentHomeworkController.php:19
* @route '/student/homework'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::index
* @see app/Http/Controllers/StudentHomeworkController.php:19
* @route '/student/homework'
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
* @see \App\Http\Controllers\StudentHomeworkController::answerFile
* @see app/Http/Controllers/StudentHomeworkController.php:65
* @route '/student/homework/{answer}/my-file'
*/
export const answerFile = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: answerFile.url(args, options),
    method: 'get',
})

answerFile.definition = {
    methods: ["get","head"],
    url: '/student/homework/{answer}/my-file',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StudentHomeworkController::answerFile
* @see app/Http/Controllers/StudentHomeworkController.php:65
* @route '/student/homework/{answer}/my-file'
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
* @see \App\Http\Controllers\StudentHomeworkController::answerFile
* @see app/Http/Controllers/StudentHomeworkController.php:65
* @route '/student/homework/{answer}/my-file'
*/
answerFile.get = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: answerFile.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::answerFile
* @see app/Http/Controllers/StudentHomeworkController.php:65
* @route '/student/homework/{answer}/my-file'
*/
answerFile.head = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: answerFile.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::answerFile
* @see app/Http/Controllers/StudentHomeworkController.php:65
* @route '/student/homework/{answer}/my-file'
*/
const answerFileForm = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: answerFile.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::answerFile
* @see app/Http/Controllers/StudentHomeworkController.php:65
* @route '/student/homework/{answer}/my-file'
*/
answerFileForm.get = (args: { answer: number | { id: number } } | [answer: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: answerFile.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::answerFile
* @see app/Http/Controllers/StudentHomeworkController.php:65
* @route '/student/homework/{answer}/my-file'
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

const StudentHomeworkController = { chat, chatRead, index, submit, file, answerFile }

export default StudentHomeworkController