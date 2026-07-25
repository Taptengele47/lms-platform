# LearnHub — LMS Platform (Foundation Build)

A working, well-architected **starting point** for the global learning
platform described in the brief — not the entire finished product. A full
Udemy/Coursera-scale platform (8 payment gateways, live classes, gamification,
AI recommendations, mobile offline mode, full admin analytics suite, and so
on) is genuinely months of work for a team. This scaffold gives you a real,
running core to build the rest on top of, using the exact stack requested.

## What's actually implemented

**Backend (Node.js + Express + PostgreSQL + Prisma)**
- Full Prisma schema covering every table in the brief (users, courses,
  sections/lessons, enrollments, orders/payments/transactions, coupons,
  reviews, quizzes/questions/answers, assignments, certificates,
  notifications, email campaigns, activity logs, refresh tokens).
- JWT auth: register, email verification, login, refresh-token rotation,
  logout, forgot/reset password, role-based middleware (`LEARNER` /
  `INSTRUCTOR` / `ADMIN`).
- Course catalog API: search, filter (category/level/price/free), sort,
  pagination; full CRUD + publish/unpublish for instructors/admins.
- Category CRUD.
- Enrollment + lesson-progress tracking with automatic percent-complete
  calculation.
- Wishlist, reviews (enrollment-gated, one per learner per course, with
  admin pin/delete), certificates (list/detail - issuance is still a
  roadmap item), notifications (list/mark read), and self-service profile +
  password endpoints.
- Instructor applications: a learner submits a pitch
  (`POST /users/me/instructor-application`), an admin reviews it under
  Admin → Applications and approves (promotes to `INSTRUCTOR` role, and
  sends the user a notification) or rejects it. This is what "Become an
  instructor" in the footer links to.
- Quizzes: instructors/admins build them (multiple choice, true/false,
  multiple answer, short answer) from the course edit page; learners take
  them from the lesson player sidebar, auto-graded against a passing score,
  with correct answers never sent to the client until after grading.
- Certificates are now issued automatically the moment a learner's progress
  hits 100% (hooked into the existing progress-tracking endpoint), with a
  notification + email, a generated PDF (`GET /certificates/:id/pdf`, no
  file storage needed - built on the fly with `pdf-lib`), and a public
  verification lookup (`GET /certificates/verify/:certificateNo`).
- Course curriculum: sections (units) and lessons can now be created,
  edited, and deleted from the course edit page (ownership-checked so an
  instructor can only edit their own courses). Each lesson takes a content
  URL (video/audio/PDF/external link) and an optional captions/subtitles
  URL for accessibility. This is what actually makes progress tracking and
  the lesson player meaningful - both existed already but had nothing to
  operate on until now.
- A Teaching dashboard (`/instructor`) for approved instructors: lists their
  own courses in every status (draft/pending/published), with a form to
  create/edit courses. It reuses the same course CRUD endpoints as the
  admin course form - an instructor's course still needs an admin to
  publish it, matching "administrator approval before publishing."
- Newsletter subscription on the homepage is now a real endpoint
  (`POST /newsletter`) backed by a `NewsletterSubscriber` table, instead of
  a form that did nothing on submit.
- **Currency correctness fixes**: orders now actually use the course's real
  currency instead of silently defaulting to `"USD"` regardless of what was
  charged (this was a real bug - a KES-priced course was being sent to the
  payment gateway tagged as USD). Checkout now also rejects mixed-currency
  carts with a clear message instead of nonsensically summing e.g. USD +
  KES together. The cart, course cards, and course details all display the
  course's actual currency instead of a hardcoded `$`. Admin revenue is now
  grouped and shown per-currency instead of one misleading dollar figure.
- **Paystack is now a second fully-working payment gateway** alongside
  Stripe - built against the same `PaymentProvider` interface, using raw
  `fetch` calls to Paystack's REST API (no extra dependency needed). Set
  `PAYSTACK_SECRET_KEY` in `.env` to enable it. The Cart checkout page now
  has a "Pay with" selector between Stripe and Paystack.
- Checkout result pages (`/checkout/success`, `/checkout/cancelled`) - Stripe
  redirects here after payment, and success calls `/payments/verify` to
  actually unlock the course. These didn't exist before, which meant
  payment could never complete even with valid Stripe keys.
- Admin course list now shows student and review counts per course, and a
  new Admin → Reviews page lists every review platform-wide with pin/delete
  (the backend already supported this; there was no page for it).
- Admin endpoints for dashboard stats, a full course list in every status
  (`GET /admin/courses` - what the public catalog endpoint can't show since
  it always filters to PUBLISHED), a platform-wide certificate list, a flat
  sales/order list, learner management (list/suspend/activate/delete), and
  coupon management (create/list/deactivate).
- An **extensible payment layer**: `PaymentProvider` is the interface every
  gateway implements; `Stripe` is fully wired end-to-end (checkout session,
  verification, refunds). PayPal / Flutterwave / Paystack / Wise / Razorpay /
  M-Pesa / Bank Transfer are registered as configuration slots — see
  `src/services/payment/paymentService.js` — so adding one is "implement the
  interface, register it," not "restructure checkout."
- Nodemailer email service with HTML templates for verification, password
  reset, purchase confirmation, and certificate-issued emails.
- Security: Helmet, CORS, rate limiting (stricter on auth routes), Zod
  request validation, centralized error handling, bcrypt hashing.
