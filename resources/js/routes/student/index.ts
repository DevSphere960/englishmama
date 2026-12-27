import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
import chat from './chat'
import homework160203 from './homework'
import messages4ba6e9 from './messages'
import book34ad2c from './book'
import packages418416 from './packages'
import payments4e2b3d from './payments'
/**
* @see \App\Http\Controllers\StudentDashboardController::dashboard
* @see app/Http/Controllers/StudentDashboardController.php:24
* @route '/student'
*/
export const dashboard = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: dashboard.url(options),
    method: 'get',
})

dashboard.definition = {
    methods: ["get","head"],
    url: '/student',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StudentDashboardController::dashboard
* @see app/Http/Controllers/StudentDashboardController.php:24
* @route '/student'
*/
dashboard.url = (options?: RouteQueryOptions) => {
    return dashboard.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentDashboardController::dashboard
* @see app/Http/Controllers/StudentDashboardController.php:24
* @route '/student'
*/
dashboard.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: dashboard.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentDashboardController::dashboard
* @see app/Http/Controllers/StudentDashboardController.php:24
* @route '/student'
*/
dashboard.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: dashboard.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StudentDashboardController::dashboard
* @see app/Http/Controllers/StudentDashboardController.php:24
* @route '/student'
*/
const dashboardForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: dashboard.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentDashboardController::dashboard
* @see app/Http/Controllers/StudentDashboardController.php:24
* @route '/student'
*/
dashboardForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: dashboard.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentDashboardController::dashboard
* @see app/Http/Controllers/StudentDashboardController.php:24
* @route '/student'
*/
dashboardForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: dashboard.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

dashboard.form = dashboardForm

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
* @see \App\Http\Controllers\StudentHomeworkController::homework
* @see app/Http/Controllers/StudentHomeworkController.php:19
* @route '/student/homework'
*/
export const homework = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: homework.url(options),
    method: 'get',
})

homework.definition = {
    methods: ["get","head"],
    url: '/student/homework',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\StudentHomeworkController::homework
* @see app/Http/Controllers/StudentHomeworkController.php:19
* @route '/student/homework'
*/
homework.url = (options?: RouteQueryOptions) => {
    return homework.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentHomeworkController::homework
* @see app/Http/Controllers/StudentHomeworkController.php:19
* @route '/student/homework'
*/
homework.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: homework.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::homework
* @see app/Http/Controllers/StudentHomeworkController.php:19
* @route '/student/homework'
*/
homework.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: homework.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::homework
* @see app/Http/Controllers/StudentHomeworkController.php:19
* @route '/student/homework'
*/
const homeworkForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: homework.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::homework
* @see app/Http/Controllers/StudentHomeworkController.php:19
* @route '/student/homework'
*/
homeworkForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: homework.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentHomeworkController::homework
* @see app/Http/Controllers/StudentHomeworkController.php:19
* @route '/student/homework'
*/
homeworkForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: homework.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

homework.form = homeworkForm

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
* @see \App\Http\Controllers\StudentSpaceController::packages
* @see app/Http/Controllers/StudentSpaceController.php:183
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
* @see app/Http/Controllers/StudentSpaceController.php:183
* @route '/student/packages'
*/
packages.url = (options?: RouteQueryOptions) => {
    return packages.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\StudentSpaceController::packages
* @see app/Http/Controllers/StudentSpaceController.php:183
* @route '/student/packages'
*/
packages.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: packages.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::packages
* @see app/Http/Controllers/StudentSpaceController.php:183
* @route '/student/packages'
*/
packages.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: packages.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::packages
* @see app/Http/Controllers/StudentSpaceController.php:183
* @route '/student/packages'
*/
const packagesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: packages.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::packages
* @see app/Http/Controllers/StudentSpaceController.php:183
* @route '/student/packages'
*/
packagesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: packages.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\StudentSpaceController::packages
* @see app/Http/Controllers/StudentSpaceController.php:183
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

const student = {
    dashboard: Object.assign(dashboard, dashboard),
    programs: Object.assign(programs, programs),
    calendar: Object.assign(calendar, calendar),
    chat: Object.assign(chat, chat),
    homework: Object.assign(homework, homework160203),
    messages: Object.assign(messages, messages4ba6e9),
    book: Object.assign(book, book34ad2c),
    packages: Object.assign(packages, packages418416),
    payments: Object.assign(payments, payments4e2b3d),
}

export default student