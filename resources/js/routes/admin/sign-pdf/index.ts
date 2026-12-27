import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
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
* @see \App\Http\Controllers\Admin\PdfSignatureController::deleteMethod
* @see app/Http/Controllers/Admin/PdfSignatureController.php:82
* @route '/coach/sign-pdf/{signed}'
*/
export const deleteMethod = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteMethod.url(args, options),
    method: 'delete',
})

deleteMethod.definition = {
    methods: ["delete"],
    url: '/coach/sign-pdf/{signed}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::deleteMethod
* @see app/Http/Controllers/Admin/PdfSignatureController.php:82
* @route '/coach/sign-pdf/{signed}'
*/
deleteMethod.url = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return deleteMethod.definition.url
            .replace('{signed}', parsedArgs.signed.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::deleteMethod
* @see app/Http/Controllers/Admin/PdfSignatureController.php:82
* @route '/coach/sign-pdf/{signed}'
*/
deleteMethod.delete = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteMethod.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::deleteMethod
* @see app/Http/Controllers/Admin/PdfSignatureController.php:82
* @route '/coach/sign-pdf/{signed}'
*/
const deleteMethodForm = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteMethod.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::deleteMethod
* @see app/Http/Controllers/Admin/PdfSignatureController.php:82
* @route '/coach/sign-pdf/{signed}'
*/
deleteMethodForm.delete = (args: { signed: number | { id: number } } | [signed: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: deleteMethod.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

deleteMethod.form = deleteMethodForm

const signPdf = {
    store: Object.assign(store, store),
    preview: Object.assign(preview, preview),
    download: Object.assign(download, download),
    delete: Object.assign(deleteMethod, deleteMethod),
}

export default signPdf