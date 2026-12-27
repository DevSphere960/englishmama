import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StudentHomeworkController::store
* @see app/Http/Controllers/StudentHomeworkController.php:72
* @route '/student/chat'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/student/chat',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentHomeworkController::store
* @see app/Http/Controllers/StudentHomeworkController.php:72
* @route '/student/chat'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentHomeworkController::store
* @see app/Http/Controllers/StudentHomeworkController.php:72
* @route '/student/chat'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::store
* @see app/Http/Controllers/StudentHomeworkController.php:72
* @route '/student/chat'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::store
* @see app/Http/Controllers/StudentHomeworkController.php:72
* @route '/student/chat'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\StudentHomeworkController::read
* @see app/Http/Controllers/StudentHomeworkController.php:81
* @route '/student/chat/read'
*/
export const read = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: read.url(options),
    method: 'post',
})

read.definition = {
    methods: ["post"],
    url: '/student/chat/read',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentHomeworkController::read
* @see app/Http/Controllers/StudentHomeworkController.php:81
* @route '/student/chat/read'
*/
read.url = (options?: RouteQueryOptions) => {
    return read.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentHomeworkController::read
* @see app/Http/Controllers/StudentHomeworkController.php:81
* @route '/student/chat/read'
*/
read.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: read.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::read
* @see app/Http/Controllers/StudentHomeworkController.php:81
* @route '/student/chat/read'
*/
const readForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: read.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::read
* @see app/Http/Controllers/StudentHomeworkController.php:81
* @route '/student/chat/read'
*/
readForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: read.url(options),
    method: 'post',
})

read.form = readForm

const chat = {
    store: Object.assign(store, store),
    read: Object.assign(read, read),
}

export default chat