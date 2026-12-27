import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::tool
* @see app/Http/Controllers/Admin/PdfSignatureController.php:21
* @route '/coach/sign-pdf'
*/
export const tool = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: tool.url(options),
    method: 'get',
})

tool.definition = {
    methods: ["get","head"],
    url: '/coach/sign-pdf',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::tool
* @see app/Http/Controllers/Admin/PdfSignatureController.php:21
* @route '/coach/sign-pdf'
*/
tool.url = (options?: RouteQueryOptions) => {
    return tool.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::tool
* @see app/Http/Controllers/Admin/PdfSignatureController.php:21
* @route '/coach/sign-pdf'
*/
tool.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: tool.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::tool
* @see app/Http/Controllers/Admin/PdfSignatureController.php:21
* @route '/coach/sign-pdf'
*/
tool.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: tool.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::tool
* @see app/Http/Controllers/Admin/PdfSignatureController.php:21
* @route '/coach/sign-pdf'
*/
const toolForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: tool.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::tool
* @see app/Http/Controllers/Admin/PdfSignatureController.php:21
* @route '/coach/sign-pdf'
*/
toolForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: tool.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::tool
* @see app/Http/Controllers/Admin/PdfSignatureController.php:21
* @route '/coach/sign-pdf'
*/
toolForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: tool.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

tool.form = toolForm

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::store
* @see app/Http/Controllers/Admin/PdfSignatureController.php:35
* @route '/coach/sign-pdf'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/coach/sign-pdf',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::store
* @see app/Http/Controllers/Admin/PdfSignatureController.php:35
* @route '/coach/sign-pdf'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::store
* @see app/Http/Controllers/Admin/PdfSignatureController.php:35
* @route '/coach/sign-pdf'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::store
* @see app/Http/Controllers/Admin/PdfSignatureController.php:35
* @route '/coach/sign-pdf'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::store
* @see app/Http/Controllers/Admin/PdfSignatureController.php:35
* @route '/coach/sign-pdf'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::preview
* @see app/Http/Controllers/Admin/PdfSignatureController.php:61
* @route '/coach/sign-pdf/{signed}/preview'
*/
export const preview = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: preview.url(args, options),
    method: 'get',
})

