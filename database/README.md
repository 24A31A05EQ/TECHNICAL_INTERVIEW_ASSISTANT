# Database Setup Guide (Supabase + pgAdmin)

Follow these steps to create your cloud PostgreSQL database on Supabase, connect to it with pgAdmin, and create the core tables for Phase 2.

## 1. Create a Supabase Project

1. Sign in to [Supabase](https://supabase.com/) and click **New Project**.
2. Choose an organization, enter a project name (for example, `ai-interview-assistant`), and generate a strong **Database Password** (save this password somewhere safe).
3. Select the region closest to you and wait for the project to finish provisioning.

## 2. Find Your Connection Details

1. In your Supabase project dashboard, open **Project Settings** -> **Database** (or click **Connect** at the top).
2. Note these PostgreSQL connection values:
   - **Host:** `db.<your-project-ref>.supabase.co` (or the Session/Transaction Pooler host if your network requires IPv4)
   - **Port:** `5432` (direct) or `6543` / `5432` (pooler)
   - **Database:** `postgres`
   - **User:** `postgres` (or `postgres.<your-project-ref>` when using the pooler)
   - **Password:** the database password you set in Step 1

> **Tip:** Many home/office networks only support IPv4. If pgAdmin cannot reach `db.<your-project-ref>.supabase.co` directly, use Supabase's **Session Pooler** connection string shown in the Connect dialog.

## 3. Connect with pgAdmin 4

1. Open **pgAdmin 4**.
2. Right-click **Servers** -> **Register** -> **Server...**.
3. On the **General** tab, enter a name such as `Supabase Interview Assistant`.
4. On the **Connection** tab, fill in:
   - **Host name/address:** your Supabase host
   - **Port:** your Supabase port (`5432`)
   - **Maintenance database:** `postgres`
   - **Username:** your Supabase database username
   - **Password:** your database password (enable **Save password** if convenient)
5. On the **Parameters** tab, add or set `sslmode` to `require`.
6. Click **Save**.

## 4. Create the Core Tables

1. In pgAdmin, expand your server -> **Databases** -> **postgres** -> **Schemas** -> **public**.
2. Open **Tools** -> **Query Tool** (or use the **SQL Editor** inside the Supabase dashboard).
3. Copy and run the contents of [`schema.sql`](./schema.sql).
4. Refresh **Tables** under `public` in pgAdmin and verify that these three tables exist:
   - `interview_sessions`
   - `interview_questions`
   - `user_answers`
5. *(Optional)* Run [`seed.sql`](./seed.sql) to insert one sample interview session and verify the `SELECT` query returns data.

## 5. Prepare Local Environment Placeholders (Optional for Now)

Copy `.env.example` at the repository root to `.env` when we reach Phase 3 (Spring Boot configuration). Never commit `.env` to Git.
