# English Mama: backend handoff

The website is a coaching site for Polish speakers learning English with "Mama Asia". It has three parts:

- a public bilingual (EN/PL) website;
- a **coach dashboard** at `/coach`;
- a **student dashboard** at `/student`.

The design is final and client-approved. The backend works end to end in development, but **payments, Google login, email and file storage still need real production setup** (see [What still needs backend work](#what-still-needs-backend-work)).

The client's brief is `SRS.pdf`. Logins and page links are in `CREDENTIALS.md`.

## Stack

- **Backend:** Laravel 13, PHP 8.3+.
- **Frontend:** Inertia v3 with Vue 3 (`<script setup>`), and Tailwind v4. Vite runs through `vite-plus` (the `vp` CLI).
- **Database:**
    - Local: SQLite (`database/database.sqlite`).
    - Production: PostgreSQL via Docker (`docker-compose.yml`, `DOCKER_GUIDE.md`).
- **Tests:** Pest.
- **Static analysis:** PHPStan level 7 with Larastan.
- **Style:** Pint for PHP; `vp check` for frontend lint and formatting.

## Getting it running

```bash
composer install
npm install
cp .env.example .env && php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed                          # demo content + coach/student logins
php artisan db:seed --class=DashboardDemoSeeder     # optional: fake bookings/orders so charts aren't empty
npm run build                                       # or: npm run dev
php artisan serve                                   # http://localhost:8000
```

`vendor/`, `node_modules/`, `.env` and the SQLite database are **not** in the zip. The steps above recreate them.

## Quality checks (all passing at handoff)

| Command                        | What it checks                                     |
| ------------------------------ | -------------------------------------------------- |
| `php artisan test`             | 96 tests                                           |
| `./vendor/bin/phpstan analyse` | 0 errors at level 7                                |
| `./vendor/bin/pint --test`     | PHP code style                                     |
| `npm run check`                | Frontend lint and formatting: 0 errors, 0 warnings |
| `npx vue-tsc --noEmit`         | TypeScript: 0 errors                               |
| `composer ci:check`            | Runs all of the above                              |

## Where things live

| Area                                 | Code                                                                                                                                              |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Public pages                         | `app/Http/Controllers/HomeController.php`, `PageController.php`; Vue pages in `resources/js/pages/`                                               |
| Category pages + "View more lessons" | `PageController::category()` and `categoryVideosMore()` (`GET /category/{slug}/videos?offset=N` returns JSON, 4 per page)                         |
| Booking, enquiries, comments         | `BookingController`, `EnquiryController`, `CommentController`                                                                                     |
| Cart and checkout                    | `CheckoutController` (PayPal, coupons, Stripe placeholder); frontend in `resources/js/components/CartDrawer.vue`                                  |
| Coach dashboard                      | `app/Http/Controllers/Admin/*` and `AdminDashboardController`; pages in `resources/js/pages/admin/`; layout `resources/js/layouts/DashLayout.vue` |
| Student dashboard                    | `StudentDashboardController`; page `StudentDashboard.vue`; layout `StudentLayout.vue`                                                             |
| Student CRM and availability logic   | `app/Support/StudentDirectory.php`, `app/Support/Availability.php`                                                                                |
| Routes                               | `routes/web.php`                                                                                                                                  |

**URL conventions:**

- Coach pages are at `/coach/...` and their route names are `coach.home` and `admin.*`.
- Coach form actions POST to `/admin/...`.
- `/dashboard` redirects by role.
- Admin routes use the `EnsureUserIsAdmin` middleware.

**Shared Inertia props** come from `HandleInertiaRequests`: `flash` and `adminCounts`.

## Changed in this handoff pass

1. **Static analysis cleaned up:** PHPStan went from 122 errors to 0. The fixes:
    - Return and parameter types added across controllers and models.
    - Relation generics added to the models.
    - Unused `HasFactory` traits removed from models with no factory.
    - `find()->update()` changed to `whereKey()->firstOrFail()->update()`.
    - The CSV export now checks whether `fopen` failed.
    - `abort_unless($array)` changed to `abort_if($x === null)`.
2. **Config caching bug fixed:** the PayPal and Google controllers no longer call `env()` directly, which returns null once `php artisan config:cache` runs in production. Everything now reads from `config/services.php`, and the matching keys are in `.env.example`.
3. **Payment security fixes:** this is the important one. Before:
    - `POST /api/checkout/paypal/capture` marked **any order as paid** without checking with PayPal, and also when a real capture failed.
    - `POST /api/checkout/stripe` recorded a **completed order with a fake charge ID** and took no money.
    - "Sign in with Google" without keys **logged anyone in** as a demo student.
    - PayPal HTTP calls had TLS verification turned off (`withoutVerifying()`).

    Now:
    - Simulated payments and the demo Google login only run when `APP_ENV` is `local` or `testing`. Anywhere else they return 503, or redirect to `/login` for Google.
    - A real PayPal capture marks the order paid only if PayPal replies `COMPLETED`. Otherwise the order is set to `failed` and the API returns 402.
    - TLS verification is back on.
    - The cart now shows the server's error message instead of showing "Order complete" on failure.
    - Covered by `tests/Feature/PaymentSafetyTest.php`.

4. **Formatting and lint:** frontend formatting and lint warnings fixed (helper types in `resources/js/lib/admin.ts`), and Pint run across the codebase.

## What still needs backend work

| Item                       | Current state                                                                                                                           | What's needed                                                                                                                                                                                                                                                                                                                                         |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Stripe (card payments)** | Placeholder only. Disabled outside local/testing; the "Card" tab shows "not set up yet".                                                | Integrate Stripe Checkout or Payment Intents with a webhook, or remove the Card tab if the client only wants PayPal.                                                                                                                                                                                                                                  |
| **PayPal**                 | Order create and capture use the PayPal REST API when `PAYPAL_CLIENT_ID`/`PAYPAL_CLIENT_SECRET` are set.                                | Add the client's live keys. Consider a PayPal webhook (`PAYMENT.CAPTURE.COMPLETED`) so a closed browser tab can't lose a payment, and server-side amount checks against package prices (the basket `price` currently comes from the client; `pricing()` recalculates the total from those items but does not look prices up in the `packages` table). |
| **Google sign-in**         | Socialite is wired up; the demo login is local-only.                                                                                    | Create a Google Cloud OAuth client and set `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`/`GOOGLE_REDIRECT_URI`.                                                                                                                                                                                                                                           |
| **Email**                  | `MAIL_MAILER=log`, so emails are written to `storage/logs/laravel.log`. Coach messages to students already go through the mailer.       | Configure SMTP or a provider, and check booking/enquiry notification emails.                                                                                                                                                                                                                                                                          |
| **Worksheet PDFs**         | Free downloads open `file_url`, and fall back to a public dummy PDF when it is empty (`Category.vue`, `Detail.vue`, `LearningHub.vue`). | Add real PDF upload and storage in the coach "Worksheets" page (S3 or `storage/app/public`), and gate paid PDFs behind a completed order.                                                                                                                                                                                                             |
| **Videos**                 | Story/lesson videos are URLs (`media_url`, `trial_video_url`); one self-hosted demo clip is in `public/videos/`.                        | Decide on hosting (the brief mentions Cloudflare Stream) and add upload support in "Stories & videos".                                                                                                                                                                                                                                                |
| **Demo accounts**          | Seeder creates `coach@englishmama.co.uk` / `student@example.com` with `password123`.                                                    | Change or remove before go-live, and don't run `DashboardDemoSeeder` in production.                                                                                                                                                                                                                                                                   |
| **Production deploy**      | Docker setup is described in `DOCKER_GUIDE.md` (Nginx, PHP-FPM, PostgreSQL).                                                            | Set `APP_ENV=production`, `APP_DEBUG=false`, run `config:cache`/`route:cache`, run the queue worker, and test the migrations on PostgreSQL.                                                                                                                                                                                                           |

## Content waiting on the client

These don't block backend work.

- The second coach's name. The About page labels her "Co-coach" for now.
- Approval of the short marketing copy and the coach photo choices listed in `CREDENTIALS.md`, under "Still to confirm with the client".

## Notes

- **Unused file:** `resources/js/components/heroes/HeroBanner.vue` is no longer used. It was kept because the project had no version control, and it's safe to delete.
- **Not in the zip:**
    - the client's original WhatsApp photo set, which is private and not used by the site;
    - unused stock images;
    - the design reference `liquid-shape.jpeg`.

    The site only uses `public/images/banner-coach-*`, `coach-avatar.jpg`, `public/images/fun/` and `public/images/coaches/`.

- The project was **not under git** when handed over. Please `git init` and make a first commit straight away.
