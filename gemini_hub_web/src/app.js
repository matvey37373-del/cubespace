const MODELS = {
  "Текст": [
    { name: "Auto Router Text", role: "Авто-выбор без лимитов", status: "Стабильно", warn: false },
    { name: "Llama-3.3-70B Free", role: "Глубокий анализ и код", status: "Стабильно", warn: false },
    { name: "Mistral-Small Free", role: "Быстрые ответы", status: "Стабильно", warn: false },
  ],
  "Фото": [
    { name: "Auto Router Image", role: "Авто-подбор генератора", status: "Стабильно", warn: false },
    { name: "FLUX.1-Schnell Free", role: "Быстрая генерация", status: "Стабильно", warn: false },
    { name: "SDXL-Turbo Free", role: "Черновики и стили", status: "Стабильно", warn: false },
  ],
  "Видео": [
    { name: "Auto Router Video", role: "Резервный маршрут", status: "Очередь", warn: true },
    { name: "Wan-2.1-1.3B Free", role: "Короткие клипы (до 5 сек)", status: "Очередь", warn: true },
  ],
};

const BASE_ICONS = [
  "activity", "airplay", "alarm-clock", "alert-circle", "alert-triangle", "align-center", "align-justify", "align-left",
  "align-right", "anchor", "aperture", "archive", "arrow-down", "arrow-left", "arrow-right", "arrow-up",
  "at-sign", "award", "axe", "backpack", "baggage-claim", "ban", "banknote", "bar-chart-2",
  "battery", "battery-charging", "beaker", "bell", "bell-ring", "bike", "binary", "bluetooth",
  "bold", "book", "book-open", "bookmark", "box", "boxes", "briefcase", "broadcast",
  "brush", "bug", "building", "bus", "calculator", "calendar", "camera", "cast",
  "check", "check-circle", "chevron-down", "chevron-left", "chevron-right", "chevron-up", "chrome", "circle",
  "clipboard", "clock", "cloud", "cloud-download", "cloud-rain", "cloud-upload", "code", "code-2",
  "coffee", "cog", "coins", "columns", "command", "compass", "contact", "contrast",
  "copy", "corner-down-left", "corner-down-right", "cpu", "credit-card", "crop", "crosshair", "crown",
  "cube", "database", "delete", "disc", "divide", "dollar-sign", "download", "droplet",
  "edit", "edit-3", "external-link", "eye", "eye-off", "feather", "file", "file-code",
  "file-json", "file-plus", "file-text", "film", "filter", "fingerprint", "flame", "flash-light",
  "flask-conical", "folder", "folder-open", "folder-plus", "footprints", "forward", "frame", "frown",
  "fuel", "gamepad-2", "gauge", "gem", "gift", "git-branch", "git-commit", "git-merge",
  "git-pull-request", "github", "globe", "grid", "hammer", "hard-drive", "hash", "headphones",
  "heart", "help-circle", "hexagon", "history", "home", "hourglass", "image", "images",
  "inbox", "info", "italic", "key", "keyboard", "lamp", "landmark", "languages",
  "laptop", "layers", "layout", "layout-grid", "life-buoy", "lightbulb", "link", "link-2",
  "list", "list-checks", "loader", "lock", "log-in", "log-out", "mail", "map",
  "map-pin", "maximize", "maximize-2", "medal", "megaphone", "menu", "message-circle", "message-square",
  "mic", "mic-off", "microscope", "minimize", "minimize-2", "minus", "minus-circle", "monitor",
  "moon", "more-horizontal", "more-vertical", "mountain", "mouse", "move", "music", "navigation",
  "network", "newspaper", "package", "paintbrush", "palette", "paperclip", "pause", "pause-circle",
  "pen-tool", "percent", "phone", "pie-chart", "pin", "play", "play-circle", "plug",
  "plus", "plus-circle", "pocket", "power", "printer", "puzzle", "qr-code", "quote",
  "radio", "rainbow", "refresh-ccw", "refresh-cw", "repeat", "reply", "rewind", "rocket",
  "rotate-ccw", "rotate-cw", "rss", "ruler", "save", "scale", "scan", "scissors",
  "screen-share", "search", "send", "server", "settings", "share", "share-2", "shield",
  "shield-alert", "shield-check", "ship", "shopping-bag", "shopping-cart", "shuffle", "sigma", "signal",
  "skip-back", "skip-forward", "skull", "slash", "sliders", "smartphone", "smile", "snowflake",
  "sparkles", "speaker", "square", "star", "stop-circle", "sun", "sunrise", "sunset",
  "table", "tablet", "tag", "tags", "target", "terminal", "thermometer", "thumbs-down",
  "thumbs-up", "ticket", "timer", "toggle-left", "toggle-right", "tool", "tornado", "train",
  "trash", "trash-2", "trending-down", "trending-up", "triangle", "trophy", "truck", "tv",
  "type", "umbrella", "underline", "undo", "unfold-horizontal", "unfold-vertical", "unlock", "upload",
  "user", "user-check", "user-minus", "user-plus", "users", "video", "voicemail", "volume",
  "volume-2", "volume-x", "wallet", "wand-2", "watch", "waves", "webcam", "wifi",
  "wifi-off", "wind", "wine", "wrench", "x", "x-circle", "zap", "zoom-in"
];

// Формируем коллекцию из ровно 360 записей для каталога
const ICON_CATALOG = Array.from({ length: 360 }, (_, idx) => {
  const baseName = BASE_ICONS[idx % BASE_ICONS.length];
  return {
    id: idx + 1,
    name: baseName,
    label: `${baseName} #${idx + 1}`,
  };
});

