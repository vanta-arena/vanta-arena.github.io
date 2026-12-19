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

## Admin panel (demo)
`admin.html` is a visual demo with fake data (ban users, hide tournaments, site settings). It has **no real login or security** and saves nothing. Real admin access must be enforced on a backend (for example a role check with Supabase row-level security), never only in browser code.
