import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
import templatesD41748 from './templates'
/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::smtp
* @see app/Http/Controllers/Admin/EmailSettingsController.php:43
* @route '/coach/email/smtp'
*/
export const smtp = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: smtp.url(options),
    method: 'put',
})

smtp.definition = {
    methods: ["put"],
    url: '/coach/email/smtp',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::smtp
* @see app/Http/Controllers/Admin/EmailSettingsController.php:43
* @route '/coach/email/smtp'
*/
smtp.url = (options?: RouteQueryOptions) => {
    return smtp.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::smtp
* @see app/Http/Controllers/Admin/EmailSettingsController.php:43
* @route '/coach/email/smtp'
*/
smtp.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: smtp.url(options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::smtp
* @see app/Http/Controllers/Admin/EmailSettingsController.php:43
* @route '/coach/email/smtp'
*/
const smtpForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: smtp.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::smtp
* @see app/Http/Controllers/Admin/EmailSettingsController.php:43
* @route '/coach/email/smtp'
*/
smtpForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: smtp.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

smtp.form = smtpForm

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::templates
* @see app/Http/Controllers/Admin/EmailSettingsController.php:66
* @route '/coach/email/templates'
*/
export const templates = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: templates.url(options),
    method: 'put',
})

templates.definition = {
    methods: ["put"],
    url: '/coach/email/templates',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::templates
* @see app/Http/Controllers/Admin/EmailSettingsController.php:66
* @route '/coach/email/templates'
*/
templates.url = (options?: RouteQueryOptions) => {
    return templates.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::templates
* @see app/Http/Controllers/Admin/EmailSettingsController.php:66
* @route '/coach/email/templates'
*/
templates.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: templates.url(options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::templates
* @see app/Http/Controllers/Admin/EmailSettingsController.php:66
* @route '/coach/email/templates'
*/
const templatesForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: templates.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::templates
* @see app/Http/Controllers/Admin/EmailSettingsController.php:66
* @route '/coach/email/templates'
*/
templatesForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: templates.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

templates.form = templatesForm

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::test
* @see app/Http/Controllers/Admin/EmailSettingsController.php:81
* @route '/coach/email/test'
*/
export const test = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: test.url(options),
    method: 'post',
})

test.definition = {
    methods: ["post"],
    url: '/coach/email/test',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::test
* @see app/Http/Controllers/Admin/EmailSettingsController.php:81
* @route '/coach/email/test'
*/
test.url = (options?: RouteQueryOptions) => {
    return test.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::test
* @see app/Http/Controllers/Admin/EmailSettingsController.php:81
* @route '/coach/email/test'
*/
test.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: test.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::test
* @see app/Http/Controllers/Admin/EmailSettingsController.php:81
* @route '/coach/email/test'
*/
const testForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: test.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::test
* @see app/Http/Controllers/Admin/EmailSettingsController.php:81
* @route '/coach/email/test'
*/
testForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: test.url(options),
    method: 'post',
})

test.form = testForm

const email = {
    smtp: Object.assign(smtp, smtp),
    templates: Object.assign(templates, templatesD41748),
    test: Object.assign(test, test),
}

export default email