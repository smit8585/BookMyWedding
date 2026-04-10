# BookMyWedding

India's wedding & event services marketplace. Customers discover and book verified vendors (venues, catering, photography, decoration, music, planning, beauty, entertainment, transport, cleaning). Partners showcase portfolios, list services, and respond to quote requests.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router, TypeScript) |
| Database | PostgreSQL via Supabase |
| ORM | Prisma 5 |
| Auth | JWT in httpOnly cookies (bcryptjs) |
| Styles | Tailwind CSS + Playfair Display / Inter |
| Hosting | Vercel (frontend + API routes) |

---

## Local Development (SQLite — quickest start)

> Swap to SQLite for local dev if you don't want to set up Supabase locally.

1. Edit `prisma/schema.prisma` — change `provider` to `"sqlite"` and remove `directUrl`
2. Set `DATABASE_URL="file:./dev.db"` in `.env`
3. Run:

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Demo accounts**
| Role | Email | Password |
|---|---|---|
| Customer | customer@demo.com | demo1234 |
| Partner  | partner@demo.com  | demo1234 |

---

## Production Deployment — Vercel + Supabase

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → New Project
2. Note your **Project Reference** and **Database Password**
3. Navigate to **Settings → Database → Connection string**
4. Copy both the **Transaction (pooler)** and **Session (direct)** URLs

### 2. Configure environment variables

Copy `.env.example` → `.env.local` and fill in your values:

```
DATABASE_URL="postgresql://postgres.[REF]:[PASS]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres.[REF]:[PASS]@aws-0-[REGION].pooler.supabase.com:5432/postgres"
JWT_SECRET="generate-with: openssl rand -base64 48"
NEXT_PUBLIC_APP_URL="https://your-app.vercel.app"
```

### 3. Run migrations

```bash
npm install
npx prisma migrate dev --name init   # creates migration files
npx prisma migrate deploy            # applies to Supabase
npm run db:seed                      # loads demo data (optional)
```

### 4. Deploy to Vercel

```bash
npm i -g vercel
vercel                               # follow prompts, set env vars
```

Or connect the GitHub repo in the [Vercel dashboard](https://vercel.com/new) and add the four environment variables from step 2.

Vercel will automatically run `prisma generate && next build` on every push.

### 5. Run migrations on future schema changes

```bash
npx prisma migrate dev --name describe_change
git add prisma/migrations
git commit -m "db: add ..."
git push                             # Vercel redeploys; migrate deploy runs in build
```

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx                  # Landing page
│   ├── login/ register/          # Auth pages
│   ├── services/                 # Browse vendors (+ /[category])
│   ├── providers/[id]/           # Vendor public profile
│   ├── dashboard/                # Customer dashboard (quotes)
│   ├── partner/
│   │   ├── dashboard/            # Partner quote inbox
│   │   ├── profile/              # Edit business profile & services
│   │   └── portfolio/            # Manage portfolio posts
│   └── api/
│       ├── auth/                 # login · register · logout · me
│       ├── providers/            # browse + single profile
│       ├── quotes/               # CRUD quote requests
│       ├── reviews/              # submit & list reviews
│       ├── portfolio/            # CRUD portfolio posts
│       └── partner/profile/      # partner profile management
├── components/
│   ├── layout/    Navbar · Footer
│   ├── ui/        Button · Input · Modal · StarRating · Badge · Avatar
│   ├── providers/ ProviderCard
│   ├── quotes/    QuoteRequestModal
│   ├── reviews/   ReviewCard · ReviewModal
│   └── portfolio/ PortfolioCard
├── lib/           auth.ts · db.ts · utils.ts
├── middleware.ts  Route protection
└── types/         Shared TypeScript interfaces
prisma/
├── schema.prisma
└── seed.ts
```

---

## Key User Flows

**Customer**
1. Browse service categories → filter by location / rating
2. View vendor profile (portfolio gallery, reviews, services & pricing)
3. Click **Request Quote** → fill event details (type, date, guests, budget, message)
4. Track quote status in Dashboard → accept / decline vendor responses
5. Mark event completed → write a review

**Partner**
1. Register as Partner → business onboarding (name, category, location, description)
2. Edit profile — cover photo, price range, tags, services with pricing
3. Add portfolio posts — event photos with title, date, location
4. Dashboard inbox — view incoming quote requests, respond with a message and quoted price
