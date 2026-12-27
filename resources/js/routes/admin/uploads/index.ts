import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\ChunkUploadController::chunk
* @see app/Http/Controllers/ChunkUploadController.php:26
* @route '/admin/uploads/chunk'
*/
export const chunk = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: chunk.url(options),
    method: 'post',
})

chunk.definition = {
    methods: ["post"],
    url: '/admin/uploads/chunk',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ChunkUploadController::chunk
* @see app/Http/Controllers/ChunkUploadController.php:26
* @route '/admin/uploads/chunk'
*/
chunk.url = (options?: RouteQueryOptions) => {
    return chunk.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ChunkUploadController::chunk
* @see app/Http/Controllers/ChunkUploadController.php:26
* @route '/admin/uploads/chunk'
*/
chunk.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: chunk.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ChunkUploadController::chunk
* @see app/Http/Controllers/ChunkUploadController.php:26
* @route '/admin/uploads/chunk'
*/
const chunkForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: chunk.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ChunkUploadController::chunk
* @see app/Http/Controllers/ChunkUploadController.php:26
* @route '/admin/uploads/chunk'
*/
chunkForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: chunk.url(options),
    method: 'post',
})

chunk.form = chunkForm

/**
* @see \App\Http\Controllers\ChunkUploadController::finish
* @see app/Http/Controllers/ChunkUploadController.php:41
* @route '/admin/uploads/finish'
*/
export const finish = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: finish.url(options),
    method: 'post',
})

finish.definition = {
    methods: ["post"],
    url: '/admin/uploads/finish',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ChunkUploadController::finish
* @see app/Http/Controllers/ChunkUploadController.php:41
* @route '/admin/uploads/finish'
*/
finish.url = (options?: RouteQueryOptions) => {
    return finish.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ChunkUploadController::finish
* @see app/Http/Controllers/ChunkUploadController.php:41
* @route '/admin/uploads/finish'
*/
finish.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: finish.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ChunkUploadController::finish
* @see app/Http/Controllers/ChunkUploadController.php:41
* @route '/admin/uploads/finish'
*/
const finishForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: finish.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ChunkUploadController::finish
* @see app/Http/Controllers/ChunkUploadController.php:41
* @route '/admin/uploads/finish'
*/
finishForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: finish.url(options),
    method: 'post',
})

finish.form = finishForm

/**
* @see \App\Http\Controllers\ChunkUploadController::revert
* @see app/Http/Controllers/ChunkUploadController.php:81
* @route '/admin/uploads/{uploadId}'
*/
export const revert = (args: { uploadId: string | number } | [uploadId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: revert.url(args, options),
    method: 'delete',
})

revert.definition = {
    methods: ["delete"],
    url: '/admin/uploads/{uploadId}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\ChunkUploadController::revert
* @see app/Http/Controllers/ChunkUploadController.php:81
* @route '/admin/uploads/{uploadId}'
*/
revert.url = (args: { uploadId: string | number } | [uploadId: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { uploadId: args }
    }

    if (Array.isArray(args)) {
        args = {
            uploadId: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        uploadId: args.uploadId,
    }

    return revert.definition.url
            .replace('{uploadId}', parsedArgs.uploadId.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\ChunkUploadController::revert
* @see app/Http/Controllers/ChunkUploadController.php:81
* @route '/admin/uploads/{uploadId}'
*/
revert.delete = (args: { uploadId: string | number } | [uploadId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: revert.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\ChunkUploadController::revert
* @see app/Http/Controllers/ChunkUploadController.php:81
* @route '/admin/uploads/{uploadId}'
*/
const revertForm = (args: { uploadId: string | number } | [uploadId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: revert.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\ChunkUploadController::revert
* @see app/Http/Controllers/ChunkUploadController.php:81
* @route '/admin/uploads/{uploadId}'
*/
revertForm.delete = (args: { uploadId: string | number } | [uploadId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: revert.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

revert.form = revertForm

const uploads = {
    chunk: Object.assign(chunk, chunk),
    finish: Object.assign(finish, finish),
    revert: Object.assign(revert, revert),
}

export default uploads