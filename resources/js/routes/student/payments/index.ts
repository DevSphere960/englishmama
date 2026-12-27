import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StudentPaymentController::store
* @see app/Http/Controllers/StudentPaymentController.php:15
* @route '/student/payments'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/student/payments',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentPaymentController::store
* @see app/Http/Controllers/StudentPaymentController.php:15
* @route '/student/payments'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentPaymentController::store
* @see app/Http/Controllers/StudentPaymentController.php:15
* @route '/student/payments'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentPaymentController::store
* @see app/Http/Controllers/StudentPaymentController.php:15
* @route '/student/payments'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentPaymentController::store
* @see app/Http/Controllers/StudentPaymentController.php:15
* @route '/student/payments'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\StudentPaymentController::invoice
* @see app/Http/Controllers/StudentPaymentController.php:50
* @route '/student/payments/{payment}/invoice'
*/
export const invoice = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: invoice.url(args, options),
    method: 'get',
})

invoice.definition = {
    methods: ["get","head"],
    url: '/student/payments/{payment}/invoice',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StudentPaymentController::invoice
* @see app/Http/Controllers/StudentPaymentController.php:50
* @route '/student/payments/{payment}/invoice'
*/
invoice.url = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { payment: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { payment: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            payment: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        payment: typeof args.payment === 'object'
        ? args.payment.id
        : args.payment,
    }

    return invoice.definition.url
            .replace('{payment}', parsedArgs.payment.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentPaymentController::invoice
* @see app/Http/Controllers/StudentPaymentController.php:50
* @route '/student/payments/{payment}/invoice'
*/
invoice.get = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: invoice.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentPaymentController::invoice
* @see app/Http/Controllers/StudentPaymentController.php:50
* @route '/student/payments/{payment}/invoice'
*/
invoice.head = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: invoice.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StudentPaymentController::invoice
* @see app/Http/Controllers/StudentPaymentController.php:50
* @route '/student/payments/{payment}/invoice'
*/
const invoiceForm = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: invoice.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentPaymentController::invoice
* @see app/Http/Controllers/StudentPaymentController.php:50
* @route '/student/payments/{payment}/invoice'
*/
invoiceForm.get = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: invoice.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentPaymentController::invoice
* @see app/Http/Controllers/StudentPaymentController.php:50
* @route '/student/payments/{payment}/invoice'
*/
invoiceForm.head = (args: { payment: number | { id: number } } | [payment: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: invoice.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

invoice.form = invoiceForm

const payments = {
    store: Object.assign(store, store),
    invoice: Object.assign(invoice, invoice),
}

export default payments