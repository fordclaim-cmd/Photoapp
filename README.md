# PhotoApp — Job Site Photo Documentation

A CompanyCam-style photo documentation app for contractors and field teams. Built with Next.js 15, TypeScript, Tailwind CSS, Prisma, PostgreSQL, Supabase Auth, and S3-compatible storage.

## Features

- **Projects** — Organize photos by job/customer/address
- **Photo Upload** — Camera capture or file upload with automatic GPS tagging
- **Activity Feed** — Real-time timeline of all photos across the team
- **Comments** — Comment on photos or projects
- **Tags/Labels** — Categorize photos (Before, After, Issue, etc.)
- **Checklists** — Basic task tracking per project
- **Photo Reports** — Generate HTML reports per project
- **Team Management** — Admin dashboard with roles (Admin, Office, Crew)
- **Admin Dashboard** — Manage users, teams, and roles

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS |
| Backend | Next.js API Routes |
| Database | PostgreSQL + Prisma ORM |
| Auth | Supabase Auth |
| Storage | S3-compatible (AWS S3 / MinIO / Supabase Storage) |
| Image Processing | Sharp + exifr (EXIF/GPS extraction) |

## Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL database
- Supabase project (for auth)
- S3-compatible storage (AWS S3, MinIO, or Supabase Storage)

### Local Development

```bash
# Clone and install
git clone <repo-url>
cd Photoapp
npm install

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Set up database
npx prisma migrate dev
npx tsx prisma/seed.ts

# Start dev server
npm run dev
```

### Docker Deployment

```bash
# Configure Supabase credentials in .env
cp .env.example .env
# Edit .env with your Supabase URL and keys

# Start everything (Postgres + MinIO + App)
docker-compose up -d

# Run migrations
docker-compose exec app npx prisma migrate deploy
docker-compose exec app npx tsx prisma/seed.ts
```

The app will be available at `http://localhost:3000`.
MinIO console at `http://localhost:9001` (minioadmin/minioadmin).

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | Yes |
| `S3_BUCKET` | S3 bucket name | Yes |
| `S3_REGION` | S3 region | Yes |
| `S3_ACCESS_KEY_ID` | S3 access key | Yes |
| `S3_SECRET_ACCESS_KEY` | S3 secret key | Yes |
| `S3_ENDPOINT` | Custom S3 endpoint (for MinIO) | No |
| `NEXT_PUBLIC_APP_URL` | App URL | No |

## Project Structure

```
src/
├── app/
│   ├── (auth)/          # Login & signup pages
│   ├── (dashboard)/     # Main app pages
│   │   ├── projects/    # Project list & detail
│   │   ├── photos/      # Photo gallery & detail
│   │   ├── feed/        # Activity feed
│   │   ├── admin/       # Admin dashboard
│   │   └── settings/    # App settings
│   └── api/             # API routes
│       ├── auth/        # Auth callback
│       ├── projects/    # CRUD for projects
│       ├── photos/      # Upload & manage photos
│       ├── comments/    # Comment system
│       ├── tags/        # Tag management
│       ├── checklists/  # Checklist system
│       ├── users/       # User management
│       ├── teams/       # Team management
│       ├── feed/        # Activity feed
│       └── reports/     # Photo reports
├── components/
│   ├── layout/          # Sidebar, DashboardLayout
│   ├── photos/          # PhotoUpload, PhotoGrid
│   ├── projects/        # CreateProjectModal
│   └── ui/              # Modal, EmptyState
├── hooks/               # useApi hook
├── lib/                 # DB, auth, storage, image processing
├── types/               # TypeScript types
└── styles/              # Global CSS
prisma/
├── schema.prisma        # Database schema
└── seed.ts              # Seed data
docker-compose.yml       # Docker deployment
Dockerfile               # Production build
```

## User Roles

| Role | Permissions |
|------|------------|
| **Admin** | Full access — manage users, teams, all projects |
| **Office** | View all projects, manage own projects |
| **Crew** | Upload photos, comment, view assigned projects |
