import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\BookingController::store
* @see app/Http/Controllers/BookingController.php:13
* @route '/api/booking'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/api/booking',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\BookingController::store
* @see app/Http/Controllers/BookingController.php:13
* @route '/api/booking'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\BookingController::store
* @see app/Http/Controllers/BookingController.php:13
* @route '/api/booking'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\BookingController::store
* @see app/Http/Controllers/BookingController.php:13
* @route '/api/booking'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\BookingController::store
* @see app/Http/Controllers/BookingController.php:13
* @route '/api/booking'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\BookingController::slots
* @see app/Http/Controllers/BookingController.php:55
* @route '/api/booking/available-slots'
*/
export const slots = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: slots.url(options),
    method: 'get',
})

slots.definition = {
    methods: ["get","head"],
    url: '/api/booking/available-slots',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BookingController::slots
* @see app/Http/Controllers/BookingController.php:55
* @route '/api/booking/available-slots'
*/
slots.url = (options?: RouteQueryOptions) => {
    return slots.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\BookingController::slots
* @see app/Http/Controllers/BookingController.php:55
* @route '/api/booking/available-slots'
*/
slots.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: slots.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BookingController::slots
* @see app/Http/Controllers/BookingController.php:55
* @route '/api/booking/available-slots'
*/
slots.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: slots.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BookingController::slots
* @see app/Http/Controllers/BookingController.php:55
* @route '/api/booking/available-slots'
*/
const slotsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: slots.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BookingController::slots
* @see app/Http/Controllers/BookingController.php:55
* @route '/api/booking/available-slots'
*/
slotsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: slots.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BookingController::slots
* @see app/Http/Controllers/BookingController.php:55
* @route '/api/booking/available-slots'
*/
slotsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: slots.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

slots.form = slotsForm

const booking = {
    store: Object.assign(store, store),
    slots: Object.assign(slots, slots),
}

export default booking