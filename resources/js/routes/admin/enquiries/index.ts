import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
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
* @see \App\Http\Controllers\EnquiryController::deleteMethod
* @see app/Http/Controllers/EnquiryController.php:70
* @route '/coach/enquiries/{enquiry}'
*/
export const deleteMethod = (args: { enquiry: number | { id: number } } | [enquiry: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteMethod.url(args, options),
    method: 'delete',
})

deleteMethod.definition = {
    methods: ["delete"],
    url: '/coach/enquiries/{enquiry}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\EnquiryController::deleteMethod
* @see app/Http/Controllers/EnquiryController.php:70
* @route '/coach/enquiries/{enquiry}'
*/
deleteMethod.url = (args: { enquiry: number | { id: number } } | [enquiry: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return deleteMethod.definition.url
            .replace('{enquiry}', parsedArgs.enquiry.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\EnquiryController::deleteMethod
* @see app/Http/Controllers/EnquiryController.php:70
* @route '/coach/enquiries/{enquiry}'
*/
deleteMethod.delete = (args: { enquiry: number | { id: number } } | [enquiry: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteMethod.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\EnquiryController::deleteMethod
* @see app/Http/Controllers/EnquiryController.php:70
* @route '/coach/enquiries/{enquiry}'
*/
const deleteMethodForm = (args: { enquiry: number | { id: number } } | [enquiry: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteMethod.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\EnquiryController::deleteMethod
* @see app/Http/Controllers/EnquiryController.php:70
* @route '/coach/enquiries/{enquiry}'
*/
deleteMethodForm.delete = (args: { enquiry: number | { id: number } } | [enquiry: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteMethod.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

deleteMethod.form = deleteMethodForm

const enquiries = {
    update: Object.assign(update, update),
    delete: Object.assign(deleteMethod, deleteMethod),
}

export default enquiries