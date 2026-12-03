# SEKAR SWISS – Online Printing & Order Platform

Full-stack e-commerce and order-request platform built for **SEKAR SWISS (Sekar Offset Printers (P) Ltd)** with **Next.js 15, TypeScript, Tailwind CSS, Prisma, Nodemailer & Cloudinary**.

## Features
- **Customer Website:** Hero slider, dynamic category & subcategory navigation, multi-image product gallery (zoom, fullscreen, mobile swipe), shopping cart, online order form with file upload, order reference (`SS-ORD-2026-XXXX`), order tracking, quote requests, offers, gallery & WhatsApp integration.
- **Dynamic Categories:** Add new main categories (e.g. **Return Gifts**) and subcategories in `/admin` — they appear on the homepage, navbar mega-menu and footer automatically without any code changes.
- **Secure Admin Dashboard (`/admin`):**
  - Protected by bcrypt password hashing + `httpOnly` JWT session + login lockout
  - Dashboard overview & low-stock alerts
  - Categories & Subcategories management
  - Products & multi-image gallery upload
  - Stock & Price bulk editor (`Made to Order` or `Physical Stock`)
  - Orders management, status history, customer email updates, CSV export & print
  - Hero Slider, Offers, Gallery, Website Settings & Password change

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` (already created for local dev) and run:
   ```bash
   npm run setup
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open:
   - Customer website: `http://localhost:3000`
   - Admin portal: `http://localhost:3000/admin`
   - Initial Admin Email: `admin2026@gmail.com` (seeded from `.env` — change password in `/admin/settings` after login)

## Gmail Email Setup (for real emails to `Jathu3461@gmail.com`)
Without SMTP credentials, emails are printed in your terminal console so you can test locally. To send real emails:
1. Enable **2-Step Verification** on the Google account you want to send from.
2. Go to **Google Account → Security → App passwords** and create an App Password for "Mail".
3. Put those values into `.env`:
   ```env
   SMTP_HOST="smtp.gmail.com"
   SMTP_PORT="465"
   SMTP_USER="yourgmail@gmail.com"
   SMTP_PASS="your-16-char-app-password"
   MAIL_FROM="SEKAR SWISS <yourgmail@gmail.com>"
   ```

## Deploying to Production (Vercel + Neon PostgreSQL + Cloudinary)
1. Create a free **PostgreSQL** database on [Neon](https://neon.tech) or [Supabase](https://supabase.com).
2. In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`.
3. Create a free [Cloudinary](https://cloudinary.com) account and copy Cloud Name, API Key and API Secret.
4. Push this repository to GitHub and import it in [Vercel](https://vercel.com).
5. Add all variables from `.env.example` into Vercel Environment Variables (with `DATABASE_URL` pointing to Neon and `SITE_URL` pointing to your live domain).
6. Run `npx prisma db push` and `npx tsx prisma/seed.ts` once against the production `DATABASE_URL`.
