# SUBMISSION.md — Devpost submission text

Ready-to-paste text for the Devpost form. The repository and live demo links are final. Only the **demo video link** is still empty — add it after you upload the video.

**Short AI disclosure line (for any form field that asks):** Built with help from an AI coding agent (Freebuff), as Cosmo Hacks allows when disclosed. I reviewed the code and tested every feature myself. No AI runs inside the app.

---

**Project name:** PadhaiPlan

**Tagline (one line):** A free, offline study planner that tells high school students what to study today.

**Links to fill in**

- Public GitHub repository: **https://github.com/udworld6-cell/padhaiplan**
- Live demo (GitHub Pages): **https://udworld6-cell.github.io/padhaiplan/**
- Demo video (2–3 min): **<paste YouTube link or Devpost video link>**
- Division: **High School**
- Built during the hackathon window: **19 December 2026 – 24 December 2026**

---

## Inspiration

Every high school student in India knows this feeling: three subjects of homework, a revision plan for next week's unit test, a project file, and an exam date that somehow arrives too fast. Most of us track this in our head or in random chat messages. So we end up doing the newest or easiest homework first, not the work that is due tomorrow. I wanted a planner that is free, made for a phone, and works without internet — because a student's phone may not have data at home at night or at school. That became PadhaiPlan.

## Problem

High school students have many small deadlines and exam dates across many subjects. They have no simple, free, offline tool that answers one question every day: **what should I study today?** Paid study apps need an account and internet. Generic to-do apps ignore exam dates and do not know that a Maths test in two days makes Maths homework more urgent. Many students also cannot see how much they actually studied this week. PadhaiPlan solves this one problem for one group: high school students.

## What it does

- **Tasks:** add homework or revision with subject, due date, estimated minutes and priority. Edit and delete any task. Open tasks are sorted by due date and priority.
- **Exam countdown:** add exams with a date. PadhaiPlan shows a live countdown ("3 days left", "Today!") and gives tasks in that subject a boost.
- **Today's plan:** the app builds a study plan automatically. It scores every open task by due date, how late it is, priority, and the nearest exam for that subject. The most urgent task always comes first, even if it is longer than the time left. Then it adds more tasks while they fit the daily goal (for example 120 minutes). The plan updates the moment you add, finish or delete a task.
- **Progress:** tasks done this week, study minutes this week, a day streak, total tasks, a 7-day bar chart, and a subject-wise breakdown for the week.
- **Offline PWA:** installable from the browser, with a service worker that caches the whole app. It opens and works with no internet.
- **Data ownership:** everything is saved in the browser's localStorage. No server, no login, no tracking. Export a JSON backup and import it on another device.
- **For every student:** dark mode (and light), English and simple Hinglish labels, mobile-first design, and a **Try sample data** button so a new user sees the whole app in 10 seconds. A short "How it works" guide is inside the app.

## How we built it

PadhaiPlan is plain static web code with **no build step and no runtime dependencies**:

- **HTML** for one page with five views (Today, Tasks, Exams, Progress, More), native dialogs for the add/edit forms, and a bottom navigation bar for phones.
- **CSS** with custom properties for dark and light themes, a mobile-first layout, cards, chips, progress bars and a CSS bar chart.
- **Vanilla JavaScript**, split in two:
  - `js/core.js` — pure, testable logic: date helpers, the urgency score, sorting by due date, `generateDailyPlan` (greedy fill of the minute budget), `computeStats` (week totals, streak, last 7 days, subject split), English/Hinglish labels, and import/export validation.
  - `js/app.js` — rendering with small template functions, event delegation, localStorage persistence (versioned key `padhaiplan.v1`), export/import via Blob and FileReader, install prompt, and service worker registration.
- **PWA:** `manifest.webmanifest` with generated PNG icons, and `sw.js`, a cache-first service worker with a versioned cache and a network refresh in the background.
- **Tests:** 19 Node tests using the built-in `node:test` runner, plus a browser page with the same checks.
- **Tools:** the Freebuff AI coding agent, Git, GitHub Pages for free hosting, Node.js only for the tests and for drawing the icons.

