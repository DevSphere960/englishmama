import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\StudentSpaceController::programs
* @see app/Http/Controllers/StudentSpaceController.php:40
* @route '/student/programs'
*/
export const programs = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: programs.url(options),
    method: 'get',
})

programs.definition = {
    methods: ["get","head"],
    url: '/student/programs',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StudentSpaceController::programs
* @see app/Http/Controllers/StudentSpaceController.php:40
* @route '/student/programs'
*/
programs.url = (options?: RouteQueryOptions) => {
    return programs.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentSpaceController::programs
* @see app/Http/Controllers/StudentSpaceController.php:40
* @route '/student/programs'
*/
programs.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: programs.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::programs
* @see app/Http/Controllers/StudentSpaceController.php:40
* @route '/student/programs'
*/
programs.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: programs.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::programs
* @see app/Http/Controllers/StudentSpaceController.php:40
* @route '/student/programs'
*/
const programsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: programs.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::programs
* @see app/Http/Controllers/StudentSpaceController.php:40
* @route '/student/programs'
*/
programsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: programs.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::programs
* @see app/Http/Controllers/StudentSpaceController.php:40
* @route '/student/programs'
*/
programsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: programs.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

programs.form = programsForm

/**
* @see \App\Http\Controllers\StudentSpaceController::calendar
* @see app/Http/Controllers/StudentSpaceController.php:57
* @route '/student/calendar'
*/
export const calendar = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: calendar.url(options),
    method: 'get',
})

calendar.definition = {
    methods: ["get","head"],
    url: '/student/calendar',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StudentSpaceController::calendar
* @see app/Http/Controllers/StudentSpaceController.php:57
* @route '/student/calendar'
*/
calendar.url = (options?: RouteQueryOptions) => {
    return calendar.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentSpaceController::calendar
* @see app/Http/Controllers/StudentSpaceController.php:57
* @route '/student/calendar'
*/
calendar.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: calendar.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::calendar
* @see app/Http/Controllers/StudentSpaceController.php:57
* @route '/student/calendar'
*/
calendar.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: calendar.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::calendar
* @see app/Http/Controllers/StudentSpaceController.php:57
* @route '/student/calendar'
*/
const calendarForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: calendar.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::calendar
* @see app/Http/Controllers/StudentSpaceController.php:57
* @route '/student/calendar'
*/
calendarForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: calendar.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::calendar
* @see app/Http/Controllers/StudentSpaceController.php:57
* @route '/student/calendar'
*/
calendarForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: calendar.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

calendar.form = calendarForm

/**
* @see \App\Http\Controllers\StudentSpaceController::messages
* @see app/Http/Controllers/StudentSpaceController.php:112
* @route '/student/messages'
*/
export const messages = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: messages.url(options),
    method: 'get',
})

messages.definition = {
    methods: ["get","head"],
    url: '/student/messages',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StudentSpaceController::messages
* @see app/Http/Controllers/StudentSpaceController.php:112
* @route '/student/messages'
*/
messages.url = (options?: RouteQueryOptions) => {
    return messages.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentSpaceController::messages
* @see app/Http/Controllers/StudentSpaceController.php:112
* @route '/student/messages'
*/
messages.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: messages.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::messages
* @see app/Http/Controllers/StudentSpaceController.php:112
* @route '/student/messages'
*/
messages.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: messages.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::messages
* @see app/Http/Controllers/StudentSpaceController.php:112
* @route '/student/messages'
*/
const messagesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: messages.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::messages
* @see app/Http/Controllers/StudentSpaceController.php:112
* @route '/student/messages'
*/
messagesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: messages.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::messages
* @see app/Http/Controllers/StudentSpaceController.php:112
* @route '/student/messages'
*/
messagesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: messages.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

messages.form = messagesForm

/**
* @see \App\Http\Controllers\StudentSpaceController::book
* @see app/Http/Controllers/StudentSpaceController.php:135
* @route '/student/book'
*/
export const book = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: book.url(options),
    method: 'get',
})

book.definition = {
    methods: ["get","head"],
    url: '/student/book',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StudentSpaceController::book
* @see app/Http/Controllers/StudentSpaceController.php:135
* @route '/student/book'
*/
book.url = (options?: RouteQueryOptions) => {
    return book.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentSpaceController::book
* @see app/Http/Controllers/StudentSpaceController.php:135
* @route '/student/book'
*/
book.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: book.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::book
* @see app/Http/Controllers/StudentSpaceController.php:135
* @route '/student/book'
*/
book.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: book.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::book
* @see app/Http/Controllers/StudentSpaceController.php:135
* @route '/student/book'
*/
const bookForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: book.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::book
* @see app/Http/Controllers/StudentSpaceController.php:135
* @route '/student/book'
*/
bookForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: book.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::book
* @see app/Http/Controllers/StudentSpaceController.php:135
* @route '/student/book'
*/
bookForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: book.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

book.form = bookForm

/**
* @see \App\Http\Controllers\StudentSpaceController::bookStore
* @see app/Http/Controllers/StudentSpaceController.php:144
* @route '/student/book'
*/
export const bookStore = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: bookStore.url(options),
    method: 'post',
})

