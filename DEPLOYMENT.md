# THE UNWRITTEN — Production Deployment Guide
> *“Every thought deserves a story.”*

This guide explains how to deploy **THE UNWRITTEN** to production across popular hosting platforms (**Vercel**, **Netlify**, **Cloudflare Pages**, or **Docker**).

---

## 1. Quick Overview & Architecture

- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite.
- **Build Output**: Static assets compiled to `/dist` (SPA with client-side routing).
- **Backend / Storage**:
  - **Local Persistence** (Built-in default): Operates out of the box with zero external database dependencies.
  - **Cloud PostgreSQL (Supabase)**: Connect any live Supabase instance with standard `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- **Routing Configuration**:
  - `vercel.json` included with rewrite rules for Single Page Application navigation and security headers.
  - `public/_redirects` included for Netlify.
  - `nginx.conf` and `Dockerfile` included for container environments.

---

## 2. Option A: Deploy to Vercel (Recommended)

Vercel is the natural host for Vite + React applications and connects directly to GitHub.

### Step 1: Push Project to GitHub

```bash
cd 'C:\Users\indra\.gemini\antigravity\scratch\the-unwritten'
git add .
git commit -m "feat: complete production-ready publication for deployment"
git branch -M main
git remote add origin https://github.com/indrajithyadav045-code/the-unwritten.git
git push -u origin main
```

### Step 2: Import into Vercel

1. Log in to your [Vercel Dashboard](https://vercel.com).
2. Click **Add New...** -> **Project**.
3. Select your `the-unwritten` repository and click **Import**.
4. Configure Project:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
5. Under **Environment Variables**, add:
   - `VITE_ADMIN_PASSPHRASE`: *(Set your personal secret passphrase for `/admin`)*
   - `VITE_BUY_ME_A_COFFEE_URL`: `https://buymeacoffee.com/indrajit.yadav`
   - `VITE_SITE_URL`: `https://theunwritten.press` *(or your Vercel URL)*
   - *(Optional)* `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY` if using cloud database.
6. Click **Deploy**. Vercel will build and assign an SSL-enabled `.vercel.app` domain.

---

## 3. Option B: Deploy to Netlify

1. Log in to [Netlify](https://app.netlify.com).
2. Click **Add new site** -> **Import an existing project**.
3. Authorize GitHub and select `the-unwritten`.
4. Build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
5. The bundled `public/_redirects` file automatically handles SPA route fallbacks so that refreshing `/founder`, `/admin`, or `/article/:slug` works without 404 errors.
6. Under **Site configuration** -> **Environment variables**, set your environment variables.
7. Click **Deploy site**.

---

## 4. Option C: Container / Docker Deployment (Render, Railway, VPS, Cloud Run)

The repository includes a production multi-stage `Dockerfile` and tuned `nginx.conf`:

### Build and Run Locally:

```bash
# Build Docker image
docker build -t the-unwritten:latest .

# Run container on port 80
docker run -d -p 8080:80 --name the-unwritten the-unwritten:latest
```
Visit `http://localhost:8080` in your browser.

### Deploy to Render or Railway:
1. Connect your repository.
2. Select **Dockerfile** as the build runtime.
3. The server serves high-performance Gzip-compressed assets with proper SPA redirects.

---

## 5. Environment Variables Reference

| Variable | Required | Default | Description |
| :--- | :---: | :---: | :--- |
| `VITE_ADMIN_PASSPHRASE` | Recommended | `unwritten2026` | Secret passphrase to access the `/admin` CMS portal. |
| `VITE_BUY_ME_A_COFFEE_URL` | Optional | `https://buymeacoffee.com/indrajit.yadav` | External Buy Me a Coffee patron URL. |
| `VITE_SITE_URL` | Optional | `https://theunwritten.press` | Canonical site URL used for OpenGraph and XML sitemaps. |
| `VITE_SUPABASE_URL` | Optional | *None* | Supabase cloud project endpoint. |
| `VITE_SUPABASE_ANON_KEY` | Optional | *None* | Supabase public anonymous API key. |

---

## 6. Supabase Cloud Database Setup (Optional)

If you wish to switch from local persistence to live cloud PostgreSQL:

1. Create a project at [supabase.com](https://supabase.com).
2. Go to the **SQL Editor** in Supabase and run this schema:

```sql
-- Authors Table
CREATE TABLE authors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  bio TEXT NOT NULL,
  avatar TEXT NOT NULL,
  email TEXT,
  website TEXT,
  github TEXT,
  linkedin TEXT,
  instagram TEXT,
  is_founder BOOLEAN DEFAULT FALSE,
  passions TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Articles Table
CREATE TABLE articles (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  cover_image TEXT NOT NULL,
  cover_image_caption TEXT,
  cover_image_credit TEXT,
  category_id TEXT NOT NULL,
  category_name TEXT NOT NULL,
  author_id TEXT REFERENCES authors(id),
  reading_time INT NOT NULL DEFAULT 5,
  published_at TIMESTAMPTZ DEFAULT NOW(),
  scheduled_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'published',
  featured BOOLEAN DEFAULT FALSE,
  editors_pick BOOLEAN DEFAULT FALSE,
  trending BOOLEAN DEFAULT FALSE,
  views_count INT DEFAULT 0,
  claps_count INT DEFAULT 0,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Newsletter Subscribers Table
CREATE TABLE newsletter_subscribers (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  source TEXT DEFAULT 'Website',
  subscribed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Contact Messages Table
CREATE TABLE contact_messages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  topic TEXT NOT NULL,
  message TEXT NOT NULL,
  received_at TIMESTAMPTZ DEFAULT NOW(),
  status TEXT NOT NULL DEFAULT 'unread'
);

-- Enable Row Level Security (RLS)
ALTER TABLE authors ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

-- Read policies for public visitors
CREATE POLICY "Public articles are readable by everyone" ON articles FOR SELECT USING (status = 'published');
CREATE POLICY "Authors are readable by everyone" ON authors FOR SELECT USING (true);
CREATE POLICY "Public can subscribe to newsletter" ON newsletter_subscribers FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can send contact messages" ON contact_messages FOR INSERT WITH CHECK (true);
```

3. Copy the **Project URL** and **anon public key** from **Project Settings** -> **API**, and add them to your environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).

---

## 7. Custom Domain Setup (e.g. `theunwritten.press`)

1. In Vercel or Netlify, go to **Settings** -> **Domains**.
2. Add your custom domain (e.g. `theunwritten.press` and `www.theunwritten.press`).
3. Add the DNS records in your domain registrar (GoDaddy, Namecheap, Cloudflare, etc.):
   - **Apex domain (`@`)**: `A` record pointing to Vercel IP `76.76.21.21` (or Netlify apex load balancer).
   - **Subdomain (`www`)**: `CNAME` record pointing to `cname.vercel-dns.com` (or Netlify subdomain).
4. Automatic SSL certificates are provisioned within minutes.

---

## 8. Managing Content in Production

- Access the editorial console at `https://your-domain.com/admin`.
- Enter your configured `VITE_ADMIN_PASSPHRASE` (or default `unwritten2026`).
- Write essays with live Markdown preview, attach cover photography, edit categories/tags, and manage newsletter subscribers.
