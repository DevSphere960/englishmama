import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
import shopPage4765b3 from './shop-page'
import signPdfFb934a from './sign-pdf'
import signature4da04c from './signature'
import email85aaee from './email'
import calendarFa95d0 from './calendar'
import enquiriesB434d0 from './enquiries'
import bookings743b13 from './bookings'
import payments4e2b3d from './payments'
import students4fe9ea from './students'
import enrollments from './enrollments'
import revenueE0a9df from './revenue'
import coupons07cb40 from './coupons'
import chatB2e4da from './chat'
import homework160203 from './homework'
import messages4ba6e9 from './messages'
import categories08bc8d from './categories'
import stories73b158 from './stories'
import demoLessons4d6dc8 from './demo-lessons'
import packages418416 from './packages'
import seoC41c0c from './seo'
import settings69f00b from './settings'
import materials from './materials'
import comments from './comments'
import uploads from './uploads'
/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/coach/thumbnails'
*/
export const thumbnails = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: thumbnails.url(options),
    method: 'get',
})

thumbnails.definition = {
    methods: ["get","head"],
    url: '/coach/thumbnails',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/coach/thumbnails'
*/
thumbnails.url = (options?: RouteQueryOptions) => {
    return thumbnails.definition.url + queryParams(options)
}

/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/coach/thumbnails'
*/
thumbnails.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: thumbnails.url(options),
    method: 'get',
})

/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/coach/thumbnails'
*/
thumbnails.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: thumbnails.url(options),
    method: 'head',
})

/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/coach/thumbnails'
*/
const thumbnailsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: thumbnails.url(options),
    method: 'get',
})

/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/coach/thumbnails'
*/
thumbnailsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: thumbnails.url(options),
    method: 'get',
})

/**
* @see \Inertia\Controller::__invoke
* @see vendor/inertiajs/inertia-laravel/src/Controller.php:13
* @route '/coach/thumbnails'
*/
thumbnailsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: thumbnails.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

thumbnails.form = thumbnailsForm

/**
* @see \App\Http\Controllers\Admin\ShopPageController::shopPage
* @see app/Http/Controllers/Admin/ShopPageController.php:14
* @route '/coach/shop-page'
*/
export const shopPage = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: shopPage.url(options),
    method: 'get',
})

shopPage.definition = {
    methods: ["get","head"],
    url: '/coach/shop-page',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\ShopPageController::shopPage
* @see app/Http/Controllers/Admin/ShopPageController.php:14
* @route '/coach/shop-page'
*/
shopPage.url = (options?: RouteQueryOptions) => {
    return shopPage.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ShopPageController::shopPage
* @see app/Http/Controllers/Admin/ShopPageController.php:14
* @route '/coach/shop-page'
*/
shopPage.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: shopPage.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\ShopPageController::shopPage
* @see app/Http/Controllers/Admin/ShopPageController.php:14
* @route '/coach/shop-page'
*/
shopPage.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: shopPage.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\ShopPageController::shopPage
* @see app/Http/Controllers/Admin/ShopPageController.php:14
* @route '/coach/shop-page'
*/
const shopPageForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: shopPage.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\ShopPageController::shopPage
* @see app/Http/Controllers/Admin/ShopPageController.php:14
* @route '/coach/shop-page'
*/
shopPageForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: shopPage.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\ShopPageController::shopPage
* @see app/Http/Controllers/Admin/ShopPageController.php:14
* @route '/coach/shop-page'
*/
shopPageForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: shopPage.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

shopPage.form = shopPageForm

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::signPdf
* @see app/Http/Controllers/Admin/PdfSignatureController.php:21
* @route '/coach/sign-pdf'
*/
export const signPdf = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: signPdf.url(options),
    method: 'get',
})

