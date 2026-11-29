# Neo Apartments

Standalone Next.js website for Neo Apartments Kft. The public site and admin use the same page layout for editing and preview. The default wordmark and illustrative interior photograph can be replaced in the admin.

## Start in GitHub Codespaces

1. Create a new private GitHub repository named neo-apartments with a README. Open Code → Codespaces → Create codespace on main.
2. Upload neo-apartments-vercel.zip alongside the README. Run these commands in the Codespaces terminal.

```bash
unzip -o neo-apartments-vercel.zip
npm ci
cp .env.example .env.local
```

3. Create a separate Neo Apartments project in Supabase. In SQL Editor → New query, paste the full contents of supabase/setup.sql and click Run. This single file sets up the website editor, listings, image storage and contact settings.
4. In Supabase Authentication → Users, create and confirm your admin user. Copy the user's UUID. In Table Editor → neo_admin_users → Insert row, paste that UUID into user_id and save.
5. In .env.local, fill NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY with the Neo project URL and publishable key. Use the Neo project’s service-role key for SUPABASE_SERVICE_ROLE_KEY. The service-role key belongs in server environments only.
6. Run npm run build. To preview in Codespaces, run npm run dev and open port 3000. Sign in at /admin/login.

## Contact email

Verify a sender on a domain you control with Resend. Set RESEND_API_KEY and CONTACT_FROM_EMAIL to the sending API key and verified sender address. In /admin set “Forward website enquiries to” to the inbox you check. A real submission is required to confirm live delivery. The contact form can be configured after the other features.

## Deploy to Vercel

Commit the source, SQL, public assets and .env.example to the new repository. Exclude the ZIP and .env.local. Import the new repository as a separate Vercel project with the Next.js preset. Add the same environment variables in the Vercel project, deploy, then add neo-apartments.com in its Domains settings. Apply the DNS records Vercel provides at your DNS host. Test the Vercel deployment before directing the domain to it.

## Using the editor

Open /admin to edit the homepage, service cards, logo, hero, about and contact text. Preview shows the current edits. Publish changes makes them live. Manage properties opens /admin/properties. Save a draft with photos, choose a cover, preview, then publish. Deactivate removes a listing from the public gallery and retains the saved draft. There are no sample listings. The main image is illustrative.

Add www.neo-apartments.com to the Vercel project after testing the Vercel deployment. Use the DNS records shown by Vercel.
