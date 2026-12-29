// FocusMate - Simple Collaborative Study Platform
// Uses plain JavaScript, DOM manipulation, and localStorage.

const STORAGE_KEY = "focusmate_data_v1";

// Starter rooms so the app is ready to use on first load
const DEFAULT_ROOMS = [
  { id: 1, name: "DSA Practice", topic: "Arrays, loops, recursion", members: ["Ananya", "Rohan"] },
  { id: 2, name: "Web Dev Lab", topic: "HTML, CSS, JavaScript", members: ["Kabir"] },
  { id: 3, name: "Exam Revision", topic: "Quiet reading & notes", members: ["Meera", "Dev"] }
];

// --- State Management (saved in localStorage) ---

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    return JSON.parse(saved);
  }
  return {
    userName: "Student",
    activeRoomId: 1,
    activeGoalId: null,
    rooms: DEFAULT_ROOMS,
    goals: [],
    sessions: []
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

let state = loadState();

// Timer variables (not saved permanently)
const MODE_MINUTES = { focus: 25, short: 5, long: 15 };
let currentMode = "focus";
let secondsLeft = MODE_MINUTES.focus * 60;
let timerId = null;

// --- DOM References ---

const nameForm = document.getElementById("nameForm");
const userNameInput = document.getElementById("userNameInput");
const statusMsg = document.getElementById("statusMsg");

const statSessions = document.getElementById("statSessions");
const statMinutes = document.getElementById("statMinutes");
const statDailyStreak = document.getElementById("statDailyStreak");
const statWeeklyStreak = document.getElementById("statWeeklyStreak");
const weeklyChart = document.getElementById("weeklyChart");

const activeRoomLabel = document.getElementById("activeRoomLabel");
const activeGoalLabel = document.getElementById("activeGoalLabel");
const modeButtons = document.querySelectorAll(".btn-mode");
const timerDisplay = document.getElementById("timerDisplay");
const startPauseBtn = document.getElementById("startPauseBtn");
const resetBtn = document.getElementById("resetBtn");
const completeBtn = document.getElementById("completeBtn");

const goalForm = document.getElementById("goalForm");
const goalInput = document.getElementById("goalInput");
const goalError = document.getElementById("goalError");
const goalList = document.getElementById("goalList");

const roomForm = document.getElementById("roomForm");
const roomNameInput = document.getElementById("roomNameInput");
const roomTopicInput = document.getElementById("roomTopicInput");
const roomError = document.getElementById("roomError");
const roomList = document.getElementById("roomList");

const historyBody = document.getElementById("historyBody");
const emptyHistoryMsg = document.getElementById("emptyHistoryMsg");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

// --- Helper Functions ---

function showMessage(text) {
  statusMsg.textContent = text;
  statusMsg.hidden = false;
  clearTimeout(showMessage.timeout);
  showMessage.timeout = setTimeout(() => {
    statusMsg.hidden = true;
  }, 3500);
}

function getLocalDateKey(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatTime(totalSeconds) {
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const secs = String(totalSeconds % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function getActiveRoom() {
  return state.rooms.find((room) => room.id === state.activeRoomId) || null;
}

function getActiveGoal() {
  return state.goals.find((goal) => goal.id === state.activeGoalId) || null;
}

// --- Timer Logic ---

function renderTimer() {
  timerDisplay.textContent = formatTime(secondsLeft);
  startPauseBtn.textContent = timerId ? "Pause" : "Start";
  completeBtn.hidden = currentMode !== "focus";

  const activeRoom = getActiveRoom();
  const activeGoal = getActiveGoal();
  activeRoomLabel.textContent = activeRoom ? activeRoom.name : "None selected";
  activeGoalLabel.textContent = activeGoal ? activeGoal.text : "General study";
}

function stopTimer() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
}

function switchMode(mode) {
  stopTimer();
  currentMode = mode;
  secondsLeft = MODE_MINUTES[mode] * 60;

  modeButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === mode);
  });

  renderTimer();
}

function startOrPauseTimer() {
  if (timerId) {
    stopTimer();
    renderTimer();
    return;
  }

  timerId = setInterval(() => {
    secondsLeft -= 1;
    renderTimer();

    if (secondsLeft <= 0) {
      stopTimer();
      if (currentMode === "focus") {
        logSession();
      } else {
        showMessage("Break is over! Ready for another focus session.");
      }
      secondsLeft = MODE_MINUTES[currentMode] * 60;
      renderTimer();
    }
  }, 1000);

  renderTimer();
}

