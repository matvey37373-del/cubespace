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

let currentMode = "Текст";
const modelSelect = document.getElementById("model-select");
const sidebarModels = document.getElementById("sidebar-models");
const activeBadge = document.getElementById("active-model-badge");
const chatBox = document.getElementById("chat-box");
const form = document.getElementById("prompt-form");
const input = document.getElementById("prompt-input");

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
    left.textContent = `${m.name} (${m.role})`;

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
    opt.textContent = `${m.name} — ${m.role} [${m.status}]`;
    modelSelect.appendChild(opt);
  }
  renderSidebarModels(mode);
  updateBadge();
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
      `Модель: ${modelObj.name} (${modelObj.role}, статус: ${modelObj.status})\n` +
      `Ответ на запрос «${promptText}»: задача принята. В рабочем режиме сюда подключится бесплатный текстовый провайдер с автоматическим переключением при лимите 429.`
    );
  }
  if (mode === "Фото") {
    return (
      `Модель: ${modelObj.name} (${modelObj.role}, статус: ${modelObj.status})\n` +
      `Промпт изображения: «${promptText}».\n` +
      `Параметры: 1024x1024, без лимита ожидания. После подключения API здесь появится готовое изображение.`
    );
  }
  return (
    `Модель: ${modelObj.name} (${modelObj.role}, статус: ${modelObj.status})\n` +
    `Сценарий видео: «${promptText}».\n` +
    `Текущее состояние: ${modelObj.status}. Задача поставлена в маршрут генерации.`
  );
}

modelSelect.addEventListener("change", updateBadge);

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
