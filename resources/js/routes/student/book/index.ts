import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StudentSpaceController::store
* @see app/Http/Controllers/StudentSpaceController.php:144
* @route '/student/book'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/student/book',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentSpaceController::store
* @see app/Http/Controllers/StudentSpaceController.php:144
* @route '/student/book'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentSpaceController::store
* @see app/Http/Controllers/StudentSpaceController.php:144
* @route '/student/book'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::store
* @see app/Http/Controllers/StudentSpaceController.php:144
* @route '/student/book'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::store
* @see app/Http/Controllers/StudentSpaceController.php:144
* @route '/student/book'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

const book = {
    store: Object.assign(store, store),
}

export default book