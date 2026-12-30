const DEFAULT_ENDPOINT = "/.netlify/functions/chat";
const STORAGE_KEY = "mariana_api_endpoint";

const chatArea = document.getElementById("chatArea");
const msgInput = document.getElementById("msgInput");
const sendBtn = document.getElementById("sendBtn");
const statusText = document.getElementById("statusText");
const micIcon = document.getElementById("micIcon");
const sendIcon = document.getElementById("sendIcon");
const datePill = document.getElementById("datePill");
const settingsBtn = document.getElementById("settingsBtn");
const configDialog = document.getElementById("configDialog");
const endpointInput = document.getElementById("endpointInput");
const resetEndpointBtn = document.getElementById("resetEndpointBtn");
const saveEndpointBtn = document.getElementById("saveEndpointBtn");

const historico = [];
const fallbackRespostas = [
  "vai tomar no cu porra",
  "se fode caralho, cala a boca",
  "mano, vai se foder, ninguém te perguntou nada",
  "puta que pariu, que merda é essa que tu falou?",
  "toma no meio do teu cu, para de encher o saco",
  "vai pro inferno porra, que saco",
  "foda-se caralho, tu é chato pra caralho hein",
  "cala a porra da boca e vai se foder"
];

datePill.textContent = new Date().toLocaleDateString("pt-BR", {
  day: "numeric",
  month: "long",
  year: "numeric"
});

function getEndpoint() {
  return localStorage.getItem(STORAGE_KEY) || DEFAULT_ENDPOINT;
}

function getHoraAtual() {
  return new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function setTyping(isTyping) {
  statusText.textContent = isTyping ? "Digitando..." : "Online";
  statusText.classList.toggle("typing", isTyping);
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function addMessage(texto, tipo) {
  const row = document.createElement("div");
  row.className = `msg-row ${tipo}`;

  const bubble = document.createElement("div");
  bubble.className = "bubble";

  const checkHtml = tipo === "outgoing"
    ? `<span class="check-icon"><svg viewBox="0 0 16 15" width="15" height="14" fill="currentColor"><path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.064-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.51z"/></svg></span>`
    : "";

  bubble.innerHTML = `${escapeHtml(texto)}<span class="msg-meta">${getHoraAtual()}${checkHtml}</span>`;
  row.appendChild(bubble);
  chatArea.appendChild(row);
  chatArea.scrollTop = chatArea.scrollHeight;
}

function getFallback() {
  return fallbackRespostas[Math.floor(Math.random() * fallbackRespostas.length)];
}

async function gerarRespostaMariana(mensagemUsuario) {
  historico.push({ role: "user", parts: [{ text: mensagemUsuario }] });

  try {
    const res = await fetch(getEndpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ historico })
    });

    if (!res.ok) throw new Error("Erro no proxy da API");

    const data = await res.json();
    const texto = data?.resposta?.trim();
    if (!texto) return getFallback();

    historico.push({ role: "model", parts: [{ text: texto }] });
    return texto;
  } catch {
    return getFallback();
  }
}

async function enviarMensagem() {
  const texto = msgInput.value.trim();
  if (!texto) return;

  msgInput.value = "";
  atualizarBotao();
  addMessage(texto, "outgoing");

  setTimeout(async () => {
    setTyping(true);
    const resposta = await gerarRespostaMariana(texto);
    setTimeout(() => {
      setTyping(false);
      addMessage(resposta, "incoming");
    }, 700 + Math.random() * 800);
  }, 400);
}

function atualizarBotao() {
  const temTexto = msgInput.value.trim().length > 0;
  micIcon.style.display = temTexto ? "none" : "block";
  sendIcon.style.display = temTexto ? "block" : "none";
}

settingsBtn.addEventListener("click", () => {
  endpointInput.value = getEndpoint();
  configDialog.showModal();
});

resetEndpointBtn.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  endpointInput.value = DEFAULT_ENDPOINT;
});

saveEndpointBtn.addEventListener("click", () => {
  const val = endpointInput.value.trim();
  if (val) {
    localStorage.setItem(STORAGE_KEY, val);
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
});

msgInput.addEventListener("input", atualizarBotao);
msgInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    enviarMensagem();
  }
});
sendBtn.addEventListener("click", enviarMensagem);

window.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      addMessage("Oiiiii, tudo bem?", "incoming");
      historico.push({ role: "model", parts: [{ text: "Oiiiii, tudo bem?" }] });

      setTimeout(() => {
        setTyping(true);
        setTimeout(() => {
          setTyping(false);
          addMessage("Como vai?", "incoming");
          historico.push({ role: "model", parts: [{ text: "Como vai?" }] });
        }, 1100);
      }, 500);
    }, 1200);
  }, 600);
});