signPdf.definition = {
    methods: ["get","head"],
    url: '/coach/sign-pdf',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::signPdf
* @see app/Http/Controllers/Admin/PdfSignatureController.php:21
* @route '/coach/sign-pdf'
*/
signPdf.url = (options?: RouteQueryOptions) => {
    return signPdf.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::signPdf
* @see app/Http/Controllers/Admin/PdfSignatureController.php:21
* @route '/coach/sign-pdf'
*/
signPdf.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: signPdf.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::signPdf
* @see app/Http/Controllers/Admin/PdfSignatureController.php:21
* @route '/coach/sign-pdf'
*/
signPdf.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: signPdf.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::signPdf
* @see app/Http/Controllers/Admin/PdfSignatureController.php:21
* @route '/coach/sign-pdf'
*/
const signPdfForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: signPdf.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::signPdf
* @see app/Http/Controllers/Admin/PdfSignatureController.php:21
* @route '/coach/sign-pdf'
*/
signPdfForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: signPdf.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::signPdf
* @see app/Http/Controllers/Admin/PdfSignatureController.php:21
* @route '/coach/sign-pdf'
*/
signPdfForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: signPdf.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

signPdf.form = signPdfForm

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::signature
* @see app/Http/Controllers/Admin/PdfSignatureController.php:92
* @route '/coach/signature'
*/
export const signature = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: signature.url(options),
    method: 'get',
})

signature.definition = {
    methods: ["get","head"],
    url: '/coach/signature',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::signature
* @see app/Http/Controllers/Admin/PdfSignatureController.php:92
* @route '/coach/signature'
*/
signature.url = (options?: RouteQueryOptions) => {
    return signature.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::signature
* @see app/Http/Controllers/Admin/PdfSignatureController.php:92
* @route '/coach/signature'
*/
signature.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: signature.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::signature
* @see app/Http/Controllers/Admin/PdfSignatureController.php:92
* @route '/coach/signature'
*/
signature.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: signature.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::signature
* @see app/Http/Controllers/Admin/PdfSignatureController.php:92
* @route '/coach/signature'
*/
const signatureForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: signature.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::signature
* @see app/Http/Controllers/Admin/PdfSignatureController.php:92
* @route '/coach/signature'
*/
signatureForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: signature.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PdfSignatureController::signature
* @see app/Http/Controllers/Admin/PdfSignatureController.php:92
* @route '/coach/signature'
*/
signatureForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: signature.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

signature.form = signatureForm

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::email
* @see app/Http/Controllers/Admin/EmailSettingsController.php:17
* @route '/coach/email'
*/
export const email = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: email.url(options),
    method: 'get',
})

email.definition = {
    methods: ["get","head"],
    url: '/coach/email',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::email
* @see app/Http/Controllers/Admin/EmailSettingsController.php:17
* @route '/coach/email'
*/
email.url = (options?: RouteQueryOptions) => {
    return email.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::email
* @see app/Http/Controllers/Admin/EmailSettingsController.php:17
* @route '/coach/email'
*/
email.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: email.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::email
* @see app/Http/Controllers/Admin/EmailSettingsController.php:17
* @route '/coach/email'
*/
email.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: email.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::email
* @see app/Http/Controllers/Admin/EmailSettingsController.php:17
* @route '/coach/email'
*/
const emailForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: email.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::email
* @see app/Http/Controllers/Admin/EmailSettingsController.php:17
* @route '/coach/email'
*/
emailForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: email.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\EmailSettingsController::email
* @see app/Http/Controllers/Admin/EmailSettingsController.php:17
* @route '/coach/email'
*/
emailForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: email.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

email.form = emailForm

/**
* @see \App\Http\Controllers\Admin\CalendarController::calendar
* @see app/Http/Controllers/Admin/CalendarController.php:22
* @route '/coach/calendar'
*/
export const calendar = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: calendar.url(options),
    method: 'get',
})