preview.definition = {
    methods: ["get","head"],
    url: '/coach/sign-pdf/{signed}/preview',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::preview
* @see app/Http/Controllers/Admin/PdfSignatureController.php:61
* @route '/coach/sign-pdf/{signed}/preview'
*/
preview.url = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { signed: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { signed: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            signed: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        signed: typeof args.signed === 'object'
        ? args.signed.id
        : args.signed,
    }

    return preview.definition.url
            .replace('{signed}', parsedArgs.signed.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::preview
* @see app/Http/Controllers/Admin/PdfSignatureController.php:61
* @route '/coach/sign-pdf/{signed}/preview'
*/
preview.get = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: preview.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::preview
* @see app/Http/Controllers/Admin/PdfSignatureController.php:61
* @route '/coach/sign-pdf/{signed}/preview'
*/
preview.head = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: preview.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::preview
* @see app/Http/Controllers/Admin/PdfSignatureController.php:61
* @route '/coach/sign-pdf/{signed}/preview'
*/
const previewForm = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: preview.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::preview
* @see app/Http/Controllers/Admin/PdfSignatureController.php:61
* @route '/coach/sign-pdf/{signed}/preview'
*/
previewForm.get = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: preview.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::preview
* @see app/Http/Controllers/Admin/PdfSignatureController.php:61
* @route '/coach/sign-pdf/{signed}/preview'
*/
previewForm.head = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: preview.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

preview.form = previewForm

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::download
* @see app/Http/Controllers/Admin/PdfSignatureController.php:71
* @route '/coach/sign-pdf/{signed}/download'
*/
export const download = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download.url(args, options),
    method: 'get',
})

download.definition = {
    methods: ["get","head"],
    url: '/coach/sign-pdf/{signed}/download',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::download
* @see app/Http/Controllers/Admin/PdfSignatureController.php:71
* @route '/coach/sign-pdf/{signed}/download'
*/
download.url = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { signed: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { signed: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            signed: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        signed: typeof args.signed === 'object'
        ? args.signed.id
        : args.signed,
    }

    return download.definition.url
            .replace('{signed}', parsedArgs.signed.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::download
* @see app/Http/Controllers/Admin/PdfSignatureController.php:71
* @route '/coach/sign-pdf/{signed}/download'
*/
download.get = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::download
* @see app/Http/Controllers/Admin/PdfSignatureController.php:71
* @route '/coach/sign-pdf/{signed}/download'
*/
download.head = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: download.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::download
* @see app/Http/Controllers/Admin/PdfSignatureController.php:71
* @route '/coach/sign-pdf/{signed}/download'
*/
const downloadForm = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: download.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::download
* @see app/Http/Controllers/Admin/PdfSignatureController.php:71
* @route '/coach/sign-pdf/{signed}/download'
*/
downloadForm.get = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: download.url(args, options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::download
* @see app/Http/Controllers/Admin/PdfSignatureController.php:71
* @route '/coach/sign-pdf/{signed}/download'
*/
downloadForm.head = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: download.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

download.form = downloadForm

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::destroy
* @see app/Http/Controllers/Admin/PdfSignatureController.php:82
* @route '/coach/sign-pdf/{signed}'
*/
export const destroy = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/coach/sign-pdf/{signed}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::destroy
* @see app/Http/Controllers/Admin/PdfSignatureController.php:82
* @route '/coach/sign-pdf/{signed}'
*/
destroy.url = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { signed: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { signed: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            signed: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        signed: typeof args.signed === 'object'
        ? args.signed.id
        : args.signed,
    }

    return destroy.definition.url
            .replace('{signed}', parsedArgs.signed.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::destroy
* @see app/Http/Controllers/Admin/PdfSignatureController.php:82
* @route '/coach/sign-pdf/{signed}'
*/
destroy.delete = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::destroy
* @see app/Http/Controllers/Admin/PdfSignatureController.php:82
* @route '/coach/sign-pdf/{signed}'
*/
const destroyForm = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::destroy
* @see app/Http/Controllers/Admin/PdfSignatureController.php:82
* @route '/coach/sign-pdf/{signed}'
*/
destroyForm.delete = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::settings
* @see app/Http/Controllers/Admin/PdfSignatureController.php:92
* @route '/coach/signature'
*/
export const settings = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: settings.url(options),
    method: 'get',
})

settings.definition = {
    methods: ["get","head"],
    url: '/coach/signature',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::settings
* @see app/Http/Controllers/Admin/PdfSignatureController.php:92
* @route '/coach/signature'
*/
settings.url = (options?: RouteQueryOptions) => {
    return settings.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::settings
* @see app/Http/Controllers/Admin/PdfSignatureController.php:92
* @route '/coach/signature'
*/
settings.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: settings.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::settings
* @see app/Http/Controllers/Admin/PdfSignatureController.php:92
* @route '/coach/signature'
*/
settings.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: settings.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::settings
* @see app/Http/Controllers/Admin/PdfSignatureController.php:92
* @route '/coach/signature'
*/
const settingsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: settings.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::settings
* @see app/Http/Controllers/Admin/PdfSignatureController.php:92
* @route '/coach/signature'
*/
settingsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: settings.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::settings
* @see app/Http/Controllers/Admin/PdfSignatureController.php:92
* @route '/coach/signature'
*/
settingsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: settings.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

settings.form = settingsForm

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::updateSettings
* @see app/Http/Controllers/Admin/PdfSignatureController.php:99
* @route '/coach/signature'
*/
export const updateSettings = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: updateSettings.url(options),
    method: 'post',
})

updateSettings.definition = {
    methods: ["post"],
    url: '/coach/signature',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::updateSettings
* @see app/Http/Controllers/Admin/PdfSignatureController.php:99
* @route '/coach/signature'
*/
updateSettings.url = (options?: RouteQueryOptions) => {
    return updateSettings.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::updateSettings
* @see app/Http/Controllers/Admin/PdfSignatureController.php:99
* @route '/coach/signature'
*/
updateSettings.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: updateSettings.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::updateSettings
* @see app/Http/Controllers/Admin/PdfSignatureController.php:99
* @route '/coach/signature'
*/
const updateSettingsForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateSettings.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::updateSettings
* @see app/Http/Controllers/Admin/PdfSignatureController.php:99
* @route '/coach/signature'
*/
updateSettingsForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: updateSettings.url(options),
    method: 'post',
})

updateSettings.form = updateSettingsForm

const PdfSignatureController = { tool, store, preview, download, destroy, settings, updateSettings }

export default PdfSignatureController