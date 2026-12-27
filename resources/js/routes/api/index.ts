import booking from './booking'
import comments from './comments'
import checkout from './checkout'
import enquiries from './enquiries'
import coupons from './coupons'

const api = {
    booking: Object.assign(booking, booking),
    comments: Object.assign(comments, comments),
    checkout: Object.assign(checkout, checkout),
    enquiries: Object.assign(enquiries, enquiries),
    coupons: Object.assign(coupons, coupons),
}

export default api