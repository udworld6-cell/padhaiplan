# PadhaiPlan

**A free, offline-first study planner for high school students.**

Built for **Cosmo Hacks 2026** by **Udipta Patgiri** (solo participant, High School division, India).

- **Live app:** https://udworld6-cell.github.io/padhaiplan/
- **Demo video:** https://youtu.be/s-joiA207Rg
- **Source code:** https://github.com/udworld6-cell/padhaiplan

> A plain web app — no build step, no server, no login, no paid API. It installs as a PWA and works with no internet.

---

## The problem

High school students in India often carry a heavy load: daily homework, revision, projects, and a stream of unit tests and exams. Many students keep this in their head, in a chat with themselves, or on loose pages. The result is predictable:

- Students do the easy or latest homework first, not the most urgent work.
- Exam dates arrive suddenly and revision is rushed.
- There is no simple way to see how much they actually studied this week.

Big study apps and planners are often paid, need an account and internet, or are made for desktop. **PadhaiPlan solves one clear problem:** it gives a student a free phone-first planner that tells them what to study today, keeps exam dates visible, and works offline.

## What PadhaiPlan does

| Feature | What it does |
| --- | --- |
| **Tasks** | Add homework or revision with a subject, due date, estimated minutes and priority. Edit and delete any task. |
| **Exam countdown** | Add exams with a date. PadhaiPlan shows a countdown ("3 days left", "Today!") and puts tasks for that subject higher in the plan. |
| **Today's plan** | Picks tasks for today automatically. Overdue and near-due tasks come first, then priority and exam urgency. The plan fits your daily minute goal. |
| **Progress** | Tasks done this week, study minutes this week, a day streak, the last 7 days as a bar chart, and a subject-wise breakdown. |
| **Offline PWA** | Install it from the browser. A service worker caches the whole app, so it opens with no network. |
| **Your data** | Everything is saved in the browser's `localStorage`. Export a JSON backup and import it on another device. |
| **Dark + light theme** | Dark by default, one switch for light. |
| **English + Hinglish** | Switch labels to simple Hinglish in **More → Language**. |
| **Try it in 10 seconds** | A **Try sample data** button loads a ready-made week of tasks and exams relative to today. |
| **How it works** | A short in-app guide (Today screen and the More tab). |

### How the daily plan is chosen

1. Take every task that is not done yet.
2. Give each task an urgency score (overdue work always beats due-today work, and due-today work beats tomorrow):
   - **Due date:** due today = 45. Overdue = 45 + 4, plus 3 for each extra day late (1 day late = 52, 2 days late = 55, up to 73). A task due in *d* days gets `44 − 4·d` points (tomorrow = 36, ten or more days away = 0). No due date = 4.
   - **Priority:** High = 10, Medium = 5, Low = 0.
   - **Exam:** if the task's subject has an exam within 8 days, add `28 − 3·days` (exam today = 28).
3. Sort by score. The top task always goes in the plan, even if it is longer than the remaining time, because it is the most urgent work.
4. Add the next tasks in order while each one still fits the remaining minutes.

The plan is calculated live from your tasks, so it updates the moment you add, edit, finish or delete something. No server, no black box.

## Screenshots

Add your own screenshots to a `screenshots/` folder before you submit (README placeholders only — the app does not need them). Suggested set:

| File | What to capture |
| --- | --- |
| `screenshots/today.png` | Today tab with sample data loaded (hero, exam countdown, plan) |
| `screenshots/tasks.png` | Tasks tab with a few open tasks |
| `screenshots/exams.png` | Exams tab with countdown cards |
| `screenshots/progress.png` | Progress tab with stats and 7-day chart |
| `screenshots/more.png` | More tab (settings, data buttons, how it works) |

When you add them, replace this table with Markdown image tags, for example:

```md
![Today tab](screenshots/today.png)
```

## Tech stack

- **HTML5** — one page, semantic sections
- **CSS3** — custom properties, mobile-first layout, dark/light themes, no framework
- **Vanilla JavaScript (ES5-friendly)** — no build step, no runtime dependencies
- **PWA** — `manifest.webmanifest` + `sw.js` service worker (cache-first), icons in `icons/`
- **localStorage** — all data stays on the device
- **Node.js built-in test runner** — logic tests only; the app itself needs no Node
- **GitHub Pages** — free static hosting

