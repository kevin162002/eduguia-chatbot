import { enviarConsulta } from "./chatService.js";

const state = {
  modo: "consulta",
  categoria: "todas",
  historial: []
};

const chatMessages = document.getElementById("chatMessages");
const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const statusDot = document.getElementById("statusDot");
const statusText = document.getElementById("statusText");
const sourceModal = document.getElementById("sourceModal");

function setStatus(loading, text) {
  statusDot.classList.toggle("loading", loading);
  statusText.textContent = text;
  sendBtn.disabled = loading;
}

function appendMessage(role, data) {
  const card = document.createElement("article");
  card.className = `msg ${role}`;

  const roleLabel = document.createElement("div");
  roleLabel.className = "msg-role";
  roleLabel.textContent = role === "user" ? "Tú" : "EduGuía";
  card.appendChild(roleLabel);

  const body = document.createElement("div");
  body.style.whiteSpace = "pre-line";
  body.textContent = typeof data === "string" ? data : data.respuesta;
  card.appendChild(body);

  if (role === "bot" && typeof data === "object") {
    // Citas verificables
    if (data.citas && data.citas.length > 0) {
      const citBox = document.createElement("div");
      citBox.className = "citations-box";
      citBox.innerHTML = `<div class="citations-title">Fuentes documentales citadas:</div>`;
      data.citas.forEach((c) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "citation-link";
        btn.textContent = `📄 ${c.documento} (${c.seccion})`;
        btn.addEventListener("click", () => {
          document.getElementById("modalTitle").textContent = c.documento;
          document.getElementById("modalSection").textContent = c.seccion;
          document.getElementById("modalExcerpt").textContent =
            c.extracto || "Fragmento recuperado del documento oficial.";
          sourceModal.showModal();
        });
        citBox.appendChild(btn);
      });
      card.appendChild(citBox);
    }

    // Acciones: Copiar y Valorar
    const actions = document.createElement("div");
    actions.className = "msg-actions";

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "action-mini";
    copyBtn.textContent = "📋 Copiar";
    copyBtn.onclick = () => {
      navigator.clipboard.writeText(data.respuesta);
      copyBtn.textContent = "✅ Copiado";
      setTimeout(() => (copyBtn.textContent = "📋 Copiar"), 1500);
    };

    const upBtn = document.createElement("button");
    upBtn.type = "button";
    upBtn.className = "action-mini";
    upBtn.textContent = "👍 Útil";
    upBtn.onclick = () => upBtn.classList.toggle("voted");

    const downBtn = document.createElement("button");
    downBtn.type = "button";
    downBtn.className = "action-mini";
    downBtn.textContent = "👎 Mejorar";
    downBtn.onclick = () => downBtn.classList.toggle("voted");

    actions.append(copyBtn, upBtn, downBtn);
    card.appendChild(actions);

    // Sugerencias de seguimiento
    if (data.sugerencias && data.sugerencias.length > 0) {
      const sugRow = document.createElement("div");
      sugRow.className = "chips-row";
      sugRow.style.marginTop = "0.75rem";
      data.sugerencias.forEach((s) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chip-btn";
        chip.textContent = s;
        chip.onclick = () => handleSend(s);
        sugRow.appendChild(chip);
      });
      card.appendChild(sugRow);
    }
  }

  chatMessages.appendChild(card);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function handleSend(text) {
  const clean = text.trim();
  if (!clean) {
    setStatus(false, "⚠️ Escribe una consulta antes de enviar.");
    return;
  }

  appendMessage("user", clean);
  state.historial.push({ role: "user", content: clean });
  userInput.value = "";
  setStatus(true, "Buscando en documentos oficiales...");

  try {
    const res = await enviarConsulta({
      mensaje: clean,
      modo: state.modo,
      categoria: state.categoria,
      historial: state.historial
    });
    appendMessage("bot", res);
    state.historial.push({ role: "assistant", content: res.respuesta });
    setStatus(false, `Listo · Modo: ${state.modo}`);
  } catch (err) {
    appendMessage(
      "bot",
      "Ocurrió un inconveniente temporal al consultar la base documental. Intenta nuevamente en unos segundos."
    );
    setStatus(false, "Error controlado · Puedes continuar");
  }
}

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  handleSend(userInput.value);
});

userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    handleSend(userInput.value);
  }
});

// Cambio de modo
document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.modo = btn.dataset.mode;
    setStatus(false, `Listo · Modo: ${state.modo}`);
  });
});

// Cambio de categoría
document.querySelectorAll(".cat-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".cat-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.categoria = btn.dataset.cat;
  });
});

// Ejemplos iniciales
document.querySelectorAll("#exampleChips .chip-btn").forEach((btn) => {
  btn.addEventListener("click", () => handleSend(btn.textContent));
});

// Reiniciar sesión
document.getElementById("resetBtn").addEventListener("click", () => {
  state.historial = [];
  const welcome = document.getElementById("welcomeCard");
  chatMessages.innerHTML = "";
  chatMessages.appendChild(welcome);
  setStatus(false, `Sesión reiniciada · Modo: ${state.modo}`);
});

// Exportar conversación
document.getElementById("exportBtn").addEventListener("click", () => {
  if (state.historial.length === 0) return;
  const content = state.historial
    .map((m) => `${m.role === "user" ? "ESTUDIANTE" : "EDUGUÍA"}:\n${m.content}\n`)
    .join("\n---\n");
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "consulta-eduguia.txt";
  a.click();
});

document.getElementById("closeModalBtn").addEventListener("click", () => sourceModal.close());