## Challenges

1. **Making the plan feel right.** My first scoring let a high-priority task due today beat an overdue task. I changed the formula so overdue work ranks above due-today work, and lowered priority points so they break ties instead of dominating dates.
2. **Fitting a time budget.** Some tasks are longer than the time left. I changed the planner so the most urgent task is always included first, then other tasks are added greedily while they fit. A short low-priority task can never push out urgent work.
3. **Working offline from the very first visit after install.** I precached the whole app shell (HTML, CSS, JS, manifest, icons) and added a navigate fallback to `index.html`, then tested by reloading in airplane mode.
4. **Importing other people's backup files safely.** The importer validates the shape, fixes bad values (minutes, priorities, dates), drops invalid tasks and makes duplicate IDs unique, so a broken file can never crash the app.
5. **Words for every label in two languages.** All text lives in one dictionary with English and Hinglish, including dynamic labels like "Overdue by 2 days" / "2 din late".

## What we learned

- How to split an app into pure logic and UI code, so the important rules can be tested automatically.
- How to build a real PWA: manifest, icons, service worker lifecycle, cache versioning, the beforeinstallprompt event, and why it only works on HTTPS or localhost.
- How to design for a phone first: bottom navigation, large tap targets, safe-area padding, and short labels.
- How to use an AI coding agent well: give clear requirements, review every change, test each feature, and ask for fixes when a rule is wrong. AI wrote the code, but I tested it and must be able to explain all of it.
- That a small, focused tool is better than a big one: one question — "what should I study today?" — done well.

## What's next

- A short focus timer per plan item, so study minutes could be measured instead of estimated.
- Weekly recurring timetable slots (school days and weekends) for students who want a fixed routine.
- More languages (Hindi in Devanagari, Bengali, Assamese, and others) using the same dictionary system.
- Optional local reminders for exam countdowns.
- A teacher/class mode that shares a syllabus and exam dates through a simple exported file, without any server.

## Built with

`html` `css` `javascript` `pwa` `service-worker` `localstorage` `web-manifest` `json` `nodejs` `node-test-runner` `github-pages` `freebuff`

## Team

**Udipta Patgiri** — solo participant, High School division, India. Idea, requirements, testing, demo video and submission. No team members.

## AI disclosure

- **Tool used:** Freebuff AI coding agent.
- **How it was used:** Built with help from an AI coding agent (Freebuff), as Cosmo Hacks allows when disclosed. Freebuff wrote the first version of the code, tests, icons and documentation from my idea and feature list. I reviewed the code, tested every feature in the browser and on a phone, ran the tests, and asked for fixes (for example, the overdue-vs-today scoring change and the "most urgent task always first" plan rule).
- **AI in the product:** none. PadhaiPlan has no AI feature. No paid API or external service is used at runtime.
- **Original work:** the project was created during the Cosmo Hacks 2026 build window starting 19 December 2026. No earlier project was reused.
- **Understanding:** I can explain the urgency score, plan generation, stats, import/export and service worker in my own words, and I did so in the demo video.

## Workshop bonus (fill in yourself)

If workshop takeaways are required for bonus points, add them here, for example:

> **Workshop takeaways** — Attended: *(workshop name, date)*
> - Takeaway 1: … *(one or two sentences in your own words)*
> - Takeaway 2: …
> - Takeaway 3: …

---

## Final Devpost checklist

- [x] Repo is **public**, link works, code is at the root.
- [x] Live GitHub Pages link works and **Try sample data** works.
- [ ] Video is 2–3 minutes and starts with "Hi, I am Udipta Patgiri, High School division".
- [ ] Video link is added above (public or unlisted).
- [ ] Optional: README screenshots added to `screenshots/`.
- [ ] Division selected: **High School**.
- [ ] Team: only **Udipta Patgiri**.
- [ ] Tags entered under "Built with".
- [ ] AI disclosure copied in.
- [ ] Optional: workshop takeaways added.
- [ ] Submit **before 18 January 2027, 4:00 pm CST** (= 19 January 2027, 3:30 am IST). Aim to submit a day early.
