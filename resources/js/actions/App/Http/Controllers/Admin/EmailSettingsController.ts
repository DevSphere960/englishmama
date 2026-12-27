import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::index
* @see app/Http/Controllers/Admin/EmailSettingsController.php:17
* @route '/coach/email'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/coach/email',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::index
* @see app/Http/Controllers/Admin/EmailSettingsController.php:17
* @route '/coach/email'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::index
* @see app/Http/Controllers/Admin/EmailSettingsController.php:17
* @route '/coach/email'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::index
* @see app/Http/Controllers/Admin/EmailSettingsController.php:17
* @route '/coach/email'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::index
* @see app/Http/Controllers/Admin/EmailSettingsController.php:17
* @route '/coach/email'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::index
* @see app/Http/Controllers/Admin/EmailSettingsController.php:17
* @route '/coach/email'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::index
* @see app/Http/Controllers/Admin/EmailSettingsController.php:17
* @route '/coach/email'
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
* @see \App\Http\Controllers\Admin\EmailSettingsController::saveSmtp
* @see app/Http/Controllers/Admin/EmailSettingsController.php:43
* @route '/coach/email/smtp'
*/
export const saveSmtp = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: saveSmtp.url(options),
    method: 'put',
})

saveSmtp.definition = {
    methods: ["put"],
    url: '/coach/email/smtp',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::saveSmtp
* @see app/Http/Controllers/Admin/EmailSettingsController.php:43
* @route '/coach/email/smtp'
*/
saveSmtp.url = (options?: RouteQueryOptions) => {
    return saveSmtp.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::saveSmtp
* @see app/Http/Controllers/Admin/EmailSettingsController.php:43
* @route '/coach/email/smtp'
*/
saveSmtp.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: saveSmtp.url(options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::saveSmtp
* @see app/Http/Controllers/Admin/EmailSettingsController.php:43
* @route '/coach/email/smtp'
*/
const saveSmtpForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: saveSmtp.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::saveSmtp
* @see app/Http/Controllers/Admin/EmailSettingsController.php:43
* @route '/coach/email/smtp'
*/
saveSmtpForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: saveSmtp.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

saveSmtp.form = saveSmtpForm

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::saveTemplates
* @see app/Http/Controllers/Admin/EmailSettingsController.php:66
* @route '/coach/email/templates'
*/
export const saveTemplates = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: saveTemplates.url(options),
    method: 'put',
})

saveTemplates.definition = {
    methods: ["put"],
    url: '/coach/email/templates',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::saveTemplates
* @see app/Http/Controllers/Admin/EmailSettingsController.php:66
* @route '/coach/email/templates'
*/
saveTemplates.url = (options?: RouteQueryOptions) => {
    return saveTemplates.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::saveTemplates
* @see app/Http/Controllers/Admin/EmailSettingsController.php:66
* @route '/coach/email/templates'
*/
saveTemplates.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: saveTemplates.url(options),
    method: 'put',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::saveTemplates
* @see app/Http/Controllers/Admin/EmailSettingsController.php:66
* @route '/coach/email/templates'
*/
const saveTemplatesForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: saveTemplates.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::saveTemplates
* @see app/Http/Controllers/Admin/EmailSettingsController.php:66
* @route '/coach/email/templates'
*/
saveTemplatesForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: saveTemplates.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'PUT',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

saveTemplates.form = saveTemplatesForm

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

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::testTemplate
* @see app/Http/Controllers/Admin/EmailSettingsController.php:101
* @route '/coach/email/templates/{event}/test'
*/
export const testTemplate = (args: { event: string | number } | [event: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: testTemplate.url(args, options),
    method: 'post',
})

testTemplate.definition = {
    methods: ["post"],
    url: '/coach/email/templates/{event}/test',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::testTemplate
* @see app/Http/Controllers/Admin/EmailSettingsController.php:101
* @route '/coach/email/templates/{event}/test'
*/
testTemplate.url = (args: { event: string | number } | [event: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return testTemplate.definition.url
            .replace('{event}', parsedArgs.event.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::testTemplate
* @see app/Http/Controllers/Admin/EmailSettingsController.php:101
* @route '/coach/email/templates/{event}/test'
*/
testTemplate.post = (args: { event: string | number } | [event: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: testTemplate.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::testTemplate
* @see app/Http/Controllers/Admin/EmailSettingsController.php:101
* @route '/coach/email/templates/{event}/test'
*/
const testTemplateForm = (args: { event: string | number } | [event: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: testTemplate.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::testTemplate
* @see app/Http/Controllers/Admin/EmailSettingsController.php:101
* @route '/coach/email/templates/{event}/test'
*/
testTemplateForm.post = (args: { event: string | number } | [event: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: testTemplate.url(args, options),
    method: 'post',
})

testTemplate.form = testTemplateForm

const EmailSettingsController = { index, saveSmtp, saveTemplates, test, testTemplate }

export default EmailSettingsController