calendar.definition = {
    methods: ["get","head"],
    url: '/coach/calendar',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\CalendarController::calendar
* @see app/Http/Controllers/Admin/CalendarController.php:22
* @route '/coach/calendar'
*/
calendar.url = (options?: RouteQueryOptions) => {
    return calendar.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CalendarController::calendar
* @see app/Http/Controllers/Admin/CalendarController.php:22
* @route '/coach/calendar'
*/
calendar.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: calendar.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::calendar
* @see app/Http/Controllers/Admin/CalendarController.php:22
* @route '/coach/calendar'
*/
calendar.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: calendar.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::calendar
* @see app/Http/Controllers/Admin/CalendarController.php:22
* @route '/coach/calendar'
*/
const calendarForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: calendar.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::calendar
* @see app/Http/Controllers/Admin/CalendarController.php:22
* @route '/coach/calendar'
*/
calendarForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: calendar.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\CalendarController::calendar
* @see app/Http/Controllers/Admin/CalendarController.php:22
* @route '/coach/calendar'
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
* @see \App\Http\Controllers\EnquiryController::enquiries
* @see app/Http/Controllers/EnquiryController.php:41
* @route '/coach/enquiries'
*/
export const enquiries = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: enquiries.url(options),
    method: 'get',
})

enquiries.definition = {
    methods: ["get","head"],
    url: '/coach/enquiries',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\EnquiryController::enquiries
* @see app/Http/Controllers/EnquiryController.php:41
* @route '/coach/enquiries'
*/
enquiries.url = (options?: RouteQueryOptions) => {
    return enquiries.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\EnquiryController::enquiries
* @see app/Http/Controllers/EnquiryController.php:41
* @route '/coach/enquiries'
*/
enquiries.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: enquiries.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\EnquiryController::enquiries
* @see app/Http/Controllers/EnquiryController.php:41
* @route '/coach/enquiries'
*/
enquiries.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: enquiries.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\EnquiryController::enquiries
* @see app/Http/Controllers/EnquiryController.php:41
* @route '/coach/enquiries'
*/
const enquiriesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: enquiries.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\EnquiryController::enquiries
* @see app/Http/Controllers/EnquiryController.php:41
* @route '/coach/enquiries'
*/
enquiriesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: enquiries.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\EnquiryController::enquiries
* @see app/Http/Controllers/EnquiryController.php:41
* @route '/coach/enquiries'
*/
enquiriesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: enquiries.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

enquiries.form = enquiriesForm

/**
* @see \App\Http\Controllers\Admin\BookingsController::bookings
* @see app/Http/Controllers/Admin/BookingsController.php:13
* @route '/coach/bookings'
*/
export const bookings = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: bookings.url(options),
    method: 'get',
})

bookings.definition = {
    methods: ["get","head"],
    url: '/coach/bookings',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\BookingsController::bookings
* @see app/Http/Controllers/Admin/BookingsController.php:13
* @route '/coach/bookings'
*/
bookings.url = (options?: RouteQueryOptions) => {
    return bookings.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\BookingsController::bookings
* @see app/Http/Controllers/Admin/BookingsController.php:13
* @route '/coach/bookings'
*/
bookings.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: bookings.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\BookingsController::bookings
* @see app/Http/Controllers/Admin/BookingsController.php:13
* @route '/coach/bookings'
*/
bookings.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: bookings.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\BookingsController::bookings
* @see app/Http/Controllers/Admin/BookingsController.php:13
* @route '/coach/bookings'
*/
const bookingsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: bookings.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\BookingsController::bookings
* @see app/Http/Controllers/Admin/BookingsController.php:13
* @route '/coach/bookings'
*/
bookingsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: bookings.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\BookingsController::bookings
* @see app/Http/Controllers/Admin/BookingsController.php:13
* @route '/coach/bookings'
*/
bookingsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: bookings.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

bookings.form = bookingsForm

/**
* @see \App\Http\Controllers\Admin\PaymentHistoryController::payments
* @see app/Http/Controllers/Admin/PaymentHistoryController.php:26
* @route '/coach/payments'
*/
export const payments = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: payments.url(options),
    method: 'get',
})

