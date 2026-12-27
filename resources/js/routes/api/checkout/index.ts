import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
import paypal from './paypal'
/**
* @see \App\Http\Controllers\CheckoutController::stripe
* @see app/Http/Controllers/CheckoutController.php:340
* @route '/api/checkout/stripe'
*/
export const stripe = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: stripe.url(options),
    method: 'post',
})

stripe.definition = {
    methods: ["post"],
    url: '/api/checkout/stripe',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CheckoutController::stripe
* @see app/Http/Controllers/CheckoutController.php:340
* @route '/api/checkout/stripe'
*/
stripe.url = (options?: RouteQueryOptions) => {
    return stripe.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CheckoutController::stripe
* @see app/Http/Controllers/CheckoutController.php:340
* @route '/api/checkout/stripe'
*/
stripe.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: stripe.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\CheckoutController::stripe
* @see app/Http/Controllers/CheckoutController.php:340
* @route '/api/checkout/stripe'
*/
const stripeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: stripe.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\CheckoutController::stripe
* @see app/Http/Controllers/CheckoutController.php:340
* @route '/api/checkout/stripe'
*/
stripeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: stripe.url(options),
    method: 'post',
})

stripe.form = stripeForm

const checkout = {
    paypal: Object.assign(paypal, paypal),
    stripe: Object.assign(stripe, stripe),
}

export default checkout