# DEPLOY.md — Publish PadhaiPlan on GitHub Pages

> **Status: done.** The repo is public at https://github.com/udworld6-cell/padhaiplan and the app is live at https://udworld6-cell.github.io/padhaiplan/ (Pages source: `main`, `/ (root)`). This file is kept as a reference for redeploying or changing settings.

Account: **udworld6-cell**. Repository name used below: **padhaiplan** (you can pick another name; then the URL changes to `https://udworld6-cell.github.io/<repo-name>/`).

The app is plain static files at the **root** of the repo, so GitHub Pages needs no build step and no settings inside the code.

> Do not put any password, token or secret in any file. The steps below use only normal GitHub login in the browser.

---

## Option A — GitHub website only (no Git commands)

### 1. Create the repository

1. Go to <https://github.com/new> and sign in as **udworld6-cell**.
2. **Repository name:** `padhaiplan`
3. **Description:** `PadhaiPlan — free offline study planner for high school students (Cosmo Hacks 2026)`
4. Select **Public**. (Required by the hackathon rules.)
5. Do **not** tick "Add a README", "Add .gitignore" or "Choose a license" — this folder already has them.
6. Click **Create repository**.

### 2. Upload the project files

1. On the empty repository page, click **uploading an existing file**.
2. Drag **all files and folders from this project folder** into the upload box:
   - `index.html`
   - `css/`, `js/`, `icons/`, `tests/`, `tools/`
   - `manifest.webmanifest`, `sw.js`
   - `README.md`, `DEPLOY.md`, `DEMO_SCRIPT.md`, `SUBMISSION.md`, `LICENSE`, `.gitignore`
   - Do **not** upload `.git/` (hidden folder), `node_modules/`, or any `screenshots/` until you add real ones.
3. In **Commit changes**, type: `PadhaiPlan v1.0 — offline study planner for Cosmo Hacks 2026`
4. Click **Commit changes**.
5. Check that the repository shows `index.html` at the top level (not inside another folder). If everything landed inside a subfolder, move it or upload again from inside the correct folder.

### 3. Turn on GitHub Pages

1. In the repo, click **Settings** → **Pages** (left menu).
2. Under **Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` · folder `/ (root)`
3. Click **Save**.
4. Wait 1–3 minutes. Refresh the **Pages** screen. When it says *Your site is live at …*, open:

   **`https://udworld6-cell.github.io/padhaiplan/`**

### 4. Check the live site

- [ ] The page opens and shows the PadhaiPlan header on a phone-sized screen.
- [ ] **Try sample data** fills the Today tab (plan, exam countdown, hero stats).
- [ ] **Tasks** tab: add a task, edit it, delete it.
- [ ] **Exams** tab: add an exam; the countdown appears on Today.
- [ ] **Progress** tab: stats and the 7-day chart show numbers.
- [ ] **More** tab: switch language to Hinglish and back; switch theme to Light and back; **Export data** downloads a `.json` file; **Import data** restores it.
- [ ] Offline test on a phone or laptop: load the site once, then turn on airplane mode / stop the network and reload. The app must still open.
- [ ] Install test: browser menu → **Install app** / **Add to Home screen**. It should open without a browser bar.

### 5. If something is wrong

| Problem | Fix |
| --- | --- |
| 404 on the Pages URL | Wait 2 more minutes. Check **Settings → Pages** says the site is live. Check `index.html` is at the repo root. |
| Site shows the README instead of the app | `index.html` is probably inside a subfolder. Move it to the root. |
| Offline mode does not start | The service worker needs HTTPS. Open the `https://…github.io/…` URL (not `file://`), load it once, then test offline. In Chrome DevTools → **Application → Service Workers** you should see `sw.js` as *activated*. |
| Old version still shows after an update | Change `CACHE_VERSION` in `sw.js` (for example `padhaiplan-v2`), commit, reload twice. |
| CSS or JS does not load | File names are case-sensitive on GitHub Pages. Check the folders are `css/`, `js/`, `icons/` in lowercase. |

---

## Option B — with Git on your computer (optional)

```bash
cd padhaiplan
git init
git add .
git commit -m "PadhaiPlan v1.0 — offline study planner for Cosmo Hacks 2026"
git branch -M main
git remote add origin https://github.com/udworld6-cell/padhaiplan.git
git push -u origin main
```

Then do **Step 3** (turn on GitHub Pages) above. When Git asks for a password, use a personal access token or GitHub Desktop / `gh auth login` — never save a token in a file in this repo.

After any later change:

```bash
git add .
git commit -m "Describe the change"
git push
```

---

## Make the repository public (required)

The hackathon needs a **public** repository. In **Settings → General → Danger Zone → Change visibility**, set it to **Public** if it is not already.

## Final checklist

- [ ] Repo is **public** and named `padhaiplan` (or your chosen name).
- [ ] `https://udworld6-cell.github.io/padhaiplan/` loads the app.
- [ ] The Pages URL is added to the Devpost submission ("Try it out" links).
- [ ] README has your screenshots (optional but good for judging).
- [ ] `CACHE_VERSION` in `sw.js` is bumped after any file change you make later.
