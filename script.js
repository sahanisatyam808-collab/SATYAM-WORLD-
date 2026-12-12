
const $ = (id) => document.getElementById(id);

let authMode = "login";
let selectedMap = "Dead City";

function showScreen(id) {
  ["entry-screen", "world-screen", "zombie-screen"].forEach(screen => {
    $(screen).classList.toggle("hidden", screen !== id);
  });
}

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem("sw_demo_users") || "{}");
  } catch {
    return {};
  }
}

function setMessage(message, isError = false) {
  $("auth-message").textContent = message;
  $("auth-message").style.color = isError ? "#ff9da9" : "#a9a1ba";
}

// Login / Create Account tabs
document.querySelectorAll(".tab").forEach(button => {
  button.addEventListener("click", () => {
    authMode = button.dataset.tab;

    document.querySelectorAll(".tab").forEach(tab => {
      tab.classList.toggle("active", tab === button);
    });

    $("auth-submit").innerHTML =
      authMode === "login"
        ? 'ENTER WORLD <span>➜</span>'
        : 'CREATE PLAYER <span>✦</span>';

    $("player-password").autocomplete =
      authMode === "login" ? "current-password" : "new-password";

    setMessage(
      authMode === "login"
        ? "Demo mode: account saved in this browser."
        : "Choose a player name and demo password."
    );
  });
});

// Enter player world
function enterWorld(name) {
  const player = name || "Guest Explorer";

  $("welcome-name").textContent = player;
  $("profile-name").textContent = player;

  showScreen("world-screen");
}

// Login form
$("auth-form").addEventListener("submit", event => {
  event.preventDefault();

  const name = $("player-name").value.trim();
  const password = $("player-password").value;

  if (!name || password.length < 4) {
    return setMessage(
      "Enter a player name and password with at least 4 characters.",
      true
    );
  }

  const users = getUsers();
  const key = name.toLowerCase();

  if (authMode === "signup") {
    if (users[key]) {
      return setMessage("Player name already exists.", true);
    }

    users[key] = { name, password };

    localStorage.setItem("sw_demo_users", JSON.stringify(users));
    localStorage.setItem("sw_demo_current", name);

    enterWorld(name);
  } else {
    const user = users[key];

    if (!user || user.password !== password) {
      return setMessage("Player name or password is incorrect.", true);
    }

    localStorage.setItem("sw_demo_current", user.name);
    enterWorld(user.name);
  }
});

// Guest entry
$("guest-entry").addEventListener("click", () => {
  localStorage.setItem("sw_demo_current", "Guest Explorer");
  enterWorld("Guest Explorer");
});

// Password recovery placeholder
$("forgot-password").addEventListener("click", () => {
  setMessage(
    "Password recovery will be available after backend connection."
  );
});

// Logout
$("logout").addEventListener("click", () => {
  localStorage.removeItem("sw_demo_current");
  $("player-password").value = "";
  showScreen("entry-screen");
});

// Open Zombie Apocalypse
$("zombie-gate").addEventListener("click", () => {
  showScreen("zombie-screen");
});

// Back to world
$("back-world").addEventListener("click", () => {
  showScreen("world-screen");
});

// Zombie maps
const mapBriefs = {
  "Dead City":
    "Search the district, collect supplies and reach the safe zone.",

  "Abandoned School":
    "Explore the campus and complete a rescue search.",

  "Frozen Forest":
    "Cross the frozen forest and locate emergency supplies.",

  "Secret Laboratory":
    "Investigate the research facility and secure its data."
};

document.querySelectorAll(".map-card").forEach(button => {
  button.addEventListener("click", () => {
    selectedMap = button.dataset.map;

    document.querySelectorAll(".map-card").forEach(card => {
      card.classList.toggle("selected", card === button);
    });

    $("selected-map-title").textContent = selectedMap;
    $("mission-description").textContent = mapBriefs[selectedMap];

    $("mission-message").textContent =
      "Map selected successfully.";
  });
});

// Start mission placeholder
$("start-mission").addEventListener("click", () => {
  $("mission-message").textContent =
    `${selectedMap} selected. Playable survival gameplay is the next development step.`;
});

// Restore previous local session
const current = localStorage.getItem("sw_demo_current");

if (current) {
  enterWorld(current);
}