function logSession() {
  const activeRoom = getActiveRoom();
  const activeGoal = getActiveGoal();

  const newSession = {
    id: Date.now(),
    room: activeRoom ? activeRoom.name : "Solo Study",
    goal: activeGoal ? activeGoal.text : "General study",
    minutes: MODE_MINUTES.focus,
    dateKey: getLocalDateKey(new Date()),
    displayTime: new Date().toLocaleString()
  };

  state.sessions.unshift(newSession);
  saveState();
  renderAll();
  showMessage(`Focus session saved (${newSession.minutes} min in ${newSession.room}).`);
}

// --- Study Rooms ---

function joinRoom(roomId) {
  state.activeRoomId = roomId;
  saveState();
  renderRooms();
  renderTimer();
  const room = getActiveRoom();
  if (room) {
    showMessage(`Joined "${room.name}".`);
  }
}

function deleteRoom(roomId) {
  state.rooms = state.rooms.filter((room) => room.id !== roomId);
  if (state.activeRoomId === roomId) {
    state.activeRoomId = state.rooms.length > 0 ? state.rooms[0].id : null;
  }
  saveState();
  renderRooms();
  renderTimer();
}

function renderRooms() {
  roomList.innerHTML = "";

  if (state.rooms.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-msg";
    empty.textContent = "No rooms yet. Create one above to get started.";
    roomList.appendChild(empty);
    return;
  }

  state.rooms.forEach((room) => {
    const isJoined = room.id === state.activeRoomId;
    const allMembers = isJoined ? [...room.members, `${state.userName} (you)`] : room.members;

    const card = document.createElement("div");
    card.className = isJoined ? "room-card joined" : "room-card";

    const top = document.createElement("div");
    top.className = "room-top";

    const info = document.createElement("div");
    const title = document.createElement("div");
    title.className = "room-title";
    title.textContent = room.name;

    const topic = document.createElement("div");
    topic.className = "room-topic";
    topic.textContent = room.topic || "General study session";
    info.append(title, topic);

    const count = document.createElement("span");
    count.className = "room-count";
    count.textContent = `${allMembers.length} studying`;
    top.append(info, count);

    const members = document.createElement("p");
    members.className = "room-members";
    members.textContent = allMembers.length > 0 ? `In room: ${allMembers.join(", ")}` : "In room: Nobody yet";

    const actions = document.createElement("div");
    actions.className = "room-actions";

    const joinBtn = document.createElement("button");
    joinBtn.type = "button";
    joinBtn.className = isJoined ? "btn btn-small" : "btn btn-small btn-primary";
    joinBtn.textContent = isJoined ? "Joined" : "Join Room";
    joinBtn.disabled = isJoined;
    joinBtn.addEventListener("click", () => joinRoom(room.id));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-small btn-danger";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => deleteRoom(room.id));

    actions.append(joinBtn, delBtn);
    card.append(top, members, actions);
    roomList.appendChild(card);
  });
}

// --- Study Goals ---

function toggleGoal(goalId) {
  const goal = state.goals.find((item) => item.id === goalId);
  if (goal) {
    goal.done = !goal.done;
    saveState();
    renderGoals();
  }
}

function focusGoal(goalId) {
  state.activeGoalId = state.activeGoalId === goalId ? null : goalId;
  saveState();
  renderGoals();
  renderTimer();
}

function deleteGoal(goalId) {
  state.goals = state.goals.filter((item) => item.id !== goalId);
  if (state.activeGoalId === goalId) {
    state.activeGoalId = null;
  }
  saveState();
  renderGoals();
  renderTimer();
}

function renderGoals() {
  goalList.innerHTML = "";

  if (state.goals.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-msg";
    empty.textContent = "No goals added yet.";
    goalList.appendChild(empty);
    return;
  }

  state.goals.forEach((goal) => {
    const li = document.createElement("li");
    li.className = "goal-item";
    if (goal.done) li.classList.add("done");
    if (goal.id === state.activeGoalId) li.classList.add("active-goal");

    const main = document.createElement("div");
    main.className = "goal-main";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = goal.done;
    checkbox.addEventListener("change", () => toggleGoal(goal.id));

    const text = document.createElement("span");
    text.className = "goal-text";
    text.textContent = goal.text;
    main.append(checkbox, text);

    const actions = document.createElement("div");
    actions.className = "goal-actions";

    const focusBtn = document.createElement("button");
    focusBtn.type = "button";
    focusBtn.className = "btn btn-small";
    focusBtn.textContent = goal.id === state.activeGoalId ? "Unfocus" : "Focus";
    focusBtn.addEventListener("click", () => focusGoal(goal.id));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-small btn-danger";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => deleteGoal(goal.id));

    actions.append(focusBtn, delBtn);
    li.append(main, actions);
    goalList.appendChild(li);
  });
}

// --- History, Streaks & Dashboard ---