payments.definition = {
    methods: ["get","head"],
    url: '/coach/payments',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\PaymentHistoryController::payments
* @see app/Http/Controllers/Admin/PaymentHistoryController.php:26
* @route '/coach/payments'
*/
payments.url = (options?: RouteQueryOptions) => {
    return payments.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\PaymentHistoryController::payments
* @see app/Http/Controllers/Admin/PaymentHistoryController.php:26
* @route '/coach/payments'
*/
payments.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: payments.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PaymentHistoryController::payments
* @see app/Http/Controllers/Admin/PaymentHistoryController.php:26
* @route '/coach/payments'
*/
payments.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: payments.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\PaymentHistoryController::payments
* @see app/Http/Controllers/Admin/PaymentHistoryController.php:26
* @route '/coach/payments'
*/
const paymentsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: payments.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PaymentHistoryController::payments
* @see app/Http/Controllers/Admin/PaymentHistoryController.php:26
* @route '/coach/payments'
*/
paymentsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: payments.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\PaymentHistoryController::payments
* @see app/Http/Controllers/Admin/PaymentHistoryController.php:26
* @route '/coach/payments'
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

/**
* @see \App\Http\Controllers\Admin\StudentsController::students
* @see app/Http/Controllers/Admin/StudentsController.php:21
* @route '/coach/students'
*/
export const students = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: students.url(options),
    method: 'get',
})

students.definition = {
    methods: ["get","head"],
    url: '/coach/students',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\StudentsController::students
* @see app/Http/Controllers/Admin/StudentsController.php:21
* @route '/coach/students'
*/
students.url = (options?: RouteQueryOptions) => {
    return students.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\StudentsController::students
* @see app/Http/Controllers/Admin/StudentsController.php:21
* @route '/coach/students'
*/
students.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: students.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::students
* @see app/Http/Controllers/Admin/StudentsController.php:21
* @route '/coach/students'
*/
students.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: students.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::students
* @see app/Http/Controllers/Admin/StudentsController.php:21
* @route '/coach/students'
*/
const studentsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: students.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::students
* @see app/Http/Controllers/Admin/StudentsController.php:21
* @route '/coach/students'
*/
studentsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: students.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\StudentsController::students
* @see app/Http/Controllers/Admin/StudentsController.php:21
* @route '/coach/students'
*/
studentsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: students.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

students.form = studentsForm

/**
* @see \App\Http\Controllers\Admin\RevenueController::revenue
* @see app/Http/Controllers/Admin/RevenueController.php:26
* @route '/coach/revenue'
*/
export const revenue = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: revenue.url(options),
    method: 'get',
})

revenue.definition = {
    methods: ["get","head"],
    url: '/coach/revenue',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\RevenueController::revenue
* @see app/Http/Controllers/Admin/RevenueController.php:26
* @route '/coach/revenue'
*/
revenue.url = (options?: RouteQueryOptions) => {
    return revenue.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\RevenueController::revenue
* @see app/Http/Controllers/Admin/RevenueController.php:26
* @route '/coach/revenue'
*/
revenue.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: revenue.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\RevenueController::revenue
* @see app/Http/Controllers/Admin/RevenueController.php:26
* @route '/coach/revenue'
*/
revenue.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: revenue.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\RevenueController::revenue
* @see app/Http/Controllers/Admin/RevenueController.php:26
* @route '/coach/revenue'
*/
const revenueForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: revenue.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\RevenueController::revenue
* @see app/Http/Controllers/Admin/RevenueController.php:26
* @route '/coach/revenue'
*/
revenueForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: revenue.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\RevenueController::revenue
* @see app/Http/Controllers/Admin/RevenueController.php:26
* @route '/coach/revenue'
*/
revenueForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: revenue.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

revenue.form = revenueForm

/**
* @see \App\Http\Controllers\Admin\CouponsController::coupons
* @see app/Http/Controllers/Admin/CouponsController.php:16
* @route '/coach/coupons'
*/
export const coupons = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: coupons.url(options),
    method: 'get',
})

