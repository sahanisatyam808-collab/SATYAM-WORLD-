
const $ = (id) => document.getElementById(id);

const keys = {
  users: "sw_users_v1",
  current: "sw_current_v1",
  data: "sw_data_v1"
};

let authMode = "login";
let selectedMap = "";
let selectedCategory = "Character";

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getData() {
  return read(keys.data, {
    coins: 0,
    diamonds: 0,
    crystals: 0,
    receivedWelcome: false,
    creations: [],
    character: {}
  });
}

function setMessage(id, text) {
  $(id).textContent = text;
}

// LOGIN AND ACCOUNT

function showApp(name) {
  $("authScreen").classList.add("hidden");
  $("gameApp").classList.remove("hidden");

  $("sideName").textContent = name;
  $("profileName").textContent = name;

  renderWallet();
  renderCreations();
}

function renderWallet() {
  const data = getData();

  $("coinCount").textContent =
    data.coins.toLocaleString();

  $("diamondCount").textContent = data.diamonds;
  $("crystalCount").textContent = data.crystals;
}

function enterAs(name) {
  write(keys.current, name);

  const data = getData();

  if (!data.receivedWelcome) {
    data.coins += 6000;
    data.receivedWelcome = true;

    write(keys.data, data);

    setMessage(
      "authMessage",
      "Welcome! 6,000 Coins added once."
    );
  }

  showApp(name);
}

document.querySelectorAll("[data-auth]").forEach(button => {
  button.addEventListener("click", () => {
    authMode = button.dataset.auth;

    document.querySelectorAll("[data-auth]").forEach(btn => {
      btn.classList.toggle("active", btn === button);
    });

    $("authSubmit").textContent =
      authMode === "login"
        ? "Enter World"
        : "Create account";

    $("authMessage").textContent = "";
  });
});

$("authForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = $("playerName").value.trim();
  const password = $("playerPassword").value;

  if (name.length < 2 || password.length < 4) {
    setMessage(
      "authMessage",
      "Enter a player name and password of at least 4 characters."
    );
    return;
  }

  const users = read(keys.users, {});

  if (authMode === "signup") {
    if (users[name]) {
      setMessage(
        "authMessage",
        "This player name already exists on this device."
      );
      return;
    }

    users[name] = password;
    write(keys.users, users);

    enterAs(name);
  } else {
    if (users[name] !== password) {
      setMessage(
        "authMessage",
        "Account not found or password does not match."
      );
      return;
    }

    enterAs(name);
  }
});

$("guestBtn").addEventListener("click", () => {
  enterAs("Guest Explorer");
});

function logout() {
  localStorage.removeItem(keys.current);

  $("gameApp").classList.add("hidden");
  $("authScreen").classList.remove("hidden");

  $("authForm").reset();

  setMessage("authMessage", "You have logged out.");
}

$("logoutBtn").addEventListener("click", logout);
$("profileLogout").addEventListener("click", logout);

// PAGE NAVIGATION

function openPage(page) {
  document.querySelectorAll(".page").forEach(section => {
    section.classList.remove("active");
  });

  const target = $("page-" + page);

  if (target) {
    target.classList.add("active");
  }

  document.querySelectorAll(".nav-item").forEach(button => {
    button.classList.toggle(
      "selected",
      button.dataset.page === page
    );
  });

  $("sideMenu").classList.add("closed");
}

document.addEventListener("click", event => {
  const button = event.target.closest("[data-page]");

  if (button) {
    openPage(button.dataset.page);
  }
});

$("menuBtn").addEventListener("click", () => {
  $("sideMenu").classList.toggle("closed");
});

$("profileBtn").addEventListener("click", () => {
  openPage("profile");
});

// ZOMBIE MAPS

const maps = {
  "Dead City": "Explore the abandoned city district.",
  "Abandoned School": "Search the quiet school grounds.",
  "Frozen Forest": "Travel through a frozen woodland.",
  "Secret Laboratory": "Investigate a mysterious research facility."
};

