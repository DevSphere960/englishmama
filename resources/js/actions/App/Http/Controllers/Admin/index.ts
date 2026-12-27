import DemoLessonController from './DemoLessonController'
import ShopPageController from './ShopPageController'
import PdfSignatureController from './PdfSignatureController'
import EmailSettingsController from './EmailSettingsController'
import CalendarController from './CalendarController'
import BookingsController from './BookingsController'
import PaymentHistoryController from './PaymentHistoryController'
import StudentsController from './StudentsController'
import EnrollmentController from './EnrollmentController'
import RevenueController from './RevenueController'
import CouponsController from './CouponsController'
import ChatController from './ChatController'
import HomeworkController from './HomeworkController'
import MessagesController from './MessagesController'

const Admin = {
    DemoLessonController: Object.assign(DemoLessonController, DemoLessonController),
    ShopPageController: Object.assign(ShopPageController, ShopPageController),
    PdfSignatureController: Object.assign(PdfSignatureController, PdfSignatureController),
    EmailSettingsController: Object.assign(EmailSettingsController, EmailSettingsController),
    CalendarController: Object.assign(CalendarController, CalendarController),
    BookingsController: Object.assign(BookingsController, BookingsController),
    PaymentHistoryController: Object.assign(PaymentHistoryController, PaymentHistoryController),
    StudentsController: Object.assign(StudentsController, StudentsController),
    EnrollmentController: Object.assign(EnrollmentController, EnrollmentController),
    RevenueController: Object.assign(RevenueController, RevenueController),
    CouponsController: Object.assign(CouponsController, CouponsController),
    ChatController: Object.assign(ChatController, ChatController),
    HomeworkController: Object.assign(HomeworkController, HomeworkController),
    MessagesController: Object.assign(MessagesController, MessagesController),
}

export default Admin