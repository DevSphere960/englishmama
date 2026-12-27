import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\StudentSpaceController::request
* @see app/Http/Controllers/StudentSpaceController.php:199
* @route '/student/packages/{package}/request'
*/
export const request = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: request.url(args, options),
    method: 'post',
})

request.definition = {
    methods: ["post"],
    url: '/student/packages/{package}/request',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentSpaceController::request
* @see app/Http/Controllers/StudentSpaceController.php:199
* @route '/student/packages/{package}/request'
*/
request.url = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { package: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { package: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            package: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        package: typeof args.package === 'object'
        ? args.package.id
        : args.package,
    }

    return request.definition.url
            .replace('{package}', parsedArgs.package.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentSpaceController::request
* @see app/Http/Controllers/StudentSpaceController.php:199
* @route '/student/packages/{package}/request'
*/
request.post = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: request.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::request
* @see app/Http/Controllers/StudentSpaceController.php:199
* @route '/student/packages/{package}/request'
*/
const requestForm = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: request.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::request
* @see app/Http/Controllers/StudentSpaceController.php:199
* @route '/student/packages/{package}/request'
*/
requestForm.post = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: request.url(args, options),
    method: 'post',
})

request.form = requestForm

const packages = {
    request: Object.assign(request, request),
}

export default packages