- Socket.io bootstrap for real-time notifications.
- BullMQ example job (email queue) for when you add Redis.

**Frontend (React 19 + Vite + Tailwind + TanStack Query)**
- Auth flow wired to the API: register, login, silent refresh on reload,
  logout, protected routes by role.
- Home page: hero, category rail, live "trending courses" pulled from the
  API, testimonials, FAQ, newsletter capture.
- Course catalog with search/filter/sort/pagination synced to the URL.
- Course details page: curriculum accordion, learning objectives,
  requirements, wishlist toggle, add-to-cart / direct enroll, and a review
  form + list.
- A client-side cart (localStorage-backed) and checkout page that supports
  multiple courses and a coupon code, calling the same payment API as
  direct enrollment.
- A real lesson player (`/learn/:enrollmentId`): curriculum sidebar with
  per-lesson completion state, a content area for video/PDF/text lessons,
  "mark complete" wired to the progress API, and a live progress bar.
- Learner account section (its own sidebar layout): My Learning, Wishlist,
  Certificates, Payment History, Notifications, Settings (profile + password).
- Admin section (its own sidebar layout): Dashboard stats, Courses
  (list/publish/unpublish/delete + a create/edit form), Categories (CRUD),
  Learners (list/suspend/activate), Sales (headline stats + order table),
  Coupons (create/deactivate).
- Standalone About, Contact (UI-only form), and FAQ pages.
- A small distinctive design system (see `tailwind.config.js`) instead of
  default Tailwind grays — forest-green/marigold accents, Fraunces +
  IBM Plex type pairing.

## What's intentionally left as a roadmap

These need real product decisions (grading rules, certificate design,
analytics definitions) as much as code, so they're marked as clear next
steps rather than guessed at:

- Direct file upload for lesson video/PDF content (currently a URL field -
  Cloudinary/S3 wiring via Multer isn't connected yet).
- Assignment submission + grading UI (schema is ready; no controllers or
  pages yet - same shape as the quiz work, just not built).
- Certificate verification page on the frontend (the backend endpoint
  `GET /certificates/verify/:certificateNo` exists and works, but nothing
  renders it yet - the QR/link currently returns raw JSON).
- Revenue-over-time / geographic / learner-growth charts on the admin Sales
  page (currently headline totals + a flat order table).
- Bulk email campaign UI (schema is ready; no controller yet).
- Remaining payment gateway providers - PayPal, Flutterwave, Wise,
  Razorpay, M-Pesa, Bank Transfer (interface is ready and Stripe + Paystack
  prove the pattern; these specific implementations are not built).
- Automated tests (Jest/Supertest/Cypress), CI/CD, Docker.

## Project structure

```
lms-platform/
  backend/
    prisma/schema.prisma       # full data model
    src/
      config/                  # env, db client
      controllers/             # request handlers
      middleware/               # auth, validation, errors, rate limits
      routes/
      services/
        payment/                # PaymentProvider interface + gateways
      emails/                   # HTML templates
      jobs/                     # BullMQ example
      app.js / server.js
  frontend/
    src/
      api/                      # axios + endpoint wrappers
      contexts/                 # AuthContext, CartContext
      hooks/                    # useWishlist, etc.
      components/
        layout/                  # MainLayout, AccountLayout, AdminLayout, Navbar, Footer
      pages/
        learner/                 # dashboard, wishlist, certificates, payments, notifications, settings, player
        admin/                   # dashboard, courses, categories, learners, sales, coupons
      routes/
```

## Setup

### 1. Backend

```bash
cd backend
cp .env.example .env        # fill in DATABASE_URL, JWT secrets, SMTP, Stripe keys
npm install
npm run prisma:migrate      # creates tables
npm run prisma:seed         # creates categories + an admin user (admin@learnhub.dev / ChangeMe123)
npm run dev                 # http://localhost:5000
```

A free Postgres instance from Neon, Supabase, or Railway works well for
`DATABASE_URL`. For email, any SMTP provider works in dev (Mailtrap is handy
for testing without sending real mail).

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                 # http://localhost:5173, proxies /api to :5000
```

### 3. Stripe webhooks (optional but recommended over client-side verify)

The `payment.controller.js` `verifyPayment` flow works by polling from the
client success page. For production, add a raw-body webhook route that calls
`stripeProvider.constructEvent(rawBody, signature)` and reuses
`finalizeOrder()` — mount it in `app.js` **before** `express.json()` since
Stripe requires the unparsed body.

## Adding a payment gateway

1. Create `backend/src/services/payment/providers/<gateway>Provider.js`
   extending `PaymentProvider` and implementing `createCheckout`,
   `verifyPayment`, `refund`.
2. Register it in `paymentService.js`'s `registry` map.
3. Nothing in the controllers or frontend needs to change — they already
   pass a `gateway` string through.

## Deployment notes

- Frontend → Vercel or Netlify.
- Backend → Railway, Render, Fly.io, or AWS.
- Database → Neon, Supabase, or Railway Postgres.
- File storage → Cloudinary or S3 (Multer is installed; add an upload
  controller wired to whichever you pick).
- Monitoring/logging → Sentry, Winston/Pino (not yet wired in).

## Suggested next session

Given the size of what's left, the most efficient path is to keep building
this in **Claude Code**, working directly in the repo with test runs and
iterative file edits, rather than continuing in chat. A good first task to
hand it: "implement the review + wishlist endpoints and their frontend UI,
following the existing controller/route/validator pattern."
