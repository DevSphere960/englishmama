import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\EnquiryController::store
* @see app/Http/Controllers/EnquiryController.php:17
* @route '/api/enquiries'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/api/enquiries',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\EnquiryController::store
* @see app/Http/Controllers/EnquiryController.php:17
* @route '/api/enquiries'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\EnquiryController::store
* @see app/Http/Controllers/EnquiryController.php:17
* @route '/api/enquiries'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\EnquiryController::store
* @see app/Http/Controllers/EnquiryController.php:17
* @route '/api/enquiries'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\EnquiryController::store
* @see app/Http/Controllers/EnquiryController.php:17
* @route '/api/enquiries'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\EnquiryController::index
* @see app/Http/Controllers/EnquiryController.php:41
* @route '/coach/enquiries'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/coach/enquiries',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\EnquiryController::index
* @see app/Http/Controllers/EnquiryController.php:41
* @route '/coach/enquiries'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\EnquiryController::index
* @see app/Http/Controllers/EnquiryController.php:41
* @route '/coach/enquiries'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\EnquiryController::index
* @see app/Http/Controllers/EnquiryController.php:41
* @route '/coach/enquiries'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\EnquiryController::index
* @see app/Http/Controllers/EnquiryController.php:41
* @route '/coach/enquiries'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\EnquiryController::index
* @see app/Http/Controllers/EnquiryController.php:41
* @route '/coach/enquiries'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\EnquiryController::index
* @see app/Http/Controllers/EnquiryController.php:41
* @route '/coach/enquiries'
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
* @see \App\Http\Controllers\EnquiryController::update
* @see app/Http/Controllers/EnquiryController.php:63
* @route '/coach/enquiries/{enquiry}'
*/
export const update = (args: { enquiry: number | { id: number } } | [enquiry: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/coach/enquiries/{enquiry}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\EnquiryController::update
* @see app/Http/Controllers/EnquiryController.php:63
* @route '/coach/enquiries/{enquiry}'
*/
update.url = (args: { enquiry: number | { id: number } } | [enquiry: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { enquiry: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { enquiry: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            enquiry: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        enquiry: typeof args.enquiry === 'object'
        ? args.enquiry.id
        : args.enquiry,
    }

    return update.definition.url
            .replace('{enquiry}', parsedArgs.enquiry.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\EnquiryController::update
* @see app/Http/Controllers/EnquiryController.php:63
* @route '/coach/enquiries/{enquiry}'
*/
update.put = (args: { enquiry: number | { id: number } } | [enquiry: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\EnquiryController::update
* @see app/Http/Controllers/EnquiryController.php:63
* @route '/coach/enquiries/{enquiry}'
*/
const updateForm = (args: { enquiry: number | { id: number } } | [enquiry: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\EnquiryController::update
* @see app/Http/Controllers/EnquiryController.php:63
* @route '/coach/enquiries/{enquiry}'
*/
updateForm.put = (args: { enquiry: number | { id: number } } | [enquiry: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

update.form = updateForm

/**
* @see \App\Http\Controllers\EnquiryController::destroy
* @see app/Http/Controllers/EnquiryController.php:70
* @route '/coach/enquiries/{enquiry}'
*/
export const destroy = (args: { enquiry: number | { id: number } } | [enquiry: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/coach/enquiries/{enquiry}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\EnquiryController::destroy
* @see app/Http/Controllers/EnquiryController.php:70
* @route '/coach/enquiries/{enquiry}'
*/
destroy.url = (args: { enquiry: number | { id: number } } | [enquiry: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { enquiry: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { enquiry: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            enquiry: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        enquiry: typeof args.enquiry === 'object'
        ? args.enquiry.id
        : args.enquiry,
    }

    return destroy.definition.url
            .replace('{enquiry}', parsedArgs.enquiry.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\EnquiryController::destroy
* @see app/Http/Controllers/EnquiryController.php:70
* @route '/coach/enquiries/{enquiry}'
*/
destroy.delete = (args: { enquiry: number | { id: number } } | [enquiry: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\EnquiryController::destroy
* @see app/Http/Controllers/EnquiryController.php:70
* @route '/coach/enquiries/{enquiry}'
*/
const destroyForm = (args: { enquiry: number | { id: number } } | [enquiry: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\EnquiryController::destroy
* @see app/Http/Controllers/EnquiryController.php:70
* @route '/coach/enquiries/{enquiry}'
*/
destroyForm.delete = (args: { enquiry: number | { id: number } } | [enquiry: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const EnquiryController = { store, index, update, destroy }

export default EnquiryController