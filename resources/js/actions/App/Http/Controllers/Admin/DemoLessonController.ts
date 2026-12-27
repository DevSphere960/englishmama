import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Admin\DemoLessonController::view
* @see app/Http/Controllers/Admin/DemoLessonController.php:99
* @route '/api/demo-lessons/{demoLesson}/view'
*/
export const view = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: view.url(args, options),
    method: 'post',
})

view.definition = {
    methods: ["post"],
    url: '/api/demo-lessons/{demoLesson}/view',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::view
* @see app/Http/Controllers/Admin/DemoLessonController.php:99
* @route '/api/demo-lessons/{demoLesson}/view'
*/
view.url = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { demoLesson: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { demoLesson: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            demoLesson: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        demoLesson: typeof args.demoLesson === 'object'
        ? args.demoLesson.id
        : args.demoLesson,
    }

    return view.definition.url
            .replace('{demoLesson}', parsedArgs.demoLesson.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::view
* @see app/Http/Controllers/Admin/DemoLessonController.php:99
* @route '/api/demo-lessons/{demoLesson}/view'
*/
view.post = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: view.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::view
* @see app/Http/Controllers/Admin/DemoLessonController.php:99
* @route '/api/demo-lessons/{demoLesson}/view'
*/
const viewForm = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: view.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::view
* @see app/Http/Controllers/Admin/DemoLessonController.php:99
* @route '/api/demo-lessons/{demoLesson}/view'
*/
viewForm.post = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: view.url(args, options),
    method: 'post',
})

view.form = viewForm

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::index
* @see app/Http/Controllers/Admin/DemoLessonController.php:19
* @route '/coach/demo-lessons'
*/
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/coach/demo-lessons',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::index
* @see app/Http/Controllers/Admin/DemoLessonController.php:19
* @route '/coach/demo-lessons'
*/
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::index
* @see app/Http/Controllers/Admin/DemoLessonController.php:19
* @route '/coach/demo-lessons'
*/
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::index
* @see app/Http/Controllers/Admin/DemoLessonController.php:19
* @route '/coach/demo-lessons'
*/
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::index
* @see app/Http/Controllers/Admin/DemoLessonController.php:19
* @route '/coach/demo-lessons'
*/
const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::index
* @see app/Http/Controllers/Admin/DemoLessonController.php:19
* @route '/coach/demo-lessons'
*/
indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: index.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::index
* @see app/Http/Controllers/Admin/DemoLessonController.php:19
* @route '/coach/demo-lessons'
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
* @see \App\Http\Controllers\Admin\DemoLessonController::store
* @see app/Http/Controllers/Admin/DemoLessonController.php:27
* @route '/admin/demo-lessons'
*/
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/admin/demo-lessons',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::store
* @see app/Http/Controllers/Admin/DemoLessonController.php:27
* @route '/admin/demo-lessons'
*/
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::store
* @see app/Http/Controllers/Admin/DemoLessonController.php:27
* @route '/admin/demo-lessons'
*/
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::store
* @see app/Http/Controllers/Admin/DemoLessonController.php:27
* @route '/admin/demo-lessons'
*/
const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::store
* @see app/Http/Controllers/Admin/DemoLessonController.php:27
* @route '/admin/demo-lessons'
*/
storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: store.url(options),
    method: 'post',
})

store.form = storeForm

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::toggle
* @see app/Http/Controllers/Admin/DemoLessonController.php:76
* @route '/admin/demo-lessons/{demoLesson}/toggle'
*/
export const toggle = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: toggle.url(args, options),
    method: 'post',
})

