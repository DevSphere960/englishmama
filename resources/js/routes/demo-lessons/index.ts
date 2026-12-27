import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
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

const demoLessons = {
    view: Object.assign(view, view),
}

export default demoLessons