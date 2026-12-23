# JB | FM — A Union (GitHub Pages version)

This project keeps the original invitation design and opening animation, but replaces the Claude-only database and owner checks with a static website plus a Supabase database and host login.

## What is included

- `index.html` — the wedding invitation page.
- `app.js` — countdown, RSVP submission, host login and dashboard.
- `config.js` — the Supabase project URL and public anon/publishable key.
- `supabase-schema.sql` — database tables, permissions and the guest RSVP submission function.
- `.nojekyll` — ensures GitHub Pages serves the project as a plain static site.

## Important: one-time database setup is required

GitHub Pages only serves static files. It does not store guest submissions or provide a private login/database. Supabase supplies that shared database. Complete these steps once before sharing the invitation link.

### 1. Create a Supabase project

1. Open https://supabase.com/ and create a project.
2. Choose a strong database password and keep it somewhere safe.
3. In the project dashboard, open **Project Settings → API** (the location may be labelled **API Keys** in the current dashboard).
4. Copy the **Project URL** and the public **anon / publishable key**. These two values are intended for browser use when Row Level Security is correctly configured.
5. Never use or publish the `service_role` / secret key in this website.

### 2. Create the database and security policies

1. In Supabase, open **SQL Editor → New query**.
2. Open `supabase-schema.sql` from this project, copy its entire contents, paste it into the SQL Editor and run it.
3. Confirm that the `rsvps` and `admin_users` tables were created.

The schema allows guests to submit an RSVP but does not allow anonymous visitors to read the guest list or contact details. Only host accounts listed in `admin_users` can view and manage the list. A guest can submit once against a name; if you pre-add that person as Pending, the submission updates that Pending record. A second response under the same name is blocked and asks the guest to contact you.

### 3. Create the host login

1. In Supabase, open **Authentication → Users** and add a user with the host email and a strong password. If the dashboard asks you to confirm the email, complete that step before signing in. Do not add a public sign-up form to this website.
2. In Supabase **SQL Editor**, run the following query, replacing the email with the exact host email you just created:

   ```sql
   insert into public.admin_users(user_id)
   select id from auth.users where lower(email) = lower('YOUR-HOST-EMAIL@example.com')
   on conflict (user_id) do nothing;
   ```

3. The host dashboard will reject any authenticated account that is not in this table.
4. In Supabase **Authentication → Providers / Sign In**, disable public email sign-ups if they are enabled. Host accounts should be created by you in the Supabase dashboard only.

### 4. Connect the website to Supabase

Open `config.js` and replace the two placeholder values:

```js
window.APP_CONFIG = {
  SUPABASE_URL: "https://YOUR-PROJECT-REF.supabase.co",
  SUPABASE_ANON_KEY: "YOUR-ANON-KEY"
};
```

Use the Project URL and public anon / publishable key from your Supabase project. Do not paste your database password or service-role/secret key here.

### 5. Upload to GitHub and enable GitHub Pages

1. Create a GitHub repository, for example `jb-fm-wedding`.
2. Upload the contents of this folder to the repository's **root** (not the zip file itself). `index.html` must be in the root.
3. Open **Settings → Pages** in the repository.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. GitHub will display the published URL, usually `https://YOUR-USERNAME.github.io/jb-fm-wedding/`.
6. Open that URL on a phone and test the full RSVP flow before sharing it with guests.

You can also upload the ZIP through GitHub's web interface after extracting it on your device. Do not upload only the ZIP file; GitHub Pages needs the project files themselves in the repository root.

## Recommended test before sharing

1. Open the public GitHub Pages link in a private/incognito browser window.
2. Add a test guest from the Host dashboard as Pending.
3. Open the public page in another browser/device and submit an Accept response using the exact same guest name, with a test email and phone number.
4. Sign in to the host dashboard and confirm the Pending record changed to Coming and the contact details appear.
5. Test a Decline response with a different test name.
6. Test the CSV export and confirm that guests cannot open the host dashboard without the host login.
7. Remove the test records before sharing the invitation.

## Managing the guest list

- Tap **Host** at the bottom of the invitation and sign in with the host account.
- Add names one per line to create Pending records before guests respond.
- The host list refreshes when RSVP records change, and also has a manual Refresh button. Change each guest's status from the dropdown, remove an entry with the × button, or download a CSV file that opens in Excel.
- The dashboard is protected by Supabase authentication and database policies. The host login is not a password hidden inside the page source.

## RSVP details retained from the supplied page

- Wedding date: **5 August 2027**.
- RSVP deadline: **5 April 2027 at 23:59 Alice Springs time (ACST)**.
- Wedding location displayed: **Adelaide**.
- Existing design, embedded images, dress-code swatches, opening animation and countdown are retained.

## Notes and limitations

- The page uses Google Fonts, Tailwind's browser CDN and Supabase's JavaScript CDN, so guests need an internet connection and those services must be reachable. GitHub Pages serves a public website; do not put private guest data, passwords or service-role keys in the repository.
- Guest names and, for accepting guests, their email addresses and phone numbers are stored in your Supabase database. Keep access to the host account secure and use the database only for wedding coordination.
- The public invitation is a shared link, not a personalised invitation code. The RSVP form uses the guest name to match a Pending record. Someone who knows a pending guest's name could submit on their behalf, so this design is convenient but is not identity verification. For a higher-assurance workflow, use unique invitation codes per household.
- A confirmation is shown on the website after a successful database save. This setup does not send an automatic confirmation email or notify the hosts by email.
- The RSVP deadline remains configured as 5 April 2027 at 23:59 ACST, matching the original page. The form closes in the guest's browser and the database function independently rejects submissions after the deadline.
