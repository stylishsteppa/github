# ContentFlow AI

A full-stack SaaS application for social media agencies to manage client content, generate AI-powered captions, and deliver monthly performance reports.

## Stack

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Supabase** (Auth, Database, Storage)
- **OpenAI API** (GPT-4o for captions and reports)
- **jsPDF** for PDF export
- **react-hot-toast** for notifications

## Setup

### 1. Clone and install

```bash
git clone <repo>
cd contentflow-ai
npm install
```

### 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase/schema.sql`
3. Go to **Storage** and ensure the `content` bucket is created (the schema creates it)

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in your values:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
OPENAI_API_KEY=your_openai_api_key
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Features

- **Landing page** with pricing
- **Auth** - Email/password signup and login
- **Dashboard** - Overview stats and recent activity
- **Clients** - Full CRUD for client profiles with brand info
- **Content** - Upload media, manage status, AI caption generation
- **Calendar** - Monthly view of scheduled content
- **Reports** - AI-generated monthly performance reports with PDF export
- **Client Portal** - Public shareable link for client reports
- **Settings** - Profile and OpenAI API key management

## Deployment

Deploy to Vercel:

```bash
vercel deploy
```

Add environment variables in Vercel dashboard.
