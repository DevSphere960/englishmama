import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::update
* @see app/Http/Controllers/Admin/PdfSignatureController.php:99
* @route '/coach/signature'
*/
export const update = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(options),
    method: 'post',
})

update.definition = {
    methods: ["post"],
    url: '/coach/signature',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::update
* @see app/Http/Controllers/Admin/PdfSignatureController.php:99
* @route '/coach/signature'
*/
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::update
* @see app/Http/Controllers/Admin/PdfSignatureController.php:99
* @route '/coach/signature'
*/
update.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::update
* @see app/Http/Controllers/Admin/PdfSignatureController.php:99
* @route '/coach/signature'
*/
const updateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::update
* @see app/Http/Controllers/Admin/PdfSignatureController.php:99
* @route '/coach/signature'
*/
updateForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: update.url(options),
    method: 'post',
})

update.form = updateForm

const signature = {
    update: Object.assign(update, update),
}

export default signature