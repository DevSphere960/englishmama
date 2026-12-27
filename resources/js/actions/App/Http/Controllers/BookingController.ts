import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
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
* @see \App\Http\Controllers\BookingController::availableSlots
* @see app/Http/Controllers/BookingController.php:55
* @route '/api/booking/available-slots'
*/
export const availableSlots = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: availableSlots.url(options),
    method: 'get',
})

availableSlots.definition = {
    methods: ["get","head"],
    url: '/api/booking/available-slots',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\BookingController::availableSlots
* @see app/Http/Controllers/BookingController.php:55
* @route '/api/booking/available-slots'
*/
availableSlots.url = (options?: RouteQueryOptions) => {
    return availableSlots.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\BookingController::availableSlots
* @see app/Http/Controllers/BookingController.php:55
* @route '/api/booking/available-slots'
*/
availableSlots.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: availableSlots.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BookingController::availableSlots
* @see app/Http/Controllers/BookingController.php:55
* @route '/api/booking/available-slots'
*/
availableSlots.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: availableSlots.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\BookingController::availableSlots
* @see app/Http/Controllers/BookingController.php:55
* @route '/api/booking/available-slots'
*/
const availableSlotsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: availableSlots.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BookingController::availableSlots
* @see app/Http/Controllers/BookingController.php:55
* @route '/api/booking/available-slots'
*/
availableSlotsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: availableSlots.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\BookingController::availableSlots
* @see app/Http/Controllers/BookingController.php:55
* @route '/api/booking/available-slots'
*/
availableSlotsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: availableSlots.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

availableSlots.form = availableSlotsForm

const BookingController = { store, availableSlots }

export default BookingController