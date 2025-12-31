/*************************
 * CONFIGURATION
 *************************/
const DAYS = 30;

// 🔒 Permanent Daily Tasks
const tasks = [
  "Wake up at 6 AM",
  "Drink 3L Water",
  "Gym Workout",
  "Calisthenics",
  "Read 10 Pages",
  "Meditation",
  "Preparation",
  "Placement",
  "Skincare",
  "Limit Social Media"
];

/*************************
 * GLOBAL STATE
 *************************/
let currentUser = localStorage.getItem("currentUser");
let data = []; // [task][day]

/*************************
 * DOM ELEMENTS
 *************************/
const loginScreen = document.getElementById("loginScreen");
const signupScreen = document.getElementById("signupScreen");
const resetScreen = document.getElementById("resetScreen");
const app = document.getElementById("app");

const calendar = document.getElementById("calendar");
const modal = document.getElementById("modal");
const checklist = document.getElementById("taskChecklist");
const modalTitle = document.getElementById("modalTitle");

const streakEl = document.getElementById("streak");
const todayProgressEl = document.getElementById("todayProgress");
const userLabel = document.getElementById("userLabel");

const darkToggle = document.getElementById("darkToggle");

/*************************
 * DARK MODE
 *************************/
if (localStorage.getItem("dark") === "true") {
  document.body.classList.add("dark");
}

darkToggle.onclick = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem(
    "dark",
    document.body.classList.contains("dark")
  );
};

/*************************
 * SCREEN MANAGEMENT
 *************************/
if (currentUser) {
  showApp();
} else {
  showLogin();
}

function showLogin() {
  loginScreen.style.display = "block";
  signupScreen.style.display = "none";
  resetScreen.style.display = "none";
  app.style.display = "none";
}

function showSignup() {
  loginScreen.style.display = "none";
  signupScreen.style.display = "block";
  resetScreen.style.display = "none";
}

function showReset() {
  loginScreen.style.display = "none";
  signupScreen.style.display = "none";
  resetScreen.style.display = "block";
}

function backToLogin() {
  signupScreen.style.display = "none";
  resetScreen.style.display = "none";
  loginScreen.style.display = "block";
}

function showApp() {
  loginScreen.style.display = "none";
  signupScreen.style.display = "none";
  resetScreen.style.display = "none";
  app.style.display = "block";

  userLabel.textContent = "👤 " + currentUser;

  initUserData();
  renderCalendar();
  updateStats();
  renderCharts();
}

/*************************
 * AUTHENTICATION
 *************************/

// SIGN UP
function signup() {
  const u = signupUsername.value.trim();
  const p = signupPassword.value.trim();
  const msg = document.getElementById("signupMsg");

  if (!u || !p) {
    msg.textContent = "All fields required";
    msg.style.color = "red";
    return;
  }

  if (localStorage.getItem("user_" + u)) {
    msg.textContent = "Username already exists";
    msg.style.color = "red";
    return;
  }

  localStorage.setItem("user_" + u, p);
  msg.textContent = "Account created ✔";
  msg.style.color = "green";
}

// LOGIN (STRICT)
function login() {
  const u = username.value.trim();
  const p = password.value.trim();
  const err = document.getElementById("loginError");

  if (!u || !p) {
    err.textContent = "Enter username and password";
    return;
  }

  const storedPass = localStorage.getItem("user_" + u);

  if (!storedPass) {
    err.textContent = "User does not exist";
    return;
  }

  if (storedPass !== p) {
    err.textContent = "Incorrect password";
    return;
  }

  localStorage.setItem("currentUser", u);
  currentUser = u;
  showApp();
}

// LOGOUT
function logout() {
  localStorage.removeItem("currentUser");
  location.reload();
}

// FORGOT PASSWORD
function resetPassword() {
  const u = resetUsername.value.trim();
  const p = newPassword.value.trim();
  const msg = document.getElementById("resetMsg");

  if (!u || !p) {
    msg.textContent = "All fields required";
    msg.style.color = "red";
    return;
  }

  if (!localStorage.getItem("user_" + u)) {
    msg.textContent = "User not found";
    msg.style.color = "red";
    return;
  }

  localStorage.setItem("user_" + u, p);
  msg.textContent = "Password reset successfully ✔";
  msg.style.color = "green";
}

/*************************
 * USER DATA
 *************************/
function initUserData() {
  const key = "habitData_" + currentUser;
  data = JSON.parse(localStorage.getItem(key)) ||
    Array(tasks.length).fill(0).map(() =>
      Array(DAYS).fill(false)
    );
}

function save() {
  localStorage.setItem(
    "habitData_" + currentUser,
    JSON.stringify(data)
  );
}

/*************************
 * CALENDAR & TASK CHECKLIST
 *************************/
function renderCalendar() {
  calendar.innerHTML = "";

  for (let d = 0; d < DAYS; d++) {
    const completed = data.every(task => task[d]);

    const div = document.createElement("div");
    div.className = "day" + (completed ? " complete" : "");
    div.textContent = `Day ${d + 1}`;
    div.onclick = () => openDay(d);

    calendar.appendChild(div);
  }
}

function openDay(day) {
  modal.style.display = "block";
  modalTitle.textContent = `Day ${day + 1}`;
  checklist.innerHTML = "";

  tasks.forEach((task, i) => {
    const row = document.createElement("div");
    row.className = "task";

    row.innerHTML = `
      <input type="checkbox"
        ${data[i][day] ? "checked" : ""}
        onchange="toggleTask(${i}, ${day})">
      <span>${task}</span>
    `;

    checklist.appendChild(row);
  });
}

function closeModal() {
  modal.style.display = "none";
}

window.toggleTask = function (taskIndex, dayIndex) {
  data[taskIndex][dayIndex] = !data[taskIndex][dayIndex];
  save();
  updateStats();
  renderCalendar();
  renderCharts();
};

/*************************
 * STATS & STREAK
 *************************/
function updateStats() {
  const today = new Date().getDate() - 1;

  if (today < 0 || today >= DAYS) return;

  const completedToday = data.filter(t => t[today]).length;
  const percent = Math.round(
    (completedToday / tasks.length) * 100
  );

  todayProgressEl.textContent = percent + "%";

  let streak = 0;
  for (let d = today; d >= 0; d--) {
    if (data.every(t => t[d])) streak++;
    else break;
  }

  streakEl.textContent = streak;
}

/*************************
 * CHARTS
 *************************/
let weeklyChart, monthlyChart;

function renderCharts() {
  const weeklyData = [];

  for (let i = 0; i < DAYS; i += 7) {
    let count = 0;
    data.forEach(task => {
      count += task.slice(i, i + 7).filter(Boolean).length;
    });
    weeklyData.push(count);
  }

  const totalCompleted = data.flat().filter(Boolean).length;
  const totalPossible = tasks.length * DAYS;

  if (weeklyChart) weeklyChart.destroy();
  if (monthlyChart) monthlyChart.destroy();

  weeklyChart = new Chart(
    document.getElementById("weeklyChart"),
    {
      type: "bar",
      data: {
        labels: ["W1", "W2", "W3", "W4", "W5"],
        datasets: [{
          label: "Tasks Completed",
          data: weeklyData
        }]
      }
    }
  );

  monthlyChart = new Chart(
    document.getElementById("monthlyChart"),
    {
      type: "doughnut",
      data: {
        labels: ["Completed", "Remaining"],
        datasets: [{
          data: [
            totalCompleted,
            totalPossible - totalCompleted
          ]
        }]
      }
    }
  );
}
