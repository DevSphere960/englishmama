import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::test
* @see app/Http/Controllers/Admin/EmailSettingsController.php:101
* @route '/coach/email/templates/{event}/test'
*/
export const test = (args: { event: string | number } | [event: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: test.url(args, options),
    method: 'post',
})

test.definition = {
    methods: ["post"],
    url: '/coach/email/templates/{event}/test',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::test
* @see app/Http/Controllers/Admin/EmailSettingsController.php:101
* @route '/coach/email/templates/{event}/test'
*/
test.url = (args: { event: string | number } | [event: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { event: args }
    }

    if (Array.isArray(args)) {
        args = {
            event: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        event: args.event,
    }

    return test.definition.url
            .replace('{event}', parsedArgs.event.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::test
* @see app/Http/Controllers/Admin/EmailSettingsController.php:101
* @route '/coach/email/templates/{event}/test'
*/
test.post = (args: { event: string | number } | [event: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: test.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::test
* @see app/Http/Controllers/Admin/EmailSettingsController.php:101
* @route '/coach/email/templates/{event}/test'
*/
const testForm = (args: { event: string | number } | [event: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: test.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::test
* @see app/Http/Controllers/Admin/EmailSettingsController.php:101
* @route '/coach/email/templates/{event}/test'
*/
testForm.post = (args: { event: string | number } | [event: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: test.url(args, options),
    method: 'post',
})

test.form = testForm

const templates = {
    test: Object.assign(test, test),
}

export default templates