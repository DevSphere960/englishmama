import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\CheckoutController::check
* @see app/Http/Controllers/CheckoutController.php:103
* @route '/api/coupons/check'
*/
export const check = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: check.url(options),
    method: 'post',
})

check.definition = {
    methods: ["post"],
    url: '/api/coupons/check',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CheckoutController::check
* @see app/Http/Controllers/CheckoutController.php:103
* @route '/api/coupons/check'
*/
check.url = (options?: RouteQueryOptions) => {
    return check.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CheckoutController::check
* @see app/Http/Controllers/CheckoutController.php:103
* @route '/api/coupons/check'
*/
check.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: check.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\CheckoutController::check
* @see app/Http/Controllers/CheckoutController.php:103
* @route '/api/coupons/check'
*/
const checkForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: check.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\CheckoutController::check
* @see app/Http/Controllers/CheckoutController.php:103
* @route '/api/coupons/check'
*/
checkForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: check.url(options),
    method: 'post',
})

check.form = checkForm

const coupons = {
    check: Object.assign(check, check),
}

export default coupons