coupons.definition = {
    methods: ["get","head"],
    url: '/coach/coupons',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\CouponsController::coupons
* @see app/Http/Controllers/Admin/CouponsController.php:16
* @route '/coach/coupons'
*/
coupons.url = (options?: RouteQueryOptions) => {
    return coupons.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\CouponsController::coupons
* @see app/Http/Controllers/Admin/CouponsController.php:16
* @route '/coach/coupons'
*/
coupons.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: coupons.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\CouponsController::coupons
* @see app/Http/Controllers/Admin/CouponsController.php:16
* @route '/coach/coupons'
*/
coupons.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: coupons.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\CouponsController::coupons
* @see app/Http/Controllers/Admin/CouponsController.php:16
* @route '/coach/coupons'
*/
const couponsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: coupons.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\CouponsController::coupons
* @see app/Http/Controllers/Admin/CouponsController.php:16
* @route '/coach/coupons'
*/
couponsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: coupons.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\CouponsController::coupons
* @see app/Http/Controllers/Admin/CouponsController.php:16
* @route '/coach/coupons'
*/
couponsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: coupons.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

coupons.form = couponsForm

/**
* @see \App\Http\Controllers\Admin\ChatController::chat
* @see app/Http/Controllers/Admin/ChatController.php:18
* @route '/coach/chat'
*/
export const chat = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: chat.url(options),
    method: 'get',
})

chat.definition = {
    methods: ["get","head"],
    url: '/coach/chat',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\ChatController::chat
* @see app/Http/Controllers/Admin/ChatController.php:18
* @route '/coach/chat'
*/
chat.url = (options?: RouteQueryOptions) => {
    return chat.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\ChatController::chat
* @see app/Http/Controllers/Admin/ChatController.php:18
* @route '/coach/chat'
*/
chat.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: chat.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\ChatController::chat
* @see app/Http/Controllers/Admin/ChatController.php:18
* @route '/coach/chat'
*/
chat.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: chat.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\ChatController::chat
* @see app/Http/Controllers/Admin/ChatController.php:18
* @route '/coach/chat'
*/
const chatForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: chat.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\ChatController::chat
* @see app/Http/Controllers/Admin/ChatController.php:18
* @route '/coach/chat'
*/
chatForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: chat.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\ChatController::chat
* @see app/Http/Controllers/Admin/ChatController.php:18
* @route '/coach/chat'
*/
chatForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: chat.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

chat.form = chatForm

/**
* @see \App\Http\Controllers\Admin\HomeworkController::homework
* @see app/Http/Controllers/Admin/HomeworkController.php:24
* @route '/coach/homework'
*/
export const homework = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: homework.url(options),
    method: 'get',
})

homework.definition = {
    methods: ["get","head"],
    url: '/coach/homework',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\HomeworkController::homework
* @see app/Http/Controllers/Admin/HomeworkController.php:24
* @route '/coach/homework'
*/
homework.url = (options?: RouteQueryOptions) => {
    return homework.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\HomeworkController::homework
* @see app/Http/Controllers/Admin/HomeworkController.php:24
* @route '/coach/homework'
*/
homework.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: homework.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::homework
* @see app/Http/Controllers/Admin/HomeworkController.php:24
* @route '/coach/homework'
*/
homework.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: homework.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::homework
* @see app/Http/Controllers/Admin/HomeworkController.php:24
* @route '/coach/homework'
*/
const homeworkForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: homework.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::homework
* @see app/Http/Controllers/Admin/HomeworkController.php:24
* @route '/coach/homework'
*/
homeworkForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: homework.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\HomeworkController::homework
* @see app/Http/Controllers/Admin/HomeworkController.php:24
* @route '/coach/homework'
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
* @see \App\Http\Controllers\Admin\MessagesController::messages
* @see app/Http/Controllers/Admin/MessagesController.php:27
* @route '/coach/messages'
*/
export const messages = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: messages.url(options),
    method: 'get',
})

messages.definition = {
    methods: ["get","head"],
    url: '/coach/messages',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\MessagesController::messages
* @see app/Http/Controllers/Admin/MessagesController.php:27
* @route '/coach/messages'
*/
messages.url = (options?: RouteQueryOptions) => {
    return messages.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\MessagesController::messages
* @see app/Http/Controllers/Admin/MessagesController.php:27
* @route '/coach/messages'
*/
messages.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: messages.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\MessagesController::messages
* @see app/Http/Controllers/Admin/MessagesController.php:27
* @route '/coach/messages'
*/
messages.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: messages.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\MessagesController::messages
* @see app/Http/Controllers/Admin/MessagesController.php:27
* @route '/coach/messages'
*/
const messagesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: messages.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\MessagesController::messages
* @see app/Http/Controllers/Admin/MessagesController.php:27
* @route '/coach/messages'
*/
messagesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: messages.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\MessagesController::messages
* @see app/Http/Controllers/Admin/MessagesController.php:27
* @route '/coach/messages'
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
* @see \App\Http\Controllers\AdminDashboardController::categories
* @see app/Http/Controllers/AdminDashboardController.php:30
* @route '/coach/categories'
*/
export const categories = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: categories.url(options),
    method: 'get',
})

