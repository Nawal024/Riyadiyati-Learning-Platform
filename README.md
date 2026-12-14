<div align="center">

<img src="docs/screenshots/banner.png" alt="Riyadiyati — Math to the Summit" width="100%">

# Riyadiyati — Math to the Summit

**رياضياتي نحو القمة** · *قوانين أفهمها، مهارات أتقنها، ونافس أحقق فيها التميز.*

An interactive Arabic-first platform for learning, practicing, and mastering middle-school mathematics, built around readiness for the national **Nafs** assessment.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Hand_Landmarker-0097A7?logo=google&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-E10098?logo=framer&logoColor=white)

</div>

---

## Overview

Riyadiyati turns math practice into a guided climb. Students study every law with step-by-step worked examples, practice with Nafs-style questions, and receive an instant diagnosis of *why* an answer was wrong, not just *that* it was wrong. Teachers get a dedicated dashboard with class-wide insights, and a computer-vision **Classroom Mode** that lets the entire class answer at the same moment by raising their fingers in front of a camera.

The content follows the current Saudi mathematics curriculum for grades 7–9 (first, second, and third intermediate), with in-depth coverage of the third grade, the year assessed by Nafs.

## Highlights

- **Misconception-driven diagnosis.** Every wrong option in the question bank is mapped to a specific misconception (92 in total). Students see the reasoning error behind their choice, and teachers see which misconceptions are most common across the class.
- **Classroom Mode with real-time hand tracking.** On-device hand landmark detection counts raised fingers (1–4) for every student, splits the camera view into two teams, and scores each round by the team's top-voted answer.
- **Mastery map.** Each unit is a station on the path to the summit, filling in as the student's mastery grows, with a daily recommendation for what to review next.
- **Tamper-evident achievement cards.** Students share a card containing a verification code bound to their name and results. Any edit to the numbers invalidates the code on the teacher's dashboard.
- **Privacy by design.** No accounts and no personal data: progress lives on the student's own device, and camera frames are processed locally and never uploaded.
- **RTL-first math rendering.** A custom renderer for fractions, exponents, subscripts, and roots displays math correctly in right-to-left Arabic text, with Arabic-Indic numerals.
- **Zero-infrastructure deployment.** The app is fully static. Deploy it to any static host, or build it into a single self-contained HTML file.

## Screenshots

<img src="docs/screenshots/learning.png" alt="Worked examples, error diagnosis, and games" width="100%">

<img src="docs/screenshots/teacher.png" alt="Teacher dashboard and leaderboard" width="100%">

<img src="docs/screenshots/classroom.png" alt="Classroom Mode" width="100%">

## Features

### For students

| Section | Route | What it does |
|---|---|---|
| Sign-in | `#/` | First name and grade only |
| Home | `#/home` | Summit map of units, progress stats, daily recommendation |
| Law Library | `#/library` | Search, then grade → unit → lesson: laws, explanation, step-by-step worked example, key notes, common pitfall, optional video |
| Printable Summary | `#/print/:grade/:unit` | One-page A4 summary of a unit |
| Nafs Challenge | `#/nafs` | Practice by unit, retry mistakes, grade-level final, and a timed full exam |
| Brain Challenges | `#/brain` | One-Minute Challenge, Spot the Error, logic puzzles |
| Games | `#/games` | Law Matching, Operations Race, Laws Wheel |
| My Achievements | `#/achievements` | Stats, badges, strengths, and areas to review |
| Achievement Card | `#/card` | Shareable card with a verification code |

### For teachers

| Section | Route | What it does |
|---|---|---|
| Teacher Dashboard | `#/teacher` | PIN-protected; verify achievement cards, class log, top misconceptions, leaderboard, Excel export |
| Classroom Mode | `#/classroom` | Opened from the dashboard; whole-class challenge on the smart board |

## How it works

### Misconception engine
Questions are written in a compact format where each distractor carries a misconception ID. When a student picks a wrong option, the app shows the matching misconception and its correction, records it in the student's progress, and queues the question to reappear at the end of the session. The teacher dashboard aggregates these records into a ranked list of the misconceptions that need re-teaching.

### Classroom Mode
- **Detection.** MediaPipe Hand Landmarker runs in the browser and is loaded only when the camera starts. A finger counts as raised when its tip is above its middle joint and the hand is held upright.
- **Stability.** Readings are smoothed over recent frames to prevent flicker, and ties never score.
- **Onboarding.** A "How to play" screen precedes every session, with a seating diagram, a finger chart, and a live camera test for each team.
- **Fallback.** Manual +/− controls let the teacher record votes for students outside the camera's range.

The teacher chooses one of two play modes before each session:

