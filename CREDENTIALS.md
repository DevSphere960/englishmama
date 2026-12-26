# English Mama: logins and links (local development)

> **Private.** Don't commit this file or upload it with the site. These are demo logins created by the database seeder. Change them before the site goes live.

## Logins

| Role           | Email                     | Password      | Dashboard                     |
| -------------- | ------------------------- | ------------- | ----------------------------- |
| Coach / admin  | `coach@englishmama.co.uk` | `password123` | http://localhost:8000/coach (coach door) |
| Student (test) | `student@example.com`     | `password123` | http://localhost:8000/student |

http://localhost:8000/dashboard sends each person to their own dashboard: coaches to `/coach`, students to `/student`.

- **Login page:** http://localhost:8000/login
- **Register (creates a student account):** http://localhost:8000/register
- **Change password:** log in, then go to **Account settings → Security** (http://localhost:8000/settings/security)

If the database is ever reset, recreate these accounts with:

```bash
php artisan migrate:fresh --seed
```

## Public website

| Page                | Link                           |
| ------------------- | ------------------------------ |
| Home                | http://localhost:8000/         |
| About               | http://localhost:8000/about    |
| Services & packages | http://localhost:8000/services |
| Book a lesson       | http://localhost:8000/booking  |
| Contact             | http://localhost:8000/contact  |

The site has one final design. The old preview links `/home-2` and `/home-3` now redirect to the homepage.

### Lesson category pages

| Category                            | Link                                          |
| ----------------------------------- | --------------------------------------------- |
| Conversational English & real slang | http://localhost:8000/category/conversational |
| Business & career English           | http://localhost:8000/category/business       |
| Grammar & Polish false friends      | http://localhost:8000/category/grammar        |
| British accent & listening          | http://localhost:8000/category/listening      |
| Travel & real-life role-plays       | http://localhost:8000/category/roleplays      |

Each category page shows 4 video lessons first. **View more lessons** loads 4 more at a time: the rest of that category first, then lessons from the other categories, tagged with their category name. The button calls `http://localhost:8000/category/{slug}/videos?offset=4`, which returns JSON.

### Still to confirm with the client

- **The second coach's name.** The About page shows her as "Co-coach" for now.
- **Copy written for the new designs:**
    - the package photo captions;
    - Mama Asia's quote in "Why Polish learners";
    - the PL→EN examples on the reason cards;
    - the category hero speech bubbles;
    - the 1-to-1 section text.
- **Photos:**
    - The funny package photos are in `public/images/fun/`.
    - The coach cutouts are in `public/images/coaches/`.

## Coach dashboard

Log in as the coach first. These pages are for coach/admin accounts only; students get a "forbidden" error.

| Section  | Page                                                 | Link                                       |
| -------- | ---------------------------------------------------- | ------------------------------------------ |
|          | Overview                                             | http://localhost:8000/coach                |
| Schedule | Calendar (lessons, availability, time off)           | http://localhost:8000/coach/calendar       |
|          | Enquiries (from the Contact form)                    | http://localhost:8000/coach/enquiries      |
|          | Bookings                                             | http://localhost:8000/coach/bookings       |
| Students | Students (CRM)                                       | http://localhost:8000/coach/students       |
|          | Messages to students                                 | http://localhost:8000/coach/messages       |
| Sales    | Revenue & orders (charts)                            | http://localhost:8000/coach/revenue        |
|          | Orders CSV download                                  | http://localhost:8000/coach/revenue/export |
|          | Coupons                                              | http://localhost:8000/coach/coupons        |
|          | Packages & prices                                    | http://localhost:8000/coach/packages       |
| Content  | Stories & videos                                     | http://localhost:8000/coach/stories        |
|          | Worksheets                                           | http://localhost:8000/coach/worksheets     |
|          | Reviews                                              | http://localhost:8000/coach/reviews        |
| Website  | SEO                                                  | http://localhost:8000/coach/seo            |
|          | Keys & tracking (Pixel, Analytics, PayPal, WhatsApp) | http://localhost:8000/coach/settings       |

The coach dashboard ("Coach studio") has a left sidebar. The student dashboard is a separate, simpler design with a top menu and an EN/PL switch.

### Demo data (optional)

A fresh install has no bookings or orders, so the charts and calendar look empty. To fill them with made-up students, lessons, orders, coupons (`WELCOME10`, `SPRING20`) and enquiries:

```bash
php artisan db:seed --class=DashboardDemoSeeder
```

This adds demo rows to your local database. Don't run it on the live site.

## Student dashboard

Log in as `student@example.com` and open http://localhost:8000/student. It shows that student's next lesson, upcoming and past lessons, purchases, free resources and messages from the coach. Students can't open any `/coach` page; they get a "forbidden" error. A coach opening `/student` is sent back to `/coach`.

## Services and keys

| Service                                         | Status                                                                        | Where to set it                                                   |
| ----------------------------------------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| PayPal                                          | Not set (checkout runs in demo/sandbox mode)                                  | `.env`: `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_MODE` |
| Google login                                    | Not set                                                                       | `.env`: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`                |
| Email                                           | `MAIL_MAILER=log`: emails are written to `storage/logs/laravel.log`, not sent | `.env`: `MAIL_*` settings (SMTP)                                  |
| Meta Pixel / Google Analytics / WhatsApp number | Set from the dashboard                                                        | Dashboard → Keys & tracking                                       |
| Database                                        | SQLite (`database/database.sqlite`)                                           | `.env`: `DB_CONNECTION`                                           |

## Running the site locally

```bash
composer install
npm install
php artisan migrate --seed   # first time only
npm run build                # or: npm run dev (live reload)
php artisan serve            # then open http://localhost:8000
```