toggle.definition = {
    methods: ["post"],
    url: '/admin/demo-lessons/{demoLesson}/toggle',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::toggle
* @see app/Http/Controllers/Admin/DemoLessonController.php:76
* @route '/admin/demo-lessons/{demoLesson}/toggle'
*/
toggle.url = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { demoLesson: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { demoLesson: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            demoLesson: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        demoLesson: typeof args.demoLesson === 'object'
        ? args.demoLesson.id
        : args.demoLesson,
    }

    return toggle.definition.url
            .replace('{demoLesson}', parsedArgs.demoLesson.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::toggle
* @see app/Http/Controllers/Admin/DemoLessonController.php:76
* @route '/admin/demo-lessons/{demoLesson}/toggle'
*/
toggle.post = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: toggle.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::toggle
* @see app/Http/Controllers/Admin/DemoLessonController.php:76
* @route '/admin/demo-lessons/{demoLesson}/toggle'
*/
const toggleForm = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggle.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::toggle
* @see app/Http/Controllers/Admin/DemoLessonController.php:76
* @route '/admin/demo-lessons/{demoLesson}/toggle'
*/
toggleForm.post = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: toggle.url(args, options),
    method: 'post',
})

toggle.form = toggleForm

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::feature
* @see app/Http/Controllers/Admin/DemoLessonController.php:84
* @route '/admin/demo-lessons/{demoLesson}/feature'
*/
export const feature = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: feature.url(args, options),
    method: 'post',
})

feature.definition = {
    methods: ["post"],
    url: '/admin/demo-lessons/{demoLesson}/feature',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::feature
* @see app/Http/Controllers/Admin/DemoLessonController.php:84
* @route '/admin/demo-lessons/{demoLesson}/feature'
*/
feature.url = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { demoLesson: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { demoLesson: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            demoLesson: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        demoLesson: typeof args.demoLesson === 'object'
        ? args.demoLesson.id
        : args.demoLesson,
    }

    return feature.definition.url
            .replace('{demoLesson}', parsedArgs.demoLesson.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::feature
* @see app/Http/Controllers/Admin/DemoLessonController.php:84
* @route '/admin/demo-lessons/{demoLesson}/feature'
*/
feature.post = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: feature.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::feature
* @see app/Http/Controllers/Admin/DemoLessonController.php:84
* @route '/admin/demo-lessons/{demoLesson}/feature'
*/
const featureForm = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: feature.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::feature
* @see app/Http/Controllers/Admin/DemoLessonController.php:84
* @route '/admin/demo-lessons/{demoLesson}/feature'
*/
featureForm.post = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: feature.url(args, options),
    method: 'post',
})

feature.form = featureForm

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::destroy
* @see app/Http/Controllers/Admin/DemoLessonController.php:91
* @route '/admin/demo-lessons/{demoLesson}'
*/
export const destroy = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/admin/demo-lessons/{demoLesson}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::destroy
* @see app/Http/Controllers/Admin/DemoLessonController.php:91
* @route '/admin/demo-lessons/{demoLesson}'
*/
destroy.url = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { demoLesson: args }
    }

    if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
        args = { demoLesson: args.id }
    }

    if (Array.isArray(args)) {
        args = {
            demoLesson: args[0],
        }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
        demoLesson: typeof args.demoLesson === 'object'
        ? args.demoLesson.id
        : args.demoLesson,
    }

    return destroy.definition.url
            .replace('{demoLesson}', parsedArgs.demoLesson.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::destroy
* @see app/Http/Controllers/Admin/DemoLessonController.php:91
* @route '/admin/demo-lessons/{demoLesson}'
*/
destroy.delete = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::destroy
* @see app/Http/Controllers/Admin/DemoLessonController.php:91
* @route '/admin/demo-lessons/{demoLesson}'
*/
const destroyForm = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::destroy
* @see app/Http/Controllers/Admin/DemoLessonController.php:91
* @route '/admin/demo-lessons/{demoLesson}'
*/
destroyForm.delete = (args: { demoLesson: number | { id: number } } | [demoLesson: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'post',
})

destroy.form = destroyForm

const DemoLessonController = { view, index, store, toggle, feature, destroy }

export default DemoLessonController