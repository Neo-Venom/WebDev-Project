# FocusMate — Collaborative Study Platform

A simple frontend web app built for the **PS 7: FocusMate** problem statement using plain **HTML, CSS, Vanilla JavaScript, DOM manipulation, and LocalStorage** (no frameworks or external libraries).

Students can create and join study rooms, manage study goals, run a Pomodoro timer, and track completed sessions, streaks, and weekly progress.

## Features

### MVP 1 (Core)
- **Study Rooms:** Create new study rooms with a name and optional topic, join a room, or delete a room.
- **Study Goals:** Add goals, check them off when completed, pick an active goal for the timer, and delete goals.
- **Pomodoro Timer:** Switch between Focus (25 min), Short Break (5 min), and Long Break (15 min) with Start/Pause, Reset, and a **Mark Done** button to log a focus session immediately.
- **Session Tracking:** Automatically logs completed focus sessions with date/time, room, goal, and duration.

### MVP 2 (Extended)
- **Room Participation:** Displays member names and active participant count for each room. Updates when you join a room or change your display name.
- **Daily & Weekly Streaks:** Calculates consecutive study days (daily streak) and active days in the last 7 days.
- **Study History:** Shows a table of all completed focus sessions with an option to clear history.
- **Productivity Dashboard:** Displays total sessions, total minutes, daily streak, active days (7d), and a 7-day bar chart built with plain CSS.

## Tech Stack
- **HTML5** — Semantic structure (`header`, `main`, `section`, `table`, `footer`)
- **CSS3** — CSS variables, Grid, Flexbox, responsive media query (`@media (max-width: 760px)`), bar chart
- **Vanilla JavaScript (ES6)** — DOM manipulation, event listeners, arrays/objects, `setInterval`, `Date`, `localStorage`

## Project Structure

```text
WebDev-Project/
├── index.html      # Page layout and semantic structure
├── style.css       # Styling, responsive layout, and bar chart
├── script.js       # App state, timer, rooms, goals, dashboard logic
├── README.md       # Project documentation
└── .gitignore      # Files ignored by Git
```

## How to Run Locally

1. Clone or download this repository:
   ```bash
   git clone https://github.com/Neo-Venom/WebDev-Project.git
   cd WebDev-Project
   ```
2. Open `index.html` directly in any web browser (Chrome, Edge, Firefox).
   - No `npm install`, server, or build step is required.

## Deployment (Vercel)
This is a static HTML/CSS/JS site, so it deploys on Vercel with zero configuration:
1. Push this repository to GitHub.
2. Log in to [Vercel](https://vercel.com), click **Add New Project**, and import the GitHub repo.
3. Keep Framework Preset as **Other** and click **Deploy**.

## Known Limitations
- **No backend/database:** All data is stored locally in the browser's `localStorage`. Clearing browser data resets progress, and rooms are not synced across different devices or users.
- **Sample participants:** Starter rooms include mock participant names (`Ananya`, `Rohan`, `Kabir`, `Meera`, `Dev`) to demonstrate room participation without a real-time server.
- **Fixed timer durations:** Focus, Short Break, and Long Break are fixed at 25, 5, and 15 minutes.
- **No sound alert:** Session completion displays an on-screen status message instead of playing audio.