document.querySelectorAll("[data-map]").forEach(button => {
  button.addEventListener("click", () => {
    selectedMap = button.dataset.map;

    document.querySelectorAll("[data-map]").forEach(map => {
      map.classList.toggle("chosen", map === button);
    });

    $("selectedMap").textContent = selectedMap;
    $("mapDescription").textContent = maps[selectedMap];

    $("missionBtn").disabled = false;
  });
});

$("missionBtn").addEventListener("click", () => {
  setMessage(
    "missionMessage",
    selectedMap +
    " selected. Playable mission gameplay is not included yet."
  );
});

// CREATOR HUB

const categories = [
  "Character",
  "Outfit",
  "Hair",
  "Face",
  "Weapon",
  "Pet",
  "Zombie",
  "Boss",
  "Map",
  "Item",
  "Quest",
  "Guild"
];

function buildCategories() {
  $("creatorCategories").innerHTML = "";

  categories.forEach(category => {
    const button = document.createElement("button");

    button.className =
      "creator-category" +
      (category === selectedCategory ? " active" : "");

    button.textContent = category;

    button.addEventListener("click", () => {
      selectedCategory = category;
      buildCategories();
    });

    $("creatorCategories").appendChild(button);
  });
}

$("saveCreation").addEventListener("click", () => {
  const name = $("creationName").value.trim();
  const description =
    $("creationDescription").value.trim();

  if (!name) {
    setMessage(
      "creatorMessage",
      "Give your creation a name first."
    );
    return;
  }

  const data = getData();

  data.creations.unshift({
    name: name,
    desc: description,
    category: selectedCategory,
    creator: read(keys.current, "Player")
  });

  write(keys.data, data);

  $("creationName").value = "";
  $("creationDescription").value = "";

  setMessage(
    "creatorMessage",
    "Creation saved on this device."
  );

  renderCreations();
});

function renderCreations() {
  const data = getData();

  $("creationList").innerHTML = "";

  if (!data.creations.length) {
    $("creationList").textContent =
      "No saved creations yet.";
    return;
  }

  data.creations.forEach(item => {
    const element = document.createElement("div");
    element.className = "creation-entry";

    const title = document.createElement("b");
    title.textContent =
      item.name + " · " + item.category;

    const description = document.createElement("p");
    description.textContent =
      item.desc || "No description";

    const creator = document.createElement("small");
    creator.textContent =
      "Created by " + item.creator;

    element.append(title, description, creator);

    $("creationList").appendChild(element);
  });
}

// CHARACTER CREATOR

function updateCharacter() {
  const hair = $("hairSelect").value;
  const accessory = $("accessorySelect").value;

  if (accessory === "Wings") {
    $("characterPreview").textContent = "🧚";
  } else if (accessory === "Crown") {
    $("characterPreview").textContent = "👑";
  } else if (hair === "Spiky") {
    $("characterPreview").textContent = "🦸";
  } else if (hair === "Long") {
    $("characterPreview").textContent = "🧝";
  } else {
    $("characterPreview").textContent = "🧑‍🎤";
  }
}

[
  "hairSelect",
  "outfitSelect",
  "accessorySelect"
].forEach(id => {
  $(id).addEventListener("change", updateCharacter);
});

$("saveCharacter").addEventListener("click", () => {
  const data = getData();

  data.character = {
    hair: $("hairSelect").value,
    outfit: $("outfitSelect").value,
    accessory: $("accessorySelect").value
  };

  write(keys.data, data);

  setMessage(
    "characterMessage",
    "Character choices saved on this device."
  );
});

// INITIALIZE GAME

buildCategories();

const currentPlayer = read(keys.current, null);

if (currentPlayer) {
  showApp(currentPlayer);
} else {
  $("sideMenu").classList.add("closed");
}
