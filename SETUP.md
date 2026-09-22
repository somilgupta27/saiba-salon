# Setting up the admin portal at saibasalon.com/admin/

This document is the checklist to finish turning on the content manager.
Everything on the code side is already built and tested (see the summary I
gave you in chat). What's left are steps inside the Netlify dashboard —
things I cannot do for you because they require your own account and
approval.

## How this is designed to be secure (read this first)

- **No secrets in code or in the repo.** The admin panel (`/admin/`) never
  contains a password, API key, or GitHub token. It authenticates through
  **Netlify Identity**, and all publishing goes through **Netlify Git
  Gateway** — a service Netlify runs on their own servers. Your browser
  gets a short-lived session from Identity; Git Gateway checks that session
  on Netlify's server before it will read or write anything. There is
  nothing secret sitting in this repo for someone to steal.
- **Authorization is checked server-side, every time**, not just at login.
  Git Gateway re-validates the session on every single read/write the CMS
  makes — it's not a one-time gate that a modified browser page could
  sneak past.
- **This only works because your site is on Netlify.** You told me the
  Netlify site + saibasalon.com domain are already set up, which is why
  this is the right approach here — Identity/Git Gateway are Netlify-only
  features. (For the record: if the site were on GitHub Pages instead, none
  of this would function, because GitHub Pages can't run the server-side
  piece that Git Gateway needs — there'd be no secure way to let a browser
  publish to GitHub without a backend, and I would not have wired up a
  fake login screen as a substitute for that.)

## Step 1 — Push these files to GitHub

Commit and push the current state of this folder (including the new
`admin/`, `_data/`, `netlify.toml`, and updated `assets/js/*.js` /
`index.html`) to `somilgupta27/saiba-salon`, branch `main`.

**Important — do not push `archive/`.** I added `archive/` to `.gitignore`,
but that only stops it from being tracked *going forward*. If `archive/`
(or its old `admin-index.html`, `config.yml`, or the placeholder
`contact.json` with a fake phone number) was committed to this repo at any
point in the past, it is still sitting in your GitHub history and would be
served publicly at `saibasalon.com/archive/...` once deployed, since
Netlify publishes everything in the repo. Check with:

```bash
git log --all --oneline -- archive/
```

If that shows any commits, remove the folder from the repo (not from your
computer) and commit that removal:

```bash
git rm -r --cached archive/
git commit -m "Remove archive/ from published repo"
git push
```

## Step 2 — Turn on Identity

1. Netlify dashboard → your `saiba-salon` site → **Site configuration →
   Identity → Enable Identity**.
2. Under **Registration**, set it to **Invite only**. (This is the single
   most important setting — with "Open" registration, anyone on the
   internet could sign themselves up as an editor.)
3. Leave external providers (Google, GitHub login, etc.) off unless you
   specifically want them; email/password + invite is simplest for a small
   team.

## Step 3 — Turn on Git Gateway

1. Same Identity settings page → **Services → Git Gateway → Enable Git
   Gateway**.
2. Netlify will ask you to authorize access to GitHub. Approve it — this
   creates Netlify's own connection to your repo; it is not a personal
   access token you manage, and it never appears in this codebase.
3. Optional but recommended: under Git Gateway, restrict access to a
   specific Identity **role** (e.g. `admin`) so that only people you
   explicitly promote can publish, even if you later invite someone for a
   lesser purpose.

## Step 4 — Invite the people who should be able to edit the site

1. Identity tab → **Invite users** → enter each person's email.
2. They'll get an email with a link that opens `saibasalon.com/admin/` and
   lets them set a password.
3. If you set up role restriction in Step 3, open each invited user's
   record and add the `admin` role (Identity → click the user → Roles).

## Step 5 — Confirm the route

Once Steps 1–4 are done and Netlify has redeployed (pushing in Step 1
triggers this automatically), `https://saibasalon.com/admin/` will show the
sign-in screen. No DNS changes are needed beyond what's already pointing
your domain at Netlify — `/admin/` is just a folder in the same site.

## Step 6 — Try it end-to-end

1. Visit `saibasalon.com/admin/`, log in as an invited user.
2. Open any collection (e.g. **Contact & Hours**), change something small,
   **Save**. Because `publish_mode: editorial_workflow` is on, this creates
   a draft, not a live change yet.
3. Go to the **Editorial Workflow** board inside the CMS, open your draft,
   and use **Preview** — it will link to a Netlify deploy preview showing
   exactly what the live site would look like with that change.
4. If it looks right, click **Publish**. That merges the change to `main`,
   Netlify deploys it, and it goes live within roughly a minute.
5. To reject/undo a draft before publishing, delete it from the Editorial
   Workflow board. To undo something *already* published, use the site's
   **Deploys** tab in Netlify and click **"Publish deploy"** on the
   previous deploy to roll back instantly, or revert the commit on GitHub.

## What you do NOT need to do

- No environment variables to set — Git Gateway doesn't use one.
- No separate hosting account, server, or database.
- No changes to DNS beyond what's already configured for saibasalon.com →
  Netlify.

## A couple of content notes

- The service category **icons** (the small line-drawing on each service
  tile) are intentionally not editable from the CMS — they're small hand
  drawn SVGs, and letting arbitrary markup into that spot would be a real
  security risk. Titles, tile photos, the list of services, and everything
  in Products can be edited; icons stay code-only. If you ever want a new
  icon, ask me and I'll add it directly.
- Please avoid uploading `.svg` files through the CMS media picker — stick
  to `.jpg`/`.png`/`.webp` for photos and logos. An SVG can carry a hidden
  script, and while the site is configured to block that script from
  running, it's simplest to just not upload that file type in the first
  place.
- The **Team** section is still hidden on the live site (per your earlier
  request). I kept `_data/team.json` and its CMS collection working so you
  can edit and preview team content now — it just won't appear publicly
  until the `hidden` attribute is removed from the `#team` section in
  `index.html`. Let me know when you want that switched on.
