const MODELS = {
  "Текст": ["Auto (Стабильная)", "Model Text A (Быстрая)", "Model Text B (Умная)"],
  "Фото": ["Auto (Свободная)", "Model Image X (HD)", "Model Image Y (Быстрая)"],
  "Видео": ["Auto (Очередь)", "Model Video Z (Короткое)"],
};

let currentMode = "Текст";
const modelSelect = document.getElementById("model-select");
const chatBox = document.getElementById("chat-box");
const form = document.getElementById("prompt-form");
const input = document.getElementById("prompt-input");

function renderModels(mode) {
  modelSelect.innerHTML = "";
  for (const m of MODELS[mode]) {
    const opt = document.createElement("option");
    opt.value = m;
    opt.textContent = m;
    modelSelect.appendChild(opt);
  }
}

function addMsg(cls, text) {
  const div = document.createElement("div");
  div.className = `msg ${cls}`;
  div.textContent = text;
  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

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
  addMsg("sys", "Новый чат создан.");
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  const model = modelSelect.value;
  addMsg("user", `Вы [${currentMode}]: ${text}`);
  addMsg("bot", `[${model}]: Запрос принят в демо-режиме (без API).`);
});

renderModels(currentMode);