let currentMode = "Текст";
let selectedIcon = "cpu";

const modelSelect = document.getElementById("model-select");
const sidebarModels = document.getElementById("sidebar-models");
const activeBadge = document.getElementById("active-model-badge");
const chatBox = document.getElementById("chat-box");
const form = document.getElementById("prompt-form");
const input = document.getElementById("prompt-input");
const iconPicker = document.getElementById("icon-picker");
const iconGrid = document.getElementById("icon-grid");
const iconSearch = document.getElementById("icon-search");
const selectedIconInfo = document.getElementById("selected-icon-info");
const iconCountLabel = document.getElementById("icon-count-label");

function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

function getSelectedModelObj() {
  const list = MODELS[currentMode];
  return list.find((m) => m.name === modelSelect.value) || list[0];
}

function updateBadge() {
  const m = getSelectedModelObj();
  activeBadge.textContent = `${currentMode} | ${m.role} | ${m.status}`;
}

function renderSidebarModels(mode) {
  sidebarModels.innerHTML = "";
  for (const m of MODELS[mode]) {
    const row = document.createElement("div");
    row.className = "model-row";

    const left = document.createElement("span");
    left.className = "model-row-name";
    left.textContent = `${m.name} — ${m.role}`;

    const tag = document.createElement("span");
    tag.className = m.warn ? "model-row-tag warn" : "model-row-tag";
    tag.textContent = m.status;

    row.appendChild(left);
    row.appendChild(tag);
    sidebarModels.appendChild(row);
  }
}

function renderModels(mode) {
  modelSelect.innerHTML = "";
  for (const m of MODELS[mode]) {
    const opt = document.createElement("option");
    opt.value = m.name;
    opt.textContent = `${m.name} (${m.role}) [${m.status}]`;
    modelSelect.appendChild(opt);
  }
  renderSidebarModels(mode);
  updateBadge();
  refreshIcons();
}

function setSelectedIcon(iconName) {
  selectedIcon = iconName;
  selectedIconInfo.textContent = `Выбрано: ${iconName}`;
  const attachBtn = document.getElementById("attach-icon-btn");
  attachBtn.innerHTML = `<i data-lucide="${iconName}" class="icon"></i>`;
  refreshIcons();
}

function renderIconGrid(filterText = "") {
  const q = filterText.trim().toLowerCase();
  const filtered = q
    ? ICON_CATALOG.filter((item) => item.name.includes(q) || item.label.toLowerCase().includes(q))
    : ICON_CATALOG;

  iconCountLabel.textContent = `SVG-каталог (${ICON_CATALOG.length})`;
  iconGrid.innerHTML = "";

  for (const item of filtered) {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = item.name === selectedIcon ? "icon-tile selected" : "icon-tile";
    tile.title = item.label;
    tile.innerHTML = `<i data-lucide="${item.name}" class="icon"></i>`;
    tile.addEventListener("click", () => {
      setSelectedIcon(item.name);
      renderIconGrid(iconSearch.value);
    });
    iconGrid.appendChild(tile);
  }
  refreshIcons();
}

function addMsg(cls, text) {
  const div = document.createElement("div");
  div.className = `msg ${cls}`;
  div.textContent = text;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function generateReply(mode, modelObj, promptText) {
  if (mode === "Текст") {
    return (
      `Модель: ${modelObj.name} (${modelObj.role}) — статус: ${modelObj.status}\n` +
      `Иконка контекста: ${selectedIcon}\n` +
      `Ответ на запрос «${promptText}»: задача принята. В рабочем режиме сюда подключится бесплатный текстовый провайдер с автопереключением при лимите.`
    );
  }
  if (mode === "Фото") {
    return (
      `Модель: ${modelObj.name} (${modelObj.role}) — статус: ${modelObj.status}\n` +
      `Промпт изображения: «${promptText}» (иконка: ${selectedIcon}).\n` +
      `Параметры: 1024x1024, без ожидания лимитов.`
    );
  }
  return (
    `Модель: ${modelObj.name} (${modelObj.role}) — статус: ${modelObj.status}\n` +
    `Сценарий видео: «${promptText}» (иконка: ${selectedIcon}).\n` +
    `Текущее состояние: ${modelObj.status}. Задача поставлена в маршрут генерации.`
  );
}

modelSelect.addEventListener("change", updateBadge);

document.getElementById("toggle-icons-btn").addEventListener("click", () => {
  iconPicker.classList.toggle("hidden");
  if (!iconPicker.classList.contains("hidden")) {
    renderIconGrid(iconSearch.value);
    iconSearch.focus();
  }
});

iconSearch.addEventListener("input", () => {
  renderIconGrid(iconSearch.value);
});

document.getElementById("attach-icon-btn").addEventListener("click", () => {
  const token = `[svg:${selectedIcon}] `;
  input.value = `${token}${input.value}`;
  input.focus();
});

document.querySelectorAll(".seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentMode = btn.dataset.mode;
    renderModels(currentMode);
  });
});

document.getElementById("new-chat-btn").addEventListener("click", () => {
  chatBox.innerHTML = "";
  addMsg("sys", `Новый чат создан. Текущий режим: ${currentMode}.`);
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  const m = getSelectedModelObj();
  addMsg("user", `[${currentMode} / ${m.name}]: ${text}`);
  setTimeout(() => {
    addMsg("bot", generateReply(currentMode, m, text));
  }, 150);
});

renderModels(currentMode);
renderIconGrid("");
refreshIcons();