bookStore.definition = {
    methods: ["post"],
    url: '/student/book',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentSpaceController::bookStore
* @see app/Http/Controllers/StudentSpaceController.php:144
* @route '/student/book'
*/
bookStore.url = (options?: RouteQueryOptions) => {
    return bookStore.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentSpaceController::bookStore
* @see app/Http/Controllers/StudentSpaceController.php:144
* @route '/student/book'
*/
bookStore.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: bookStore.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::bookStore
* @see app/Http/Controllers/StudentSpaceController.php:144
* @route '/student/book'
*/
const bookStoreForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: bookStore.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::bookStore
* @see app/Http/Controllers/StudentSpaceController.php:144
* @route '/student/book'
*/
bookStoreForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: bookStore.url(options),
    method: 'post',
})

bookStore.form = bookStoreForm

/**
* @see \App\Http\Controllers\StudentSpaceController::packages
* @see app/Http/Controllers/StudentSpaceController.php:182
* @route '/student/packages'
*/
export const packages = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: packages.url(options),
    method: 'get',
})

packages.definition = {
    methods: ["get","head"],
    url: '/student/packages',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StudentSpaceController::packages
* @see app/Http/Controllers/StudentSpaceController.php:182
* @route '/student/packages'
*/
packages.url = (options?: RouteQueryOptions) => {
    return packages.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentSpaceController::packages
* @see app/Http/Controllers/StudentSpaceController.php:182
* @route '/student/packages'
*/
packages.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: packages.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::packages
* @see app/Http/Controllers/StudentSpaceController.php:182
* @route '/student/packages'
*/
packages.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: packages.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::packages
* @see app/Http/Controllers/StudentSpaceController.php:182
* @route '/student/packages'
*/
const packagesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: packages.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::packages
* @see app/Http/Controllers/StudentSpaceController.php:182
* @route '/student/packages'
*/
packagesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: packages.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::packages
* @see app/Http/Controllers/StudentSpaceController.php:182
* @route '/student/packages'
*/
packagesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: packages.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

packages.form = packagesForm

/**
* @see \App\Http\Controllers\StudentSpaceController::requestProgram
* @see app/Http/Controllers/StudentSpaceController.php:199
* @route '/student/packages/{package}/request'
*/
export const requestProgram = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: requestProgram.url(args, options),
    method: 'post',
})

requestProgram.definition = {
    methods: ["post"],
    url: '/student/packages/{package}/request',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\StudentSpaceController::requestProgram
* @see app/Http/Controllers/StudentSpaceController.php:199
* @route '/student/packages/{package}/request'
*/
requestProgram.url = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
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

    return requestProgram.definition.url
            .replace('{package}', parsedArgs.package.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentSpaceController::requestProgram
* @see app/Http/Controllers/StudentSpaceController.php:199
* @route '/student/packages/{package}/request'
*/
requestProgram.post = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: requestProgram.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::requestProgram
* @see app/Http/Controllers/StudentSpaceController.php:199
* @route '/student/packages/{package}/request'
*/
const requestProgramForm = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: requestProgram.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::requestProgram
* @see app/Http/Controllers/StudentSpaceController.php:199
* @route '/student/packages/{package}/request'
*/
requestProgramForm.post = (args: { package: number | { id: number } } | [packageParam: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
    action: requestProgram.url(args, options),
    method: 'post',
})

requestProgram.form = requestProgramForm

/**
* @see \App\Http\Controllers\StudentSpaceController::payments
* @see app/Http/Controllers/StudentSpaceController.php:82
* @route '/student/payments'
*/
export const payments = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: payments.url(options),
    method: 'get',
})

payments.definition = {
    methods: ["get","head"],
    url: '/student/payments',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StudentSpaceController::payments
* @see app/Http/Controllers/StudentSpaceController.php:82
* @route '/student/payments'
*/
payments.url = (options?: RouteQueryOptions) => {
    return payments.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentSpaceController::payments
* @see app/Http/Controllers/StudentSpaceController.php:82
* @route '/student/payments'
*/
payments.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: payments.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::payments
* @see app/Http/Controllers/StudentSpaceController.php:82
* @route '/student/payments'
*/
payments.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: payments.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::payments
* @see app/Http/Controllers/StudentSpaceController.php:82
* @route '/student/payments'
*/
const paymentsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: payments.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::payments
* @see app/Http/Controllers/StudentSpaceController.php:82
* @route '/student/payments'
*/
paymentsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: payments.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::payments
* @see app/Http/Controllers/StudentSpaceController.php:82
* @route '/student/payments'
*/
paymentsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: payments.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

payments.form = paymentsForm

const StudentSpaceController = { programs, calendar, messages, book, bookStore, packages, requestProgram, payments }

export default StudentSpaceController