categories.definition = {
    methods: ["get","head"],
    url: '/coach/categories',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::categories
* @see app/Http/Controllers/AdminDashboardController.php:30
* @route '/coach/categories'
*/
categories.url = (options?: RouteQueryOptions) => {
    return categories.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::categories
* @see app/Http/Controllers/AdminDashboardController.php:30
* @route '/coach/categories'
*/
categories.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: categories.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::categories
* @see app/Http/Controllers/AdminDashboardController.php:30
* @route '/coach/categories'
*/
categories.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: categories.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::categories
* @see app/Http/Controllers/AdminDashboardController.php:30
* @route '/coach/categories'
*/
const categoriesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: categories.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::categories
* @see app/Http/Controllers/AdminDashboardController.php:30
* @route '/coach/categories'
*/
categoriesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: categories.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::categories
* @see app/Http/Controllers/AdminDashboardController.php:30
* @route '/coach/categories'
*/
categoriesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: categories.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

categories.form = categoriesForm

/**
* @see \App\Http\Controllers\AdminDashboardController::stories
* @see app/Http/Controllers/AdminDashboardController.php:93
* @route '/coach/stories'
*/
export const stories = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: stories.url(options),
    method: 'get',
})

stories.definition = {
    methods: ["get","head"],
    url: '/coach/stories',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::stories
* @see app/Http/Controllers/AdminDashboardController.php:93
* @route '/coach/stories'
*/
stories.url = (options?: RouteQueryOptions) => {
    return stories.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::stories
* @see app/Http/Controllers/AdminDashboardController.php:93
* @route '/coach/stories'
*/
stories.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: stories.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::stories
* @see app/Http/Controllers/AdminDashboardController.php:93
* @route '/coach/stories'
*/
stories.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: stories.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::stories
* @see app/Http/Controllers/AdminDashboardController.php:93
* @route '/coach/stories'
*/
const storiesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: stories.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::stories
* @see app/Http/Controllers/AdminDashboardController.php:93
* @route '/coach/stories'
*/
storiesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: stories.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::stories
* @see app/Http/Controllers/AdminDashboardController.php:93
* @route '/coach/stories'
*/
storiesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: stories.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

stories.form = storiesForm

/**
* @see \App\Http\Controllers\AdminDashboardController::worksheets
* @see app/Http/Controllers/AdminDashboardController.php:102
* @route '/coach/worksheets'
*/
export const worksheets = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: worksheets.url(options),
    method: 'get',
})

worksheets.definition = {
    methods: ["get","head"],
    url: '/coach/worksheets',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::worksheets
* @see app/Http/Controllers/AdminDashboardController.php:102
* @route '/coach/worksheets'
*/
worksheets.url = (options?: RouteQueryOptions) => {
    return worksheets.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::worksheets
* @see app/Http/Controllers/AdminDashboardController.php:102
* @route '/coach/worksheets'
*/
worksheets.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: worksheets.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::worksheets
* @see app/Http/Controllers/AdminDashboardController.php:102
* @route '/coach/worksheets'
*/
worksheets.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: worksheets.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::worksheets
* @see app/Http/Controllers/AdminDashboardController.php:102
* @route '/coach/worksheets'
*/
const worksheetsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: worksheets.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::worksheets
* @see app/Http/Controllers/AdminDashboardController.php:102
* @route '/coach/worksheets'
*/
worksheetsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: worksheets.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::worksheets
* @see app/Http/Controllers/AdminDashboardController.php:102
* @route '/coach/worksheets'
*/
worksheetsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: worksheets.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

worksheets.form = worksheetsForm

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::demoLessons
* @see app/Http/Controllers/Admin/DemoLessonController.php:19
* @route '/coach/demo-lessons'
*/
export const demoLessons = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: demoLessons.url(options),
    method: 'get',
})