| | Split mode (default) | Turns mode |
|---|---|---|
| Idea | Both teams answer the same question simultaneously | Teams alternate questions |
| Layout | The camera view is divided at the midline, one team per side | Any seating; only the active team votes |
| Scoring | +10 for each team whose correct option outvotes every other option, +5 bonus for the team with higher accuracy | +10 when the correct option outvotes every other option |

### Verification codes
The achievement card encodes the student's results (grade, questions answered and correct, mastery, badges, points, top misconception, and date) together with a signature derived from the student's name and a configurable key. The teacher enters the name and code on the dashboard to confirm the card is authentic before adding it to the class log.

## Content at a glance

| Grades | Units | Lessons | Questions | Misconceptions | Spot the Error | Puzzles | Match pairs | Badges |
|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| 3 | 22 | 54 | 124 | 92 | 12 | 12 | 16 | 8 |

## Tech stack

- **React 18** and **TypeScript** (strict) with **Vite 5**
- **React Router** (HashRouter) for host-agnostic routing
- **Framer Motion** for animations
- **MediaPipe Tasks Vision** (Hand Landmarker) for in-browser hand tracking
- `useSyncExternalStore`-based progress store persisted to `localStorage`
- **Alexandria** variable font, self-hosted
- Design tokens in CSS custom properties; per-feature stylesheets

## Getting started

```bash
npm install
cp .env.example .env.local   # then set your own values
npm run dev           # development server at http://localhost:5173
npm run typecheck     # type checking
npm run build         # production build → dist/
npm run build:single  # single self-contained HTML file → dist-single/
npm run preview       # preview the production build
```

**Deployment.** `dist/` can be served from any static host (GitHub Pages, Netlify, Vercel). Classroom Mode requires camera access, so it must be served over `https` or from `localhost`, in a modern Chromium-based browser.

## Configuration

**Environment variables.** Copy `.env.example` to `.env.local` and set your own values before running or building. `.env.local` is git-ignored.

```bash
cp .env.example .env.local
```

| Variable | Purpose |
|---|---|
| `VITE_TEACHER_PIN` | Access PIN for the teacher dashboard |
| `VITE_VERIFY_SALT` | Signing key for achievement-card verification codes |

**Platform settings** live in [`src/config/site.ts`](src/config/site.ts):

| Key | Purpose |
|---|---|
| `name`, `slogan` | Platform identity |
| `digits` | `'arabic'` (٠١٢٣) or `'western'` (0123) numerals |
| `points` | Points per correct answer by difficulty |

Classroom Mode settings (round length, timer, points, guidance text) are in [`src/features/classroom/modes.ts`](src/features/classroom/modes.ts).

## Project structure

```
src/
├── config/site.ts           # Platform settings
├── data/                    # All content, separated from UI code
│   ├── types.ts             # Data model and math notation
│   ├── content/grade1-3.ts  # Units, lessons, and laws
│   ├── questions/           # Question bank
│   ├── misconceptions.ts    # Misconception dictionary
│   ├── activities/          # Spot the Error, puzzles, match pairs
│   ├── badges.ts            # Badges and unlock rules
│   └── index.ts             # Indexes and query helpers
├── lib/                     # Progress store, stats, verification, search, hand tracking
├── components/              # Shared UI (MathText, Icon3D, Layout, …)
├── features/<feature>/      # One folder per feature, each with its own stylesheet
└── styles/                  # Design tokens, base, layout, shared components
```

## Authoring content

All content lives under `src/data`. Adding a lesson or question requires no UI changes: it appears automatically in the library, search, map, print view, and challenges.

**Math notation.** Text is written in a compact syntax and rendered by `<MathText>`:

| Syntax | Renders as |
|---|---|
| `{3/4}` | Fraction |
| `س^2`, `س^{ن+1}` | Exponent |
| `س_1` | Subscript |
| `√{25}` | Square root |

Numbers are written as `0-9` and converted at render time according to `digits`.

**Adding a question** (`src/data/questions/grade3.ts`):

```ts
q('g3-ineq-solve', 2, 'nafs',
  'حل المتباينة −2س > 8 هو:',       // prompt
  'س < −4',                           // correct answer
  [['س > −4', 'sign-flip-ineq'],      // distractors with misconception IDs
   ['س < 4', 'neg-ops'],
   ['س > 4', 'neg-ops']],
  'نقسم على −2 ونقلب الرمز.'),         // explanation
```

- **Level:** `1` easy, `2` medium, `3` advanced.
- **Type:** `'nafs'` Nafs-style, `'higher'` higher-order thinking, `'life'` real-world problem.
- **New misconceptions** are appended to the end of the list in `misconceptions.ts`, since their order is part of the verification code.