## Project structure

```
.
├── index.html              # App shell: header, views, dialogs, bottom nav
├── css/style.css           # All styles (dark + light, mobile-first)
├── js/core.js              # Pure logic: sorting, urgency, plan, stats, import/export
├── js/app.js               # UI: rendering, events, localStorage, PWA hooks
├── manifest.webmanifest    # PWA manifest (name, icons, colours)
├── sw.js                   # Service worker: offline cache
├── icons/                  # App icons (192, 512, apple-touch-icon)
├── tools/make-icons.mjs    # Small Node script that drew the icons
├── tests/core.test.js      # Node tests for the core logic (19 tests)
├── tests/tests.html        # Same checks as a browser page
├── README.md               # This file
├── DEPLOY.md               # Step-by-step GitHub Pages guide
├── DEMO_SCRIPT.md          # Timed 2–3 minute video script
├── SUBMISSION.md           # Ready text for the Devpost form
└── LICENSE                 # MIT
```

`js/core.js` has no DOM code. It runs in the browser as `window.PadhaiCore` and in Node with `require`. That is why the testable logic (sorting, plan generation, stats, labels, import/export) is separate from the UI.

## Run it locally

The app is static, so any local web server works. Do **not** open `index.html` with `file://` for the full PWA test — service workers need `http://localhost` or HTTPS.

```bash
# 1. Get the code
git clone https://github.com/udworld6-cell/padhaiplan.git
cd padhaiplan

# 2. Start any static server (pick one)
python3 -m http.server 8080
# or: npx serve .

# 3. Open in a browser
#    http://localhost:8080
```

On a phone in the same Wi-Fi network: open `http://<your-computer-ip>:8080` (install needs HTTPS, but the app itself works).

**Try the app in 10 seconds:** open the Today tab → click **Try sample data** → the plan, exam countdown and stats fill up immediately.

## Run the tests

```bash
node --test tests/core.test.js
```

Expected: **19 tests, 19 pass**. The tests cover date helpers, due-date sorting, urgency scoring, exam boost, plan generation (budget, fallback, exam jump), stats (week totals, streak, last 7 days, subject split), English/Hinglish labels, backup import/export, and the sample data.

You can also open `tests/tests.html` in a browser (through the local server) to run the same checks on a page.

## Deploy on GitHub Pages

PadhaiPlan is already live on GitHub Pages: **https://udworld6-cell.github.io/padhaiplan/** (published from `main`, `/ (root)`).

To redeploy after a change: push to `main`. GitHub Pages rebuilds the site in 1–2 minutes. If you changed any cached file, bump `CACHE_VERSION` in `sw.js` first. Full steps are in [DEPLOY.md](DEPLOY.md).

## Privacy and limits

- No account, no server, no analytics, no tracking, no third-party requests.
- Data lives only in this browser's `localStorage`. Clearing browser data deletes it, so use **Export data** for backups.
- Study minutes are the estimated minutes of each task you mark done. They are not a stopwatch.
- The app is a planning aid, not a medical or mental-health tool.

## How AI tools were used

- **Built with the Freebuff AI coding agent.** I described the idea, the features and the hackathon rules to Freebuff. It wrote the first version of the code (HTML, CSS, `js/core.js`, `js/app.js`, service worker, manifest, tests, icons and docs).
- **Reviewed, tested and corrected by me (Udipta).** I ran the app on desktop and phone, tried adding, editing and deleting tasks, checked the plan order with sample data and a few real tasks, checked the exam countdown and the stats, tested export/import, tested offline mode, and ran the Node tests. I also asked Freebuff to change the plan rule so the most urgent task always comes first, and to fix test failures.
- **No AI runs inside the app.** PadhaiPlan has no AI feature and no paid API. The AI only helped write the code during the build window (starting 19 December 2026).
- I can explain every part of the code: the urgency formula in `js/core.js`, how `generateDailyPlan` fills the minute budget, how `computeStats` finds the streak and week totals, and how the service worker caches the app shell.

## License

MIT — see [LICENSE](LICENSE).

---

Made for **Cosmo Hacks 2026** · Theme: *Tech for Student & Community Life* · Solo entry by **Udipta Patgiri**, High School division.