function calculateDailyStreak() {
  const uniqueDays = new Set(state.sessions.map((s) => s.dateKey));
  if (uniqueDays.size === 0) return 0;

  let streak = 0;
  const cursor = new Date();

  // Start from today; if no session today, check if yesterday keeps the streak alive
  if (!uniqueDays.has(getLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (uniqueDays.has(getLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

function getLast7DaysData() {
  const days = [];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  for (let i = 6; i >= 0; i -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const key = getLocalDateKey(date);
    const minutes = state.sessions
      .filter((s) => s.dateKey === key)
      .reduce((sum, s) => sum + s.minutes, 0);

    days.push({ label: dayNames[date.getDay()], minutes });
  }

  return days;
}

function renderDashboard() {
  const totalSessions = state.sessions.length;
  const totalMinutes = state.sessions.reduce((sum, s) => sum + s.minutes, 0);
  const dailyStreak = calculateDailyStreak();
  const last7Days = getLast7DaysData();
  const activeDays = last7Days.filter((d) => d.minutes > 0).length;

  statSessions.textContent = totalSessions;
  statMinutes.textContent = totalMinutes;
  statDailyStreak.textContent = dailyStreak;
  statWeeklyStreak.textContent = `${activeDays} / 7`;

  // Render simple bar chart using div heights
  weeklyChart.innerHTML = "";
  const maxMinutes = Math.max(...last7Days.map((d) => d.minutes), 25);

  last7Days.forEach((day) => {
    const col = document.createElement("div");
    col.className = "chart-col";

    const val = document.createElement("span");
    val.className = "chart-value";
    val.textContent = day.minutes > 0 ? `${day.minutes}m` : "";

    const bar = document.createElement("div");
    bar.className = day.minutes > 0 ? "chart-bar" : "chart-bar empty";
    const heightPx = Math.max(Math.round((day.minutes / maxMinutes) * 80), 4);
    bar.style.height = `${heightPx}px`;

    const label = document.createElement("span");
    label.className = "chart-day";
    label.textContent = day.label;

    col.append(val, bar, label);
    weeklyChart.appendChild(col);
  });
}

function renderHistory() {
  historyBody.innerHTML = "";
  const hasHistory = state.sessions.length > 0;
  emptyHistoryMsg.hidden = hasHistory;
  clearHistoryBtn.hidden = !hasHistory;

  state.sessions.forEach((session) => {
    const row = document.createElement("tr");

    const dateCell = document.createElement("td");
    dateCell.textContent = session.displayTime;

    const roomCell = document.createElement("td");
    roomCell.textContent = session.room;

    const goalCell = document.createElement("td");
    goalCell.textContent = session.goal;

    const minCell = document.createElement("td");
    minCell.textContent = `${session.minutes} min`;

    row.append(dateCell, roomCell, goalCell, minCell);
    historyBody.appendChild(row);
  });
}

function renderAll() {
  userNameInput.value = state.userName;
  renderDashboard();
  renderTimer();
  renderGoals();
  renderRooms();
  renderHistory();
}

// --- Event Listeners ---

nameForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = userNameInput.value.trim();
  if (!name) return;
  state.userName = name;
  saveState();
  renderRooms();
  showMessage(`Name updated to "${name}".`);
});

modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => switchMode(btn.dataset.mode));
});

startPauseBtn.addEventListener("click", startOrPauseTimer);

resetBtn.addEventListener("click", () => {
  stopTimer();
  secondsLeft = MODE_MINUTES[currentMode] * 60;
  renderTimer();
});

completeBtn.addEventListener("click", () => {
  stopTimer();
  logSession();
  secondsLeft = MODE_MINUTES.focus * 60;
  renderTimer();
});

goalForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = goalInput.value.trim();
  if (!text) {
    goalError.textContent = "Please enter a study goal.";
    goalError.hidden = false;
    return;
  }
  goalError.hidden = true;

  const newGoal = { id: Date.now(), text, done: false };
  state.goals.push(newGoal);
  if (state.activeGoalId === null) {
    state.activeGoalId = newGoal.id;
  }
  goalInput.value = "";
  saveState();
  renderGoals();
  renderTimer();
});

roomForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = roomNameInput.value.trim();
  const topic = roomTopicInput.value.trim();

  if (!name) {
    roomError.textContent = "Please enter a room name.";
    roomError.hidden = false;
    return;
  }
  roomError.hidden = true;

  const newRoom = { id: Date.now(), name, topic, members: [] };
  state.rooms.push(newRoom);
  state.activeRoomId = newRoom.id;
  roomNameInput.value = "";
  roomTopicInput.value = "";
  saveState();
  renderRooms();
  renderTimer();
  showMessage(`Created and joined "${newRoom.name}".`);
});

clearHistoryBtn.addEventListener("click", () => {
  if (confirm("Clear all completed study sessions?")) {
    state.sessions = [];
    saveState();
    renderAll();
    showMessage("Study history cleared.");
  }
});

// Start app
renderAll();
