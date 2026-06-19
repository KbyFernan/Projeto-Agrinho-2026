let state = { 
  year: 1,
  production: 50,
  environment: 70,
  water: 70,
  profit: 50,
  lowProfitTurns: 0,
  gameOver: false,
  started: false,
  log: [],
  currentScene: "year",
  productionHistory: [50],
  environmentHistory: [70],
  waterHistory: [70],
  profitHistory: [50],
  eventCount: 0,
  actionCount: 0,
  techCount: 0,
  achievements: new Set(),
  waterStreak: 0,
  envStreak: 0,
  balancedStreak: 0,
  techStreak: 0
};

const maxValue = 100;
const totalYears = 100;

let audioCtx = null;
let musicTimer = null;
let musicEnabled = true;
let musicStep = 0;
let presentationMode = false;
let confettiTimer = null;
let confettiContainer = null;

const farmImage = document.getElementById("farmImage");
const farmCaption = document.getElementById("farmCaption");
const statsList = document.getElementById("statsList");
const presentationText = document.getElementById("presentationText");

const yearScenes = [
  { min: 1, max: 20, src: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=80", caption: "Ano inicial: plantação verde e clima equilibrado" },
  { min: 21, max: 40, src: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1400&q=80", caption: "Ano de crescimento: safra em expansão" },
  { min: 41, max: 60, src: "https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=1400&q=80", caption: "Ano de biodiversidade: natureza mais presente" },
  { min: 61, max: 80, src: "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1400&q=80", caption: "Ano maduro: fazenda produtiva e sustentável" },
  { min: 81, max: 100, src: "https://images.unsplash.com/photo-1495107334309-fcf20504a5ab?auto=format&fit=crop&w=1400&q=80", caption: "Ano final: colheita responsável e equilíbrio" }
];

function getAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playTone(frequency, duration = 0.12, type = "sine", gainValue = 0.04) {
  const ctx = getAudio();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.value = gainValue;
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

function playActionSound(type) {
  const sounds = {
    plantar: () => { playTone(440, 0.08, "triangle", 0.03); playTone(660, 0.1, "triangle", 0.03); },
    irrigar: () => { playTone(520, 0.08, "sine", 0.03); playTone(740, 0.12, "sine", 0.03); },
    fertilizante: () => { playTone(300, 0.08, "square", 0.02); playTone(480, 0.1, "square", 0.02); },
    preservar: () => { playTone(392, 0.08, "sine", 0.03); playTone(523, 0.12, "sine", 0.03); },
    tecnologia: () => { playTone(600, 0.08, "triangle", 0.03); playTone(900, 0.12, "triangle", 0.03); }
  };
  if (sounds[type]) sounds[type]();
}

function playEventSound(kind) {
  if (kind === "bad") {
    playTone(180, 0.14, "sawtooth", 0.03);
    setTimeout(() => playTone(140, 0.18, "sawtooth", 0.03), 90);
  } else if (kind === "good") {
    playTone(784, 0.12, "triangle", 0.03);
    setTimeout(() => playTone(988, 0.14, "triangle", 0.03), 80);
  } else {
    playTone(440, 0.1, "sine", 0.02);
  }
}

function playVictoryFanfare() {
  const melody = [
    [523, 140], [659, 140], [784, 180], [1046, 220],
    [784, 160], [1046, 260], [1318, 320]
  ];
  let delay = 0;
  melody.forEach(([freq, dur], i) => {
    setTimeout(() => playTone(freq, dur / 1000, i % 2 ? "triangle" : "sine", 0.05), delay);
    delay += dur;
  });
  setTimeout(() => playTone(1568, 0.5, "triangle", 0.04), 1200);
}

function createConfettiContainer() {
  if (confettiContainer) return confettiContainer;
  confettiContainer = document.createElement("div");
  confettiContainer.id = "confettiContainer";
  confettiContainer.style.position = "fixed";
  confettiContainer.style.inset = "0";
  confettiContainer.style.overflow = "hidden";
  confettiContainer.style.pointerEvents = "none";
  confettiContainer.style.zIndex = "11";
  document.body.appendChild(confettiContainer);
  return confettiContainer;
}

function stopConfetti() {
  if (confettiTimer) {
    clearInterval(confettiTimer);
    confettiTimer = null;
  }
  if (confettiContainer) confettiContainer.innerHTML = "";
}

function launchConfetti() {
  const container = createConfettiContainer();
  container.innerHTML = "";
  const colors = ["#22c55e", "#38bdf8", "#fbbf24", "#a78bfa", "#fb7185", "#f97316", "#ffffff"];
  for (let i = 0; i < 90; i++) {
    const piece = document.createElement("div");
    const size = 8 + Math.random() * 8;
    piece.style.position = "absolute";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.top = "-20px";
    piece.style.width = size + "px";
    piece.style.height = size * 1.4 + "px";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.opacity = "0.95";
    piece.style.borderRadius = "2px";
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    piece.style.boxShadow = "0 0 10px rgba(255,255,255,.15)";
    piece.style.animation = `confettiFall ${2.8 + Math.random() * 2.8}s linear forwards`;
    piece.style.animationDelay = Math.random() * 0.8 + "s";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.setProperty("--drift", `${-120 + Math.random() * 240}px`);
    container.appendChild(piece);
  }

  if (!document.getElementById("confettiStyle")) {
    const style = document.createElement("style");
    style.id = "confettiStyle";
    style.textContent = `
      @keyframes confettiFall {
        0% { transform: translate3d(0, -20px, 0) rotate(0deg); opacity: 1; }
        100% { transform: translate3d(var(--drift), 110vh, 0) rotate(720deg); opacity: 0.95; }
      }
    `;
    document.head.appendChild(style);
  }

  confettiTimer = setInterval(() => {
    const piece = document.createElement("div");
    const size = 8 + Math.random() * 8;
    piece.style.position = "absolute";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.top = "-20px";
    piece.style.width = size + "px";
    piece.style.height = size * 1.4 + "px";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.opacity = "0.95";
    piece.style.borderRadius = "2px";
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    piece.style.animation = `confettiFall ${2.8 + Math.random() * 2.8}s linear forwards`;
    piece.style.setProperty("--drift", `${-120 + Math.random() * 240}px`);
    container.appendChild(piece);
    setTimeout(() => piece.remove(), 6000);
  }, 120);
}

function startBackgroundMusic() {
  if (!musicEnabled || musicTimer) return;
  const melody = [523, 587, 659, 698, 659, 587, 523, 494];
  musicTimer = setInterval(() => {
    if (!state.started || state.gameOver || !musicEnabled) return;
    const freq = melody[musicStep % melody.length];
    playTone(freq, 0.18, "sine", 0.015);
    if (musicStep % 4 === 0) setTimeout(() => playTone(freq / 2, 0.22, "triangle", 0.01), 20);
    musicStep++;
  }, 380);
}

function stopBackgroundMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

function toggleMusic() {
  musicEnabled = !musicEnabled;
  if (musicEnabled) {
    startBackgroundMusic();
    addLog("Música de fundo ativada.");
  } else {
    stopBackgroundMusic();
    addLog("Música de fundo desativada.");
  }
  const btn = document.getElementById("musicBtn");
  if (btn) btn.textContent = musicEnabled ? "🎵" : "🔇";
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function addLog(message) {
  state.log.unshift(`<p>• ${message}</p>`);
  state.log = state.log.slice(0, 8);
  document.getElementById("log").innerHTML = state.log.join("");
}

function setFarmImage(src, caption, fade = true) {
  if (!farmImage) return;
  if (fade) farmImage.classList.add("swap");
  setTimeout(() => {
    farmImage.src = src;
    farmCaption.textContent = caption;
    if (fade) farmImage.classList.remove("swap");
  }, fade ? 250 : 0);
}

function sceneForYear(year) {
  return yearScenes.find(s => year >= s.min && year <= s.max) || yearScenes[yearScenes.length - 1];
}

function updateSceneByYear() {
  const scene = sceneForYear(state.year);
  setFarmImage(scene.src, scene.caption, false);
}

function updateChart(ctx, history, color) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const pad = 34;
  const stepX = (w - pad * 2) / (history.length - 1 || 1);
  ctx.beginPath();
  history.forEach((v, i) => {
    const x = pad + i * stepX;
    const y = h - pad - (v / 100) * (h - pad * 2);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawChart(canvasId, historyPack) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "rgba(255,255,255,0.03)";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(255,255,255,0.09)";
  ctx.lineWidth = 1;

  for (let i = 0; i <= 5; i++) {
    const y = 34 + i * ((h - 68) / 5);
    ctx.beginPath();
    ctx.moveTo(34, y);
    ctx.lineTo(w - 34, y);
    ctx.stroke();
  }

  ctx.fillStyle = "#dbe7de";
  ctx.font = "12px system-ui";
  ctx.fillText("100%", 6, 40);
  ctx.fillText("0%", 12, h - 22);

  updateChart(ctx, historyPack.production, "#22c55e");
  updateChart(ctx, historyPack.environment, "#38bdf8");
  updateChart(ctx, historyPack.water, "#60a5fa");
  updateChart(ctx, historyPack.profit, "#fbbf24");
}

function updateCharts() {
  drawChart("chartCanvas", {
    production: state.productionHistory,
    environment: state.environmentHistory,
    water: state.waterHistory,
    profit: state.profitHistory
  });
}

function updateStatsList() {
  statsList.innerHTML = `
    <div class="stat-item">Melhor produção atingida: <strong>${Math.max(...state.productionHistory)}%</strong></div>
    <div class="stat-item">Melhor ambiente atingido: <strong>${Math.max(...state.environmentHistory)}%</strong></div>
    <div class="stat-item">Quantidade de eventos: <strong>${state.eventCount}</strong></div>
    <div class="stat-item">Quantidade de ações: <strong>${state.actionCount}</strong></div>
    <div class="stat-item">Tecnologias sustentáveis utilizadas: <strong>${state.techCount}</strong></div>
  `;
}

function seasonText() {
  const seasons = ["Estação Ideal", "Período Seco", "Temporada Chuvosa", "Safra Sustentável"];
  return seasons[Math.min(3, Math.floor((state.year - 1) / 25))];
}

function tempSceneForEvent(kind) {
  const scenes = {
    seca: { src: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1400&q=80", caption: "Evento natural: geada e seca severa" },
    chuva: { src: "https://images.unsplash.com/photo-1527482797697-8795b05a13fe?auto=format&fit=crop&w=1400&q=80", caption: "Evento natural: chuva forte" },
    pragas: { src: "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1400&q=80", caption: "Evento natural: pragas nas plantações" },
    incendio: { src: "https://images.unsplash.com/photo-1508766206392-8bd5cf550d1b?auto=format&fit=crop&w=1400&q=80", caption: "Evento natural: incêndio florestal" },
    nascente: { src: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1400&q=80", caption: "Evento natural: recuperação de nascente" },
    solar: { src: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1400&q=80", caption: "Evento positivo: energia solar" },
    demanda: { src: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=80", caption: "Evento econômico: aumento da demanda" },
    polinizacao: { src: "https://images.unsplash.com/photo-1468327768560-75b778cbb551?auto=format&fit=crop&w=1400&q=80", caption: "Evento natural: polinização" },
    reflorestamento: { src: "https://images.unsplash.com/photo-1425913397330-cf8af2ff40a1?auto=format&fit=crop&w=1400&q=80", caption: "Evento positivo: reflorestamento" },
    inovacao: { src: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1400&q=80", caption: "Evento positivo: inovação agrícola" }
  };
  return scenes[kind] || null;
}

const events = [
  { name: "Seca", text: "Uma seca reduziu a disponibilidade de água.", kind: "bad", scene: "seca", effect: () => { state.water -= 15; state.environment -= 4; } },
  { name: "Chuvas fortes", text: "Chuvas intensas aumentaram a água, mas afetaram a produção.", kind: "bad", scene: "chuva", effect: () => { state.water += 12; state.production -= 5; } },
  { name: "Pragas", text: "Pragas atacaram as plantações e reduziram a produção.", kind: "bad", scene: "pragas", effect: () => { state.production -= 12; state.profit -= 6; } },
  { name: "Avanço tecnológico", text: "Uma nova tecnologia aumentou a eficiência da fazenda.", kind: "good", scene: "inovacao", effect: () => { state.production += 8; state.water += 5; state.profit += 8; state.techCount++; } },
  { name: "Incentivo governamental", text: "O governo ofereceu incentivo à produção sustentável.", kind: "good", scene: "solar", effect: () => { state.profit += 12; state.environment += 5; } },
  { name: "Geada", text: "Uma geada atingiu a plantação e reduziu o rendimento.", kind: "bad", scene: "seca", effect: () => { state.production -= 10; state.environment -= 2; } },
  { name: "Incêndio florestal", text: "O fogo prejudicou áreas verdes e reduziu a qualidade ambiental.", kind: "bad", scene: "incendio", effect: () => { state.environment -= 18; state.water -= 6; } },
  { name: "Recuperação de nascente", text: "A nascente foi recuperada e a água voltou a circular melhor.", kind: "good", scene: "nascente", effect: () => { state.water += 18; state.environment += 6; } },
  { name: "Programa de energia solar", text: "A fazenda recebeu apoio para energia limpa e mais eficiência.", kind: "good", scene: "solar", effect: () => { state.profit += 8; state.environment += 8; state.techCount++; } },
  { name: "Aumento da demanda por alimentos", text: "O mercado aqueceu e a demanda por alimentos cresceu.", kind: "good", scene: "demanda", effect: () => { state.profit += 14; state.production += 6; } },
  { name: "Polinização natural", text: "Insetos e vento melhoraram a fertilidade das plantações.", kind: "good", scene: "polinizacao", effect: () => { state.production += 10; state.environment += 5; } },
  { name: "Projeto de reflorestamento", text: "Áreas degradadas começaram a se regenerar.", kind: "good", scene: "reflorestamento", effect: () => { state.environment += 16; state.water += 4; } },
  { name: "Inovação agrícola sustentável", text: "Uma inovação reduziu perdas e melhorou o uso dos recursos.", kind: "good", scene: "inovacao", effect: () => { state.production += 10; state.water += 8; state.environment += 8; state.profit += 6; state.techCount++; } }
];

function checkAchievements() {
  state.waterStreak = state.water > 80 ? state.waterStreak + 1 : 0;
  state.envStreak = state.environment > 85 ? state.envStreak + 1 : 0;
  state.balancedStreak = (state.production > 60 && state.environment > 60 && state.water > 60 && state.profit > 60) ? state.balancedStreak + 1 : 0;

  if (state.waterStreak >= 5) state.achievements.add("🏅 Mestre da Água");
  if (state.envStreak >= 5) state.achievements.add("🏅 Guardião da Natureza");
  if (state.production > 80) state.achievements.add("🏅 Produtor Eficiente");
  if (state.techCount >= 3) state.achievements.add("🏅 Agricultor Tecnológico");
  if (state.balancedStreak >= 3) state.achievements.add("🏅 Gestão Equilibrada");
}

function updatePresentationText() {
  if (!presentationMode) {
    presentationText.textContent = "Clique no botão para ativar explicações educativas.";
    return;
  }
  presentationText.innerHTML = `
    <strong>Produção:</strong> mede a eficiência das colheitas.<br>
    <strong>Meio ambiente:</strong> indica a saúde do ecossistema.<br>
    <strong>Água:</strong> representa o recurso hídrico disponível.<br>
    <strong>Lucro:</strong> mostra a viabilidade econômica.<br><br>
    Curiosidade: práticas sustentáveis mantêm o solo vivo por mais tempo.
  `;
}

function togglePresentation() {
  presentationMode = !presentationMode;
  const btn = document.getElementById("presentationBtn");
  btn.textContent = presentationMode ? "Modo Feira de Ciências Ativado" : "Modo Feira de Ciências";
  updatePresentationText();
  addLog(presentationMode ? "Modo Feira de Ciências ativado." : "Modo Feira de Ciências desativado.");
}

function clampHistory() {
  state.productionHistory.push(state.production);
  state.environmentHistory.push(state.environment);
  state.waterHistory.push(state.water);
  state.profitHistory.push(state.profit);
}

function updateUI() {
  state.production = clamp(state.production, 0, maxValue);
  state.environment = clamp(state.environment, 0, maxValue);
  state.water = clamp(state.water, 0, maxValue);
  state.profit = clamp(state.profit, 0, maxValue);

  document.getElementById("productionValue").textContent = state.production + "%";
  document.getElementById("environmentValue").textContent = state.environment + "%";
  document.getElementById("waterValue").textContent = state.water + "%";
  document.getElementById("profitValue").textContent = state.profit + "%";

  document.getElementById("productionBar").style.width = state.production + "%";
  document.getElementById("environmentBar").style.width = state.environment + "%";
  document.getElementById("waterBar").style.width = state.water + "%";
  document.getElementById("profitBar").style.width = state.profit + "%";

  document.getElementById("turnInfo").textContent = `Ano: ${state.year}`;
  document.getElementById("profitStreak").textContent = `Lucro baixo: ${state.lowProfitTurns} turnos`;
  document.getElementById("badgeYear").textContent = `Ano ${state.year} • ${seasonText()}`;

  updateSceneByYear();
  updateCharts();
  updateStatsList();
  updatePresentationText();
}

function randomEvent() {
  const chance = Math.random();
  if (chance < 0.72) {
    const ev = events[Math.floor(Math.random() * events.length)];
    ev.effect();
    state.eventCount++;
    playEventSound(ev.kind);
    addLog(`<strong>Evento:</strong> ${ev.name} — ${ev.text}`);
    document.getElementById("eventTitle").textContent = `Ano ${state.year}: ${ev.name}`;
    const sc = tempSceneForEvent(ev.scene);
    if (sc) setFarmImage(sc.src, sc.caption, true);
    setTimeout(updateSceneByYear, 2200);
  } else {
    document.getElementById("eventTitle").textContent = `Ano ${state.year}: Um ano tranquilo`;
    addLog("O ano passou sem grandes eventos. A gestão fez diferença!");
    updateSceneByYear();
  }
}

function action(type) {
  if (state.gameOver || !state.started) return;

  state.actionCount++;
  if (type === "tecnologia") state.techCount++;

  playActionSound(type);

  const costs = {
    plantar: () => { state.production += 12; state.water -= 8; state.environment -= 3; state.profit += 6; addLog("Você plantou mais culturas. A produção cresceu, mas consumiu recursos."); },
    irrigar: () => { state.production += 6; state.water -= 12; state.profit += 2; addLog("Você irrigou as plantações. O crescimento melhorou, mas a água diminuiu."); },
    fertilizante: () => { state.production += 14; state.environment -= 8; state.profit += 4; addLog("Você usou fertilizantes. A produção aumentou, mas o ambiente sofreu impacto."); },
    preservar: () => { state.environment += 14; state.profit -= 4; state.production -= 2; addLog("Você preservou áreas verdes. A natureza agradeceu, mas a área de plantio diminuiu."); },
    tecnologia: () => { state.production += 8; state.water += 10; state.environment += 4; state.profit -= 3; addLog("Você investiu em tecnologia sustentável. A fazenda ficou mais eficiente."); }
  };

  costs[type]();
  state.year++;

  randomEvent();

  state.profit -= 2;
  if (state.production > 70) state.profit += 4;
  if (state.environment < 35) state.profit -= 6;
  if (state.water < 25) state.production -= 4;

  state.lowProfitTurns = state.profit <= 15 ? state.lowProfitTurns + 1 : 0;

  checkAchievements();
  clampHistory();
  updateUI();
  checkGameState();
}

function sustainabilityReport() {
  const avgProd = Math.round(state.productionHistory.reduce((a, b) => a + b, 0) / state.productionHistory.length);
  const avgEnv = Math.round(state.environmentHistory.reduce((a, b) => a + b, 0) / state.environmentHistory.length);
  const avgWater = Math.round(state.waterHistory.reduce((a, b) => a + b, 0) / state.waterHistory.length);
  const avgProfit = Math.round(state.profitHistory.reduce((a, b) => a + b, 0) / state.profitHistory.length);

  const strongPoints = [];
  const weakPoints = [];

  if (avgEnv >= 70) strongPoints.push("Boa preservação ambiental ao longo da partida.");
  else weakPoints.push("O meio ambiente sofreu pressão em vários momentos.");

  if (avgWater >= 65) strongPoints.push("Gestão hídrica relativamente eficiente.");
  else weakPoints.push("A água foi um recurso crítico e exigiu mais cuidado.");

  if (avgProfit >= 60) strongPoints.push("A fazenda manteve boa viabilidade econômica.");
  else weakPoints.push("O lucro ficou instável e comprometeu o desempenho.");

  if (state.techCount >= 3) strongPoints.push("Uso consistente de tecnologia sustentável.");
  else weakPoints.push("A tecnologia sustentável poderia ter sido mais explorada.");

  const sustainable = avgEnv >= 65 && avgWater >= 60 && avgProfit >= 55;
  const verdict = sustainable ? "A fazenda foi sustentável." : "A fazenda não atingiu sustentabilidade plena.";

  return `
    <div class="report-text slide-in">
      <p>${verdict}</p>
      <p><strong>Pontos fortes:</strong> ${strongPoints.length ? strongPoints.join(" ") : "Não houve pontos fortes claros."}</p>
      <p><strong>Pontos fracos:</strong> ${weakPoints.length ? weakPoints.join(" ") : "Não houve fragilidades relevantes."}</p>
      <p><strong>Análise:</strong> ${sustainable ? "O equilíbrio entre recursos e produção foi suficiente para sustentar a fazenda." : "As decisões favoreceram alguns setores, mas prejudicaram o equilíbrio geral."}</p>
    </div>
  `;
}

function renderAchievements() {
  const list = document.getElementById("finalAchievements");
  list.innerHTML = [...state.achievements].length
    ? [...state.achievements].map(a => `<div class="achievement">${a}</div>`).join("")
    : "<p>Nenhuma conquista desbloqueada.</p>";
}

function renderFinalStats() {
  document.getElementById("finalStatsSummary").innerHTML = `
    <div class="stat-item">Melhor produção: <strong>${Math.max(...state.productionHistory)}%</strong></div>
    <div class="stat-item">Melhor ambiente: <strong>${Math.max(...state.environmentHistory)}%</strong></div>
    <div class="stat-item">Eventos ocorridos: <strong>${state.eventCount}</strong></div>
    <div class="stat-item">Ações realizadas: <strong>${state.actionCount}</strong></div>
    <div class="stat-item">Tecnologias utilizadas: <strong>${state.techCount}</strong></div>
  `;
}

function checkGameState() {
  if (state.water <= 0) return endGame("Derrota", "A fazenda perdeu por falta de água.");
  if (state.environment <= 0) return endGame("Derrota", "O meio ambiente foi esgotado.");
  if (state.lowProfitTurns >= 4) return endGame("Derrota", "O lucro ficou baixo por tempo demais.");
  if (state.year > totalYears) return finishGame();
}

function finishGame() {
  const sustainability = Math.round((state.environment + state.water + state.production) / 3);
  const economic = Math.round((state.profit + state.production) / 2);

  let classification = "Agricultor Iniciante";
  if (sustainability >= 80 && economic >= 70) classification = "Mestre da Agricultura Sustentável";
  else if (sustainability >= 70) classification = "Guardião da Natureza";
  else if (sustainability >= 55) classification = "Agricultor Consciente";

  document.getElementById("finalTitle").textContent = "Resultado Final da Fazenda";
  document.getElementById("finalText").textContent = `Classificação final: ${classification}`;
  document.getElementById("finalScores").textContent = `Sustentabilidade: ${sustainability}% | Economia: ${economic}%`;
  document.getElementById("finalReport").innerHTML = sustainabilityReport();
  renderAchievements();
  renderFinalStats();
  drawChart("finalChartCanvas", {
    production: state.productionHistory,
    environment: state.environmentHistory,
    water: state.waterHistory,
    profit: state.profitHistory
  });
  document.getElementById("overlay").classList.add("show");
  state.gameOver = true;
  playVictoryFanfare();
  launchConfetti();
  stopBackgroundMusic();
}

function endGame(title, text) {
  const sustainability = Math.round((state.environment + state.water + state.production) / 3);
  const economic = Math.round((state.profit + state.production) / 2);

  document.getElementById("finalTitle").textContent = title;
  document.getElementById("finalText").textContent = text;
  document.getElementById("finalScores").textContent = `Sustentabilidade: ${sustainability}% | Economia: ${economic}%`;
  document.getElementById("finalReport").innerHTML = sustainabilityReport();
  renderAchievements();
  renderFinalStats();
  drawChart("finalChartCanvas", {
    production: state.productionHistory,
    environment: state.environmentHistory,
    water: state.waterHistory,
    profit: state.profitHistory
  });
  document.getElementById("overlay").classList.add("show");
  state.gameOver = true;
  stopConfetti();
  stopBackgroundMusic();
}

function startGame() {
  state.started = true;
  document.getElementById("startScreen").classList.add("hidden");
  document.getElementById("gameContent").classList.remove("hidden");
  addLog("Sua missão é manter produção, natureza, água e lucro em equilíbrio.");
  addLog("Sobreviva por 100 anos agrícolas e conquiste uma classificação sustentável.");
  updateUI();
  playTone(523, 0.1, "triangle", 0.03);
  setTimeout(() => playTone(659, 0.12, "triangle", 0.03), 100);
  startBackgroundMusic();
}

function restart() {
  stopConfetti();
  state = {
    year: 1,
    production: 50,
    environment: 70,
    water: 70,
    profit: 50,
    lowProfitTurns: 0,
    gameOver: false,
    started: true,
    log: [],
    currentScene: "year",
    productionHistory: [50],
    environmentHistory: [70],
    waterHistory: [70],
    profitHistory: [50],
    eventCount: 0,
    actionCount: 0,
    techCount: 0,
    achievements: new Set(),
    waterStreak: 0,
    envStreak: 0,
    balancedStreak: 0,
    techStreak: 0
  };
  document.getElementById("overlay").classList.remove("show");
  document.getElementById("eventTitle").textContent = "Bem-vindo à Fazenda do Futuro!";
  addLog("Sua missão é manter produção, natureza, água e lucro em equilíbrio.");
  updateUI();
  playTone(523, 0.1, "triangle", 0.03);
  setTimeout(() => playTone(659, 0.12, "triangle", 0.03), 100);
  startBackgroundMusic();
}

document.getElementById("startBtn").addEventListener("click", startGame);
updateUI();