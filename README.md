# VANTA Arena – Website Prototype

Static prototype (HTML, CSS, vanilla JavaScript). No build tools, no backend, no external dependencies. All tournaments, teams, players and statistics are **demo data**. Sign-in, registration and payments are not implemented; they show a "Backend not connected" message.

## Deploy on GitHub Pages
1. Create a new repository on GitHub (for example `vanta-arena`).
2. Upload `index.html`, `style.css`, `script.js`, `README.md` and the `assets/` folder to the repository root (drag and drop on the repository page, or use `git push`). Keep `index.html` at the root, not in a subfolder.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose branch **main** and folder **/ (root)**, then click **Save**.
5. After a minute or two the site is live at `https://<your-username>.github.io/<repository-name>/`.

All paths are relative (`assets/logo.svg`, `style.css`), so the site works under the `/<repository-name>/` subpath.

## Local preview
Open `index.html` in a browser.

## Accounts and admin (Supabase)
1. Create a free project at supabase.com.
2. SQL Editor: run `supabase.sql`.
3. Project Settings -> API: copy the Project URL and anon key into `config.js` (never the service_role key).
4. Authentication -> URL Configuration: set Site URL to your published website address.
5. Register your own account on `login.html#register`, then run the commented `update ... role = 'admin'` line from `supabase.sql` with your email. Only then does `admin.html` open for you.
Profiles are at `profile.html?u=username`. Tournaments and settings in the admin panel are still demo.