demoLessons.definition = {
    methods: ["get","head"],
    url: '/coach/demo-lessons',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::demoLessons
* @see app/Http/Controllers/Admin/DemoLessonController.php:19
* @route '/coach/demo-lessons'
*/
demoLessons.url = (options?: RouteQueryOptions) => {
    return demoLessons.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::demoLessons
* @see app/Http/Controllers/Admin/DemoLessonController.php:19
* @route '/coach/demo-lessons'
*/
demoLessons.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: demoLessons.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::demoLessons
* @see app/Http/Controllers/Admin/DemoLessonController.php:19
* @route '/coach/demo-lessons'
*/
demoLessons.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: demoLessons.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::demoLessons
* @see app/Http/Controllers/Admin/DemoLessonController.php:19
* @route '/coach/demo-lessons'
*/
const demoLessonsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: demoLessons.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::demoLessons
* @see app/Http/Controllers/Admin/DemoLessonController.php:19
* @route '/coach/demo-lessons'
*/
demoLessonsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: demoLessons.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\Admin\DemoLessonController::demoLessons
* @see app/Http/Controllers/Admin/DemoLessonController.php:19
* @route '/coach/demo-lessons'
*/
demoLessonsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: demoLessons.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

demoLessons.form = demoLessonsForm

/**
* @see \App\Http\Controllers\AdminDashboardController::packages
* @see app/Http/Controllers/AdminDashboardController.php:111
* @route '/coach/packages'
*/
export const packages = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: packages.url(options),
    method: 'get',
})

packages.definition = {
    methods: ["get","head"],
    url: '/coach/packages',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::packages
* @see app/Http/Controllers/AdminDashboardController.php:111
* @route '/coach/packages'
*/
packages.url = (options?: RouteQueryOptions) => {
    return packages.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::packages
* @see app/Http/Controllers/AdminDashboardController.php:111
* @route '/coach/packages'
*/
packages.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: packages.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::packages
* @see app/Http/Controllers/AdminDashboardController.php:111
* @route '/coach/packages'
*/
packages.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: packages.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::packages
* @see app/Http/Controllers/AdminDashboardController.php:111
* @route '/coach/packages'
*/
const packagesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: packages.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::packages
* @see app/Http/Controllers/AdminDashboardController.php:111
* @route '/coach/packages'
*/
packagesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: packages.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::packages
* @see app/Http/Controllers/AdminDashboardController.php:111
* @route '/coach/packages'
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
* @see \App\Http\Controllers\AdminDashboardController::reviews
* @see app/Http/Controllers/AdminDashboardController.php:119
* @route '/coach/reviews'
*/
export const reviews = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: reviews.url(options),
    method: 'get',
})

reviews.definition = {
    methods: ["get","head"],
    url: '/coach/reviews',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::reviews
* @see app/Http/Controllers/AdminDashboardController.php:119
* @route '/coach/reviews'
*/
reviews.url = (options?: RouteQueryOptions) => {
    return reviews.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::reviews
* @see app/Http/Controllers/AdminDashboardController.php:119
* @route '/coach/reviews'
*/
reviews.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: reviews.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::reviews
* @see app/Http/Controllers/AdminDashboardController.php:119
* @route '/coach/reviews'
*/
reviews.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: reviews.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::reviews
* @see app/Http/Controllers/AdminDashboardController.php:119
* @route '/coach/reviews'
*/
const reviewsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: reviews.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::reviews
* @see app/Http/Controllers/AdminDashboardController.php:119
* @route '/coach/reviews'
*/
reviewsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: reviews.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::reviews
* @see app/Http/Controllers/AdminDashboardController.php:119
* @route '/coach/reviews'
*/
reviewsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: reviews.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

reviews.form = reviewsForm

/**
* @see \App\Http\Controllers\AdminDashboardController::seo
* @see app/Http/Controllers/AdminDashboardController.php:126
* @route '/coach/seo'
*/
export const seo = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: seo.url(options),
    method: 'get',
})

