import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\CheckoutController::create
* @see app/Http/Controllers/CheckoutController.php:148
* @route '/api/checkout/paypal/create'
*/
export const create = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: create.url(options),
    method: 'post',
})

create.definition = {
    methods: ["post"],
    url: '/api/checkout/paypal/create',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CheckoutController::create
* @see app/Http/Controllers/CheckoutController.php:148
* @route '/api/checkout/paypal/create'
*/
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CheckoutController::create
* @see app/Http/Controllers/CheckoutController.php:148
* @route '/api/checkout/paypal/create'
*/
create.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: create.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\CheckoutController::create
* @see app/Http/Controllers/CheckoutController.php:148
* @route '/api/checkout/paypal/create'
*/
const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: create.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\CheckoutController::create
* @see app/Http/Controllers/CheckoutController.php:148
* @route '/api/checkout/paypal/create'
*/
createForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: create.url(options),
    method: 'post',
})

create.form = createForm

/**
* @see \App\Http\Controllers\CheckoutController::capture
* @see app/Http/Controllers/CheckoutController.php:264
* @route '/api/checkout/paypal/capture'
*/
export const capture = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: capture.url(options),
    method: 'post',
})

capture.definition = {
    methods: ["post"],
    url: '/api/checkout/paypal/capture',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CheckoutController::capture
* @see app/Http/Controllers/CheckoutController.php:264
* @route '/api/checkout/paypal/capture'
*/
capture.url = (options?: RouteQueryOptions) => {
    return capture.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CheckoutController::capture
* @see app/Http/Controllers/CheckoutController.php:264
* @route '/api/checkout/paypal/capture'
*/
capture.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: capture.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\CheckoutController::capture
* @see app/Http/Controllers/CheckoutController.php:264
* @route '/api/checkout/paypal/capture'
*/
const captureForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: capture.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\CheckoutController::capture
* @see app/Http/Controllers/CheckoutController.php:264
* @route '/api/checkout/paypal/capture'
*/
captureForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: capture.url(options),
    method: 'post',
})

capture.form = captureForm

const paypal = {
    create: Object.assign(create, create),
    capture: Object.assign(capture, capture),
}

export default paypal