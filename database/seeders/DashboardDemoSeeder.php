<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\Comment;
use App\Models\Coupon;
use App\Models\Enquiry;
use App\Models\Order;
use App\Models\StudentNote;
use App\Models\StudentProfile;
use App\Models\User;
use App\Support\Availability;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * Optional demo data so the coach dashboard has something to show
 * (bookings, orders, coupons, enquiries, CRM notes). Not run by default:
 *
 *   php artisan db:seed --class=DashboardDemoSeeder
 */
class DashboardDemoSeeder extends Seeder
{
    public function run(): void
    {
        mt_srand(42);

        $students = [
            ['Alicja Majewska', 'alicja@example.pl', '+48 501 112 233', 'Intermediate (B1-B2)'],
            ['Tomasz Nowak', 'tomasz@example.pl', '+48 602 334 455', 'Advanced (C1-C2)'],
            ['Kasia Wiśniewska', 'kasia@example.pl', '+48 503 556 677', 'Beginner (A1-A2)'],
            ['Piotr Zieliński', 'piotr@example.pl', null, 'Intermediate (B1-B2)'],
            ['Magda Kowalczyk', 'magda@example.pl', '+48 505 778 899', 'Intermediate (B1-B2)'],
            ['Ewa Lewandowska', 'ewa@example.pl', '+48 506 990 011', 'Advanced (C1-C2)'],
            ['Marek Wójcik', 'marek@example.pl', null, 'Beginner (A1-A2)'],
            ['Ola Kamińska', 'ola@example.pl', '+48 508 223 344', 'Intermediate (B1-B2)'],
        ];
        $types = ['free_consultation', '1to1', '1to1', 'conversational', 'business'];
        $platforms = ['zoom', 'google_meet', 'zoom', 'whatsapp'];

        // Bookings: the last 5 months and the next 3 weeks
        for ($i = 0; $i < 90; $i++) {
            [$name, $email, $phone, $level] = $students[mt_rand(0, count($students) - 1)];
            $date = Carbon::today()->addDays(mt_rand(-150, 21));
            if ($date->isSunday()) {
                $date->addDay();
            }
            $slot = Availability::SLOTS[mt_rand(0, count(Availability::SLOTS) - 1)];

            if (Booking::whereDate('booking_date', $date->toDateString())->where('time_slot', $slot)->exists()) {
                continue;
            }

            $status = $date->isPast() && ! $date->isToday()
                ? (mt_rand(1, 10) > 1 ? 'completed' : 'cancelled')
                : (mt_rand(1, 4) === 1 ? 'pending' : 'confirmed');

            Booking::create([
                'student_name' => $name,
                'student_email' => $email,
                'student_phone' => $phone,
                'booking_date' => $date->toDateString(),
                'time_slot' => $slot,
                'timezone' => 'Poland (CET)',
                'lesson_type' => $types[mt_rand(0, count($types) - 1)],
                'platform' => $platforms[mt_rand(0, count($platforms) - 1)],
                'english_level' => $level,
                'status' => $status,
                'meeting_link' => 'https://zoom.us/j/demo-'.mt_rand(100000000, 999999999),
            ]);
        }

        // Orders: the last 12 months, growing towards today
        $products = [
            ['1-to-1 Coaching (1 hour)', 45], ['1-to-1 Pack of 4', 160], ['Group Speaking Club', 18],
            ['Business English Intensive', 220], ['British Slang & Idioms PDF', 4.99], ['Travel Roleplay Guide', 6.99],
        ];
        $coupon = Coupon::firstOrCreate(['code' => 'WELCOME10'], ['type' => 'percent', 'value' => 10, 'description' => 'Welcome offer for new students', 'is_active' => true]);
        Coupon::firstOrCreate(['code' => 'SPRING20'], ['type' => 'fixed', 'value' => 20, 'min_total' => 100, 'description' => 'Spring promo', 'expires_at' => now()->addMonth()->toDateString(), 'is_active' => true]);

        for ($i = 0; $i < 70; $i++) {
            [$name, $email, $phone] = $students[mt_rand(0, count($students) - 1)];
            $at = Carbon::now()->subDays((int) floor(365 * (mt_rand(0, 1000) / 1000) ** 1.6))->setTime(mt_rand(8, 21), mt_rand(0, 59));
            [$product, $price] = $products[mt_rand(0, count($products) - 1)];
            $qty = $price < 20 ? mt_rand(1, 2) : 1;
            $subtotal = round($price * $qty, 2);
            $useCoupon = mt_rand(1, 6) === 1;
            $discount = $useCoupon ? $coupon->discountFor($subtotal) : 0;

            $order = new Order([
                'order_number' => 'EM-'.strtoupper(Str::random(8)),
                'customer_name' => $name,
                'customer_email' => $email,
                'customer_phone' => $phone,
                'payment_method' => mt_rand(0, 1) ? 'paypal' : 'stripe',
                'transaction_id' => 'TXN-'.strtoupper(Str::random(10)),
                'items' => [['name' => $product, 'price' => $price, 'quantity' => $qty]],
                'subtotal' => $subtotal,
                'discount' => $discount,
                'coupon_code' => $useCoupon ? $coupon->code : null,
                'total' => round($subtotal - $discount, 2),
                'currency' => 'GBP',
                'payment_status' => mt_rand(1, 12) === 1 ? 'pending' : 'completed',
            ]);
            $order->created_at = $at;
            $order->updated_at = $at;
            $order->save();

            if ($useCoupon && $order->payment_status === 'completed') {
                $coupon->increment('used_count');
            }
        }

        // CRM
        StudentProfile::updateOrCreate(['email' => 'alicja@example.pl'], ['goal' => 'Pass a job interview in English for a London company.', 'tags' => ['interview', 'IT']]);
        StudentProfile::updateOrCreate(['email' => 'tomasz@example.pl'], ['stage' => 'alumni', 'goal' => 'Polish business presentations.', 'tags' => ['business']]);
        $coach = User::where('role', 'admin')->first();
        StudentNote::firstOrCreate(['email' => 'alicja@example.pl', 'body' => 'Great progress with past tenses. Next: interview role-play and "tell me about yourself".'], ['author_id' => $coach?->id]);

        // Enquiries from the contact page
        foreach ([
            ['Natalia Dąbrowska', 'natalia@example.pl', 'lessons', 'Hi! I would like to improve my speaking before moving to Manchester. Do you have evening slots?', 'email', 'new'],
            ['Firma ABC Sp. z o.o.', 'hr@abc.example.pl', 'business', 'We are looking for a Business English course for 6 people in our team.', 'email', 'new'],
            ['Bartek', 'bartek@example.pl', 'other', 'Can I pay for lessons monthly?', 'whatsapp', 'replied'],
        ] as [$n, $e, $t, $m, $c, $st]) {
            Enquiry::firstOrCreate(['email' => $e], ['name' => $n, 'topic' => $t, 'message' => $m, 'channel' => $c, 'status' => $st]);
        }

        // One review waiting for approval
        Comment::firstOrCreate(['email' => 'ola@example.pl'], ['name' => 'Ola K.', 'content' => 'Lessons are so much fun, I finally speak without fear!', 'rating' => 5, 'is_approved' => false]);
    }
}