seo.definition = {
    methods: ["get","head"],
    url: '/coach/seo',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::seo
* @see app/Http/Controllers/AdminDashboardController.php:126
* @route '/coach/seo'
*/
seo.url = (options?: RouteQueryOptions) => {
    return seo.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::seo
* @see app/Http/Controllers/AdminDashboardController.php:126
* @route '/coach/seo'
*/
seo.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: seo.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::seo
* @see app/Http/Controllers/AdminDashboardController.php:126
* @route '/coach/seo'
*/
seo.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: seo.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::seo
* @see app/Http/Controllers/AdminDashboardController.php:126
* @route '/coach/seo'
*/
const seoForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: seo.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::seo
* @see app/Http/Controllers/AdminDashboardController.php:126
* @route '/coach/seo'
*/
seoForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: seo.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::seo
* @see app/Http/Controllers/AdminDashboardController.php:126
* @route '/coach/seo'
*/
seoForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: seo.url({
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery ?? {}),
        }
    }),
    method: 'get',
})

seo.form = seoForm

/**
* @see \App\Http\Controllers\AdminDashboardController::settings
* @see app/Http/Controllers/AdminDashboardController.php:192
* @route '/coach/settings'
*/
export const settings = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: settings.url(options),
    method: 'get',
})

settings.definition = {
    methods: ["get","head"],
    url: '/coach/settings',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AdminDashboardController::settings
* @see app/Http/Controllers/AdminDashboardController.php:192
* @route '/coach/settings'
*/
settings.url = (options?: RouteQueryOptions) => {
    return settings.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AdminDashboardController::settings
* @see app/Http/Controllers/AdminDashboardController.php:192
* @route '/coach/settings'
*/
settings.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: settings.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::settings
* @see app/Http/Controllers/AdminDashboardController.php:192
* @route '/coach/settings'
*/
settings.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: settings.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::settings
* @see app/Http/Controllers/AdminDashboardController.php:192
* @route '/coach/settings'
*/
const settingsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: settings.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::settings
* @see app/Http/Controllers/AdminDashboardController.php:192
* @route '/coach/settings'
*/
settingsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
    action: settings.url(options),
    method: 'get',
})

/**
* @see \App\Http\Controllers\AdminDashboardController::settings
* @see app/Http/Controllers/AdminDashboardController.php:192
* @route '/coach/settings'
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

const admin = {
    thumbnails: Object.assign(thumbnails, thumbnails),
    shopPage: Object.assign(shopPage, shopPage4765b3),
    signPdf: Object.assign(signPdf, signPdfFb934a),
    signature: Object.assign(signature, signature4da04c),
    email: Object.assign(email, email85aaee),
    calendar: Object.assign(calendar, calendarFa95d0),
    enquiries: Object.assign(enquiries, enquiriesB434d0),
    bookings: Object.assign(bookings, bookings743b13),
    payments: Object.assign(payments, payments4e2b3d),
    students: Object.assign(students, students4fe9ea),
    enrollments: Object.assign(enrollments, enrollments),
    revenue: Object.assign(revenue, revenueE0a9df),
    coupons: Object.assign(coupons, coupons07cb40),
    chat: Object.assign(chat, chatB2e4da),
    homework: Object.assign(homework, homework160203),
    messages: Object.assign(messages, messages4ba6e9),
    categories: Object.assign(categories, categories08bc8d),
    stories: Object.assign(stories, stories73b158),
    worksheets: Object.assign(worksheets, worksheets),
    demoLessons: Object.assign(demoLessons, demoLessons4d6dc8),
    packages: Object.assign(packages, packages418416),
    reviews: Object.assign(reviews, reviews),
    seo: Object.assign(seo, seoC41c0c),
    settings: Object.assign(settings, settings69f00b),
    materials: Object.assign(materials, materials),
    comments: Object.assign(comments, comments),
    uploads: Object.assign(uploads, uploads),
}

export default admin