import HomeController from './HomeController'
import PageController from './PageController'
import ShopController from './ShopController'
import Admin from './Admin'
import BookingController from './BookingController'
import CommentController from './CommentController'
import CheckoutController from './CheckoutController'
import EnquiryController from './EnquiryController'
import GoogleAuthController from './GoogleAuthController'
import Auth from './Auth'
import StudentDashboardController from './StudentDashboardController'
import StudentSpaceController from './StudentSpaceController'
import StudentHomeworkController from './StudentHomeworkController'
import StudentPaymentController from './StudentPaymentController'
import AdminDashboardController from './AdminDashboardController'
import ChunkUploadController from './ChunkUploadController'
import Settings from './Settings'

const Controllers = {
    HomeController: Object.assign(HomeController, HomeController),
    PageController: Object.assign(PageController, PageController),
    ShopController: Object.assign(ShopController, ShopController),
    Admin: Object.assign(Admin, Admin),
    BookingController: Object.assign(BookingController, BookingController),
    CommentController: Object.assign(CommentController, CommentController),
    CheckoutController: Object.assign(CheckoutController, CheckoutController),
    EnquiryController: Object.assign(EnquiryController, EnquiryController),
    GoogleAuthController: Object.assign(GoogleAuthController, GoogleAuthController),
    Auth: Object.assign(Auth, Auth),
    StudentDashboardController: Object.assign(StudentDashboardController, StudentDashboardController),
    StudentSpaceController: Object.assign(StudentSpaceController, StudentSpaceController),
    StudentHomeworkController: Object.assign(StudentHomeworkController, StudentHomeworkController),
    StudentPaymentController: Object.assign(StudentPaymentController, StudentPaymentController),
    AdminDashboardController: Object.assign(AdminDashboardController, AdminDashboardController),
    ChunkUploadController: Object.assign(ChunkUploadController, ChunkUploadController),
    Settings: Object.assign(Settings, Settings),
}

export default Controllers