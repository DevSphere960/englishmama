import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\CheckoutController::paypalCreate
* @see app/Http/Controllers/CheckoutController.php:150
* @route '/api/checkout/paypal/create'
*/
export const paypalCreate = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: paypalCreate.url(options),
    method: 'post',
})

paypalCreate.definition = {
    methods: ["post"],
    url: '/api/checkout/paypal/create',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CheckoutController::paypalCreate
* @see app/Http/Controllers/CheckoutController.php:150
* @route '/api/checkout/paypal/create'
*/
paypalCreate.url = (options?: RouteQueryOptions) => {
    return paypalCreate.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CheckoutController::paypalCreate
* @see app/Http/Controllers/CheckoutController.php:150
* @route '/api/checkout/paypal/create'
*/
paypalCreate.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: paypalCreate.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\CheckoutController::paypalCreate
* @see app/Http/Controllers/CheckoutController.php:150
* @route '/api/checkout/paypal/create'
*/
const paypalCreateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: paypalCreate.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\CheckoutController::paypalCreate
* @see app/Http/Controllers/CheckoutController.php:150
* @route '/api/checkout/paypal/create'
*/
paypalCreateForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: paypalCreate.url(options),
    method: 'post',
})

paypalCreate.form = paypalCreateForm

/**
* @see \App\Http\Controllers\CheckoutController::paypalCapture
* @see app/Http/Controllers/CheckoutController.php:269
* @route '/api/checkout/paypal/capture'
*/
export const paypalCapture = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: paypalCapture.url(options),
    method: 'post',
})

paypalCapture.definition = {
    methods: ["post"],
    url: '/api/checkout/paypal/capture',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CheckoutController::paypalCapture
* @see app/Http/Controllers/CheckoutController.php:269
* @route '/api/checkout/paypal/capture'
*/
paypalCapture.url = (options?: RouteQueryOptions) => {
    return paypalCapture.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CheckoutController::paypalCapture
* @see app/Http/Controllers/CheckoutController.php:269
* @route '/api/checkout/paypal/capture'
*/
paypalCapture.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: paypalCapture.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\CheckoutController::paypalCapture
* @see app/Http/Controllers/CheckoutController.php:269
* @route '/api/checkout/paypal/capture'
*/
const paypalCaptureForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: paypalCapture.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\CheckoutController::paypalCapture
* @see app/Http/Controllers/CheckoutController.php:269
* @route '/api/checkout/paypal/capture'
*/
paypalCaptureForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: paypalCapture.url(options),
    method: 'post',
})

paypalCapture.form = paypalCaptureForm

/**
* @see \App\Http\Controllers\CheckoutController::checkCoupon
* @see app/Http/Controllers/CheckoutController.php:104
* @route '/api/coupons/check'
*/
export const checkCoupon = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: checkCoupon.url(options),
    method: 'post',
})

checkCoupon.definition = {
    methods: ["post"],
    url: '/api/coupons/check',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CheckoutController::checkCoupon
* @see app/Http/Controllers/CheckoutController.php:104
* @route '/api/coupons/check'
*/
checkCoupon.url = (options?: RouteQueryOptions) => {
    return checkCoupon.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CheckoutController::checkCoupon
* @see app/Http/Controllers/CheckoutController.php:104
* @route '/api/coupons/check'
*/
checkCoupon.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: checkCoupon.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\CheckoutController::checkCoupon
* @see app/Http/Controllers/CheckoutController.php:104
* @route '/api/coupons/check'
*/
const checkCouponForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: checkCoupon.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\CheckoutController::checkCoupon
* @see app/Http/Controllers/CheckoutController.php:104
* @route '/api/coupons/check'
*/
checkCouponForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: checkCoupon.url(options),
    method: 'post',
})

checkCoupon.form = checkCouponForm

/**
* @see \App\Http\Controllers\CheckoutController::stripeCheckout
* @see app/Http/Controllers/CheckoutController.php:379
* @route '/api/checkout/stripe'
*/
export const stripeCheckout = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: stripeCheckout.url(options),
    method: 'post',
})

stripeCheckout.definition = {
    methods: ["post"],
    url: '/api/checkout/stripe',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CheckoutController::stripeCheckout
* @see app/Http/Controllers/CheckoutController.php:379
* @route '/api/checkout/stripe'
*/
stripeCheckout.url = (options?: RouteQueryOptions) => {
    return stripeCheckout.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CheckoutController::stripeCheckout
* @see app/Http/Controllers/CheckoutController.php:379
* @route '/api/checkout/stripe'
*/
stripeCheckout.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: stripeCheckout.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\CheckoutController::stripeCheckout
* @see app/Http/Controllers/CheckoutController.php:379
* @route '/api/checkout/stripe'
*/
const stripeCheckoutForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: stripeCheckout.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\CheckoutController::stripeCheckout
* @see app/Http/Controllers/CheckoutController.php:379
* @route '/api/checkout/stripe'
*/
stripeCheckoutForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: stripeCheckout.url(options),
    method: 'post',
})

stripeCheckout.form = stripeCheckoutForm

const CheckoutController = { paypalCreate, paypalCapture, checkCoupon, stripeCheckout }

export default CheckoutController