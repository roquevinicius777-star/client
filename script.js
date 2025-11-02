// ===============================
// Ficha_The_Obscurity - script.js
// ===============================

const API_URL = "https://the-obscurity-api.onrender.com";
let token = localStorage.getItem("token");
let username = localStorage.getItem("username");

// Redireciona se não estiver logado
if (!token && window.location.pathname.includes("ficha.html")) {
  alert("Você precisa fazer login primeiro.");
  window.location.href = "index.html";
}

// Logout
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.clear();
    window.location.href = "index.html";
  });
}

// Mostra o nome do jogador logado
const playerName = document.getElementById("playerName");
if (playerName && username) {
  playerName.textContent = `Jogador: ${username}`;
}
// Cálculo dos modificadores
function getMod(valor) {
  if (valor <= 1) return -5;
  if (valor <= 3) return -4;
  if (valor <= 5) return -3;
  if (valor <= 7) return -2;
  if (valor <= 9) return -1;
  if (valor <= 11) return 0;
  if (valor <= 13) return 1;
  if (valor <= 15) return 2;
  if (valor <= 17) return 3;
  if (valor <= 19) return 4;
  if (valor <= 21) return 5;
  if (valor <= 23) return 6;
  return Math.floor((valor - 10) / 2);
}

function atualizarMods() {
  ["for", "des", "con", "int", "sab", "car"].forEach(attr => {
    const val = parseInt(document.getElementById(attr)?.value || 0);
    const mod = getMod(val);
    const modSpan = document.getElementById(attr + "Mod");
    if (modSpan) modSpan.textContent = `(Mod: ${mod >= 0 ? "+" + mod : mod})`;
  });
}

document.querySelectorAll("input[type='number']").forEach(input => {
  input.addEventListener("input", atualizarMods);
});
async function carregarFicha() {
  try {
    const response = await fetch(`${API_URL}/api/sheet/${username}`, {
      headers: { Authorization: "Bearer " + token }
    });
    const ficha = await response.json();

    if (!response.ok) throw new Error(ficha.message);

    for (const [key, value] of Object.entries(ficha.status || {})) {
      const input = document.getElementById(key);
      if (input) input.value = value;
    }

    for (const [key, value] of Object.entries(ficha.atributos || {})) {
      const input = document.getElementById(key);
      if (input) input.value = value;
    }

    ["nome", "idade", "origem", "classe", "academica", "personalidade", "historia", "objetivo",
      "armas", "armadura", "itens", "artefatos", "habilidades"].forEach(id => {
      const el = document.getElementById(id);
      if (el && ficha.identidade) el.value = ficha.identidade[id] || ficha.equipamentos?.[id] || "";
    });

    atualizarMods();
  } catch (err) {
    console.error(err);
  }
}

async function salvarFicha() {
  const ficha = {
    identidade: {
      nome: nome.value,
      idade: idade.value,
      origem: origem.value,
      classe: classe.value,
      academica: academica.value,
      personalidade: personalidade.value,
      historia: historia.value,
      objetivo: objetivo.value
    },
    status: {
      pv_atual: pv_atual.value,
      pv_total: pv_total.value,
      ps_atual: ps_atual.value,
      ps_total: ps_total.value,
      pm_atual: pm_atual.value,
      pm_total: pm_total.value,
      pe_atual: pe_atual.value,
      pe_total: pe_total.value,
      circulo_magico: circulo_magico.value,
      dominio_elemental: dominio_elemental.value,
      aura: aura.value
    },
    atributos: {
      for: for_.value,
      des: des.value,
      con: con.value,
      int: int.value,
      sab: sab.value,
      car: car.value
    },
    equipamentos: {
      armas: armas.value,
      armadura: armadura.value,
      itens: itens.value,
      artefatos: artefatos.value,
      habilidades: habilidades.value
    }
  };

  try {
    const response = await fetch(`${API_URL}/api/sheet/${username}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
      },
      body: JSON.stringify(ficha)
    });
    const data = await response.json();
    alert(data.message || "Ficha salva com sucesso!");
  } catch (err) {
    alert("Erro ao salvar: " + err.message);
  }
}

if (window.location.pathname.includes("ficha.html")) {
  carregarFicha();
}
function logar(texto) {
  const log = document.getElementById("diceLog");
  const entry = document.createElement("div");
  entry.innerHTML = texto;
  log.prepend(entry);
}

function rolarRapido(faces) {
  const valor = Math.floor(Math.random() * faces) + 1;
  rolarDado3D(valor);
  logar(`Rolagem rápida d${faces}: <strong>${valor}</strong>`);
}

function rolarCustom() {
  const expr = document.getElementById("diceInput").value.trim();
  const match = expr.match(/(\d*)d(\d+)([+\-]\d+)?/);
  if (!match) return alert("Formato inválido. Use ex: 1d20+3");

  const qtd = parseInt(match[1]) || 1;
  const faces = parseInt(match[2]);
  const mod = parseInt(match[3]) || 0;
  let total = 0;
  let rolls = [];

  for (let i = 0; i < qtd; i++) {
    const r = Math.floor(Math.random() * faces) + 1;
    rolls.push(r);
    total += r;
  }

  total += mod;
  rolarDado3D(rolls[0]);
  logar(`Rolagem ${expr}: [${rolls.join(", ")}] + ${mod} = <strong>${total}</strong>`);
}

// --- Dado 3D simples com animação e som ---
const dice = document.getElementById("dice");
const diceSound = document.getElementById("diceSound");

function rolarDado3D(resultado) {
  if (!dice) return;
  diceSound.currentTime = 0;
  diceSound.play();

  const randomX = 720 + Math.floor(Math.random() * 720);
  const randomY = 720 + Math.floor(Math.random() * 720);
  dice.style.transform = `rotateX(${randomX}deg) rotateY(${randomY}deg)`;

  setTimeout(() => {
    dice.innerHTML = `<span style="font-size:3em;color:#bca7ff;text-shadow:0 0 15px #8b00ff;">${resultado}</span>`;
  }, 1900);
}
// --- Fundo com névoa viva e partículas ---
const bgCanvas = document.getElementById("bgCanvas");
if (bgCanvas) {
  const ctx = bgCanvas.getContext("2d");

  function resize() {
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resize);
  resize();

  const particles = Array.from({ length: 50 }, () => ({
    x: Math.random() * bgCanvas.width,
    y: Math.random() * bgCanvas.height,
    r: Math.random() * 3 + 1,
    alpha: Math.random() * 0.5 + 0.3,
    dx: (Math.random() - 0.5) * 0.5,
    dy: (Math.random() - 0.5) * 0.5
  }));

  function animate() {
    ctx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    const grad = ctx.createRadialGradient(
      bgCanvas.width / 2, bgCanvas.height / 2, 0,
      bgCanvas.width / 2, bgCanvas.height / 2, bgCanvas.width / 1.5
    );
    grad.addColorStop(0, "#1a0f2e");
    grad.addColorStop(1, "#05030a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);

    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(120, 0, 255, ${p.alpha})`;
      ctx.fill();
      p.x += p.dx;
      p.y += p.dy;
      if (p.x < 0) p.x = bgCanvas.width;
      if (p.x > bgCanvas.width) p.x = 0;
      if (p.y < 0) p.y = bgCanvas.height;
      if (p.y > bgCanvas.height) p.y = 0;
    });

    requestAnimationFrame(animate);
  }

  animate();
}
