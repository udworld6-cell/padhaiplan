# DEMO_SCRIPT.md — PadhaiPlan demo video (2 to 3 minutes)

**Rules to hit:** 2–3 minutes long · explains the idea · explains how it was built · shows how it works · **says the division ("High School") at the start**.

Recorded by **Udipta Patgiri** (solo). Target length: **2:40** (allowed range 2:00–3:00). Read at a calm, normal pace — do not rush.

**Live app to record:** https://udworld6-cell.github.io/padhaiplan/

**First line (must be said at the start):** "Hi, I am Udipta Patgiri, High School division."

---

## Before you press record

1. Open the live app: **https://udworld6-cell.github.io/padhaiplan/** — on a phone **or** on a laptop with the mobile view in DevTools (`Ctrl+Shift+M`) at about 390 × 844. A phone recording is the best proof that it is mobile-first. (The repo is at https://github.com/udworld6-cell/padhaiplan.)
2. Open the live site once while online so the service worker is ready, then clear any old sample data (**More → Clear all tasks and exams**) so the app starts empty. Keep the **Export** backup of your sample/real data if you want.
3. Close notifications and other tabs. Use a quiet room. Check microphone level.
4. Have `index.html` and `js/core.js` open in an editor tab if you want to show code for a few seconds.
5. Screen recording tools: phone built-in recorder, or OBS / Loom / the Windows or macOS screen recorder. Record in landscape or portrait — keep one orientation for the whole video.

---

## Timed script

### 0:00 – 0:12 · Opening (say the division clearly)

> "Hi, I am Udipta Patgiri, High School division. This is PadhaiPlan — a free, offline study planner for high school students in India. It is my solo project for Cosmo Hacks 2026."

*On screen: PadhaiPlan home screen (empty state with the welcome card).*

### 0:12 – 0:38 · The problem

> "Here is the problem I see around me. Students get homework, revision and projects from many subjects, and exam dates come one after another. Most of us keep all this in our head. So we do the easy or newest homework first, not the work that is due soon. Exam dates arrive suddenly. And we have no simple way to see how much we really studied this week. Most planners are paid, need an account and internet, or are built for a laptop. PadhaiPlan fixes this with one simple app on a phone, and it works offline."

*On screen: stay on the home screen, then slowly tap through empty Tasks and Exams tabs to show how clean it is.*

### 0:38 – 1:55 · Live demo (the main part)

> "Let me show it in ten seconds. I tap 'Try sample data'. This loads a ready-made week of tasks and exams, with dates relative to today. That way you can try it right now."

*Tap **Try sample data** on the Today tab.*

> "This is the Today tab. At the top, I can see how many tasks I finished today, my study minutes out of my daily goal, and my day streak. Below that is the exam countdown: Maths Unit Test in three days, Science in nine days. The courses closest to an exam are shown first."

*Point at the exam cards.*

> "And this is today's plan. PadhaiPlan picked these tasks for me automatically. It looks at four things: the due date, how late a task is, its priority, and whether that subject has an exam coming soon. The most urgent task always comes first. Then it adds more tasks only while they fit my daily goal, which is 120 minutes."

*Point at the plan items and chips.*

> "Let me add a new task. I tap 'Tasks', then 'Add task'. Subject: Maths. Task: Revise trigonometry identities. Due date: today. Thirty minutes. Priority: High. Save. Now the task list is sorted by due date."

*Type slowly enough for the viewer to read. Save.*

> "Back on Today, because this task is due today and high priority, it moved into the plan. I will mark the first task done by tapping the circle. Look — my done count goes up, and minutes are added."

*Tap a check circle on Today.*

> "On the Tasks tab, editing and deleting are here. And in the Exams tab I can add an exam. I will add 'Computer Unit Test' in two days. Save. It shows with its countdown, and tasks for that subject will now get a boost in the plan."

*Add the exam, go back to Today to show the new countdown card.*

> "Now the Progress tab. Tasks done this week, study minutes this week, my day streak, and total tasks. The bar chart shows my last seven days, and below it I can see which subject took the most time this week."

*Show Progress briefly, then go to More.*

> "In More, I can change my daily goal, switch between English and simple Hinglish, switch to light theme, and export my data as a JSON file or import it back. There is also the full 'How it works' guide."

*Switch the language to Hinglish for two seconds, then back.*

> "Now the best part. I will turn off the internet on my phone."

*Turn on airplane mode, then pull to refresh / reopen the installed app.*

> "PadhaiPlan still loads, because a service worker saved the whole app in the browser cache. The data lives in the browser itself, so it is still here. No server, no login, no internet needed. I can even install it to my home screen like a normal app."

*Show it reopening offline, then turn the network back on.*

### 1:55 – 2:25 · How it was built

> "For the build: I used the Freebuff AI coding agent to write the first version of the code, based on my own idea and feature list. The app uses plain HTML, CSS and vanilla JavaScript, with no build step and no libraries. I split the code into two parts. The file core.js holds all the logic as pure functions: the urgency score, sorting tasks by due date, generating the daily plan, and the statistics. The file app.js handles the screen, the buttons and saving data in the browser. A manifest and a service worker make it an installable offline app. It is hosted for free on GitHub Pages."

*Show `js/core.js` for a few seconds, scroll near `urgencyScore` and `generateDailyPlan`.*

> "I reviewed the code, tested every feature myself, and we also wrote 19 automated tests for the logic: sorting, plan generation, stats, and import and export. All 19 pass. I also asked the AI to change one rule — the most urgent task must always be in the plan even if it is longer than the time left — and it fixed the code and tests for that. AI helped me write the code, but I understand and can explain every part of it."

### 2:25 – 2:40 · Closing

> "PadhaiPlan is free, open source under the MIT license, and built for students who want to study smarter with the phone they already have. Thank you for watching — and try it yourself with the sample data button."

---

## After recording — checks before upload

- [ ] Length is between **2:00 and 3:00** (not shorter, not longer).
- [ ] The **first sentence** contains "Hi, I am Udipta Patgiri, High School division".
- [ ] The screen is readable: text is not too small, buttons are visible when tapped.
- [ ] You show: sample data, Today plan, add task, mark done, add exam, Progress, export/import (or More), offline mode.
- [ ] Audio is clear and there is no background noise.
- [ ] Upload to YouTube as **Public** or **Unlisted** (not Private), or upload the file directly to Devpost. Put the link in `SUBMISSION.md` → "Video".
- [ ] Do **not** show any personal data, other tabs, or notifications.
