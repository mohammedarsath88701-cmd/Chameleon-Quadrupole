"use strict";

(() => {
  const canvas = document.querySelector("#game-canvas");
  const context = canvas.getContext("2d");
  const startScreen = document.querySelector("#start-screen");
  const playButton = document.querySelector("#play-button");
  const statusValue = document.querySelector("#status-value");
  const scoreValue = document.querySelector("#score-value");
  const timerValue = document.querySelector("#timer-value");
  const tideValue = document.querySelector("#tide-value");
  const toast = document.querySelector("#game-toast");
  const dialog = document.querySelector("#info-dialog");
  const dialogEyebrow = document.querySelector("#dialog-eyebrow");
  const dialogTitle = document.querySelector("#dialog-title");
  const dialogContent = document.querySelector("#dialog-content");
  const dialogAction = document.querySelector("#dialog-action");
  const nodeButtons = [...document.querySelectorAll(".node-button")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const levels = [
    "Jungle Awakening",
    "Tidal Challenge",
    "Predator Forest",
    "Chromatic Maze",
    "Quadrupole Master"
  ];
  const colors = ["#66e4ee", "#c796ff", "#ffcd75", "#ff91b9"];
  const nodes = [
    { x: 0.33, y: 0.29, name: "North" },
    { x: 0.72, y: 0.38, name: "East" },
    { x: 0.64, y: 0.72, name: "South" },
    { x: 0.28, y: 0.66, name: "West" }
  ];
  const predators = [
    { x: 0.49, y: 0.17, scale: 1 },
    { x: 0.84, y: 0.48, scale: 0.8 }
  ];
  const particles = [];
  const state = {
    mode: "ready",
    score: 0,
    elapsed: 0,
    ionProgress: 0.07,
    selectedNode: -1,
    tide: "EBB",
    reducedMotion: reduceMotion.matches,
    lastFrame: 0,
    lastTick: 0,
    lastTideChange: 0,
    lastDestination: 0,
    predatorImmunityUntil: 0,
    toastTimeout: 0,
    lastTimestamp: 0
  };

  const pathSegments = [
    { start: [0.11, 0.55], control1: [0.23, 0.34], control2: [0.31, 0.81], end: [0.43, 0.54] },
    { start: [0.43, 0.54], control1: [0.56, 0.27], control2: [0.58, 0.77], end: [0.72, 0.49] },
    { start: [0.72, 0.49], control1: [0.82, 0.31], control2: [0.86, 0.64], end: [0.91, 0.43] }
  ];

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(bounds.width * dpr));
    const height = Math.max(1, Math.round(bounds.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawScene();
  }

  function sceneSize() {
    const rect = canvas.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  }

  function seededRandom(seed) {
    let value = seed;
    return () => {
      value = (value * 16807) % 2147483647;
      return (value - 1) / 2147483646;
    };
  }

  function makeParticles(width, height) {
    const random = seededRandom(42);
    const count = state.reducedMotion ? 16 : 45;
    particles.length = 0;
    for (let index = 0; index < count; index += 1) {
      particles.push({
        x: random() * width,
        y: random() * height,
        radius: 0.7 + random() * 1.8,
        phase: random() * Math.PI * 2,
        speed: 0.12 + random() * 0.35,
        hue: [150, 174, 278, 44][Math.floor(random() * 4)]
      });
    }
  }

  function pointOnPath(progress, width, height) {
    const segmentPosition = Math.min(progress, 0.99999) * pathSegments.length;
    const segmentIndex = Math.floor(segmentPosition);
    const t = segmentPosition - segmentIndex;
    const segment = pathSegments[segmentIndex];
    const [p0, p1, p2, p3] = [segment.start, segment.control1, segment.control2, segment.end]
      .map(([x, y]) => ({ x: x * width, y: y * height }));
    const inverse = 1 - t;
    const x = inverse ** 3 * p0.x + 3 * inverse ** 2 * t * p1.x + 3 * inverse * t ** 2 * p2.x + t ** 3 * p3.x;
    const y = inverse ** 3 * p0.y + 3 * inverse ** 2 * t * p1.y + 3 * inverse * t ** 2 * p2.y + t ** 3 * p3.y;
    return { x, y };
  }

  function drawBackground(width, height, time) {
    const gradient = context.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#0b3523");
    gradient.addColorStop(0.52, "#103a2a");
    gradient.addColorStop(1, "#071f1b");
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    const glow = context.createRadialGradient(width * 0.51, height * 0.48, 8, width * 0.51, height * 0.48, width * 0.65);
    glow.addColorStop(0, "rgba(60, 147, 91, 0.28)");
    glow.addColorStop(1, "rgba(7, 25, 20, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);

    context.save();
    context.globalAlpha = 0.25;
    context.strokeStyle = "#61bd79";
    context.lineWidth = 2;
    for (let side = 0; side < 2; side += 1) {
      context.beginPath();
      context.moveTo(side ? width : 0, -8);
      for (let step = 0; step <= 8; step += 1) {
        const x = side ? width * (1 - step / 8) : width * step / 8;
        const y = (step / 8) * height + Math.sin(step * 1.4 + time * 0.0004 + side) * 13;
        context.quadraticCurveTo(x + (side ? -30 : 30), y - 18, x, y);
      }
      context.stroke();
      for (let leaf = 0; leaf < 8; leaf += 1) {
        const x = side ? width - 18 - leaf * 9 : 18 + leaf * 9;
        const y = 22 + leaf * height / 8;
        drawLeaf(x, y, side ? -1 : 1, 9 + (leaf % 3) * 2, "#56b975", 0.27);
      }
    }
    context.restore();

    const random = seededRandom(11);
    context.save();
    for (let index = 0; index < 14; index += 1) {
      const x = random() * width;
      const y = random() * height;
      const radius = 30 + random() * 95;
      const plantGlow = context.createRadialGradient(x, y, 0, x, y, radius);
      plantGlow.addColorStop(0, index % 2 ? "rgba(46, 156, 92, 0.12)" : "rgba(103, 105, 191, 0.09)");
      plantGlow.addColorStop(1, "rgba(40, 100, 70, 0)");
      context.fillStyle = plantGlow;
      context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    context.restore();

    drawPlants(width, height, time);
    if (!particles.length) makeParticles(width, height);
    particles.forEach((particle) => {
      const drift = state.reducedMotion ? 0 : Math.sin(time * 0.00045 * particle.speed + particle.phase) * 4;
      const pulse = 0.42 + Math.sin(time * 0.001 + particle.phase) * 0.22;
      context.beginPath();
      context.fillStyle = `hsla(${particle.hue}, 95%, 73%, ${pulse})`;
      context.shadowBlur = 9;
      context.shadowColor = `hsla(${particle.hue}, 100%, 70%, 0.7)`;
      context.arc(particle.x + drift, particle.y + (state.reducedMotion ? 0 : Math.sin(time * 0.00025 + particle.phase) * 6), particle.radius, 0, Math.PI * 2);
      context.fill();
    });
    context.shadowBlur = 0;
  }

  function drawLeaf(x, y, direction, size, color, alpha) {
    context.save();
    context.translate(x, y);
    context.rotate(direction * -0.5);
    context.globalAlpha = alpha;
    context.fillStyle = color;
    context.beginPath();
    context.moveTo(0, 0);
    context.quadraticCurveTo(size * direction, -size, size * 1.7 * direction, -size * 0.35);
    context.quadraticCurveTo(size * direction, size * 0.45, 0, 0);
    context.fill();
    context.restore();
  }

  function drawPlants(width, height, time) {
    const plants = [
      { x: width * 0.045, y: height * 0.84, color: "#78d98c", scale: 1 },
      { x: width * 0.95, y: height * 0.88, color: "#c796ff", scale: 0.9 },
      { x: width * 0.86, y: height * 0.17, color: "#ff91b9", scale: 0.6 }
    ];
    plants.forEach((plant) => {
      context.save();
      context.translate(plant.x, plant.y);
      context.scale(plant.scale, plant.scale);
      const sway = state.reducedMotion ? 0 : Math.sin(time * 0.001 + plant.x) * 3;
      for (let petal = 0; petal < 5; petal += 1) {
        const angle = petal * Math.PI * 2 / 5 + sway * 0.01;
        context.beginPath();
        context.ellipse(Math.cos(angle) * 8, Math.sin(angle) * 8, 4, 7, angle, 0, Math.PI * 2);
        context.fillStyle = plant.color;
        context.globalAlpha = 0.6;
        context.shadowBlur = 11;
        context.shadowColor = plant.color;
        context.fill();
      }
      context.beginPath();
      context.arc(0, 0, 4, 0, Math.PI * 2);
      context.fillStyle = "#ffe5a0";
      context.globalAlpha = 0.9;
      context.fill();
      context.restore();
    });
  }

  function drawEnergyTube(width, height) {
    context.save();
    context.lineCap = "round";
    context.lineJoin = "round";
    pathSegments.forEach((segment) => {
      const points = [segment.start, segment.control1, segment.control2, segment.end];
      context.beginPath();
      context.moveTo(points[0][0] * width, points[0][1] * height);
      context.bezierCurveTo(points[1][0] * width, points[1][1] * height, points[2][0] * width, points[2][1] * height, points[3][0] * width, points[3][1] * height);
      context.strokeStyle = "rgba(2, 16, 15, 0.68)";
      context.lineWidth = Math.max(26, width * 0.037);
      context.stroke();
      context.strokeStyle = "rgba(82, 194, 161, 0.14)";
      context.lineWidth = Math.max(19, width * 0.027);
      context.stroke();
      context.strokeStyle = "rgba(111, 242, 216, 0.57)";
      context.lineWidth = Math.max(2, width * 0.003);
      context.shadowBlur = 13;
      context.shadowColor = "#54e2ca";
      context.stroke();
      context.shadowBlur = 0;
    });
    context.restore();
  }

  function drawNode(node, index, width, height, time) {
    const x = node.x * width;
    const y = node.y * height;
    const color = colors[index];
    const active = state.selectedNode === index;
    const pulse = state.reducedMotion ? 0 : Math.sin(time * 0.003 + index * 1.5) * 2;
    context.save();
    context.beginPath();
    context.arc(x, y, (active ? 23 : 18) + pulse, 0, Math.PI * 2);
    context.fillStyle = color;
    context.globalAlpha = active ? 0.16 : 0.08;
    context.shadowBlur = active ? 26 : 15;
    context.shadowColor = color;
    context.fill();
    context.globalAlpha = 1;
    context.shadowBlur = active ? 17 : 10;
    context.strokeStyle = color;
    context.lineWidth = active ? 2 : 1.5;
    context.beginPath();
    context.arc(x, y, 10 + pulse * 0.25, 0, Math.PI * 2);
    context.stroke();
    context.shadowBlur = 0;
    context.beginPath();
    context.arc(x, y, 4.5, 0, Math.PI * 2);
    context.fillStyle = color;
    context.fill();
    context.fillStyle = "rgba(232, 244, 236, 0.7)";
    context.font = "500 9px 'DM Mono', monospace";
    context.textAlign = "center";
    context.fillText(node.name.toUpperCase(), x, y + 29);
    context.restore();
  }

  function drawDestination(width, height, time) {
    const x = width * 0.91;
    const y = height * 0.43;
    const pulse = state.reducedMotion ? 0 : Math.sin(time * 0.003) * 3;
    context.save();
    context.beginPath();
    context.arc(x, y, 21 + pulse, 0, Math.PI * 2);
    context.fillStyle = "rgba(255, 222, 133, 0.1)";
    context.shadowBlur = 22;
    context.shadowColor = "#ffdd85";
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = "rgba(255, 224, 149, 0.8)";
    context.lineWidth = 1.5;
    context.beginPath();
    context.arc(x, y, 11, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.arc(x, y, 4, 0, Math.PI * 2);
    context.fillStyle = "#ffe9a8";
    context.fill();
    context.fillStyle = "#ffe5a2";
    context.font = "500 8px 'DM Mono', monospace";
    context.textAlign = "center";
    context.fillText("ION GATE", x, y + 31);
    context.restore();
  }

  function drawPredator(eye, width, height, time, index) {
    const x = eye.x * width;
    const y = eye.y * height;
    const blink = Math.sin(time * 0.00045 + index * 2.2) > 0.98 ? 0.15 : 1;
    context.save();
    context.translate(x, y);
    context.globalAlpha = 0.82;
    context.fillStyle = "rgba(4, 19, 17, 0.78)";
    context.shadowBlur = 14;
    context.shadowColor = "rgba(195, 93, 154, 0.35)";
    context.beginPath();
    context.ellipse(0, 0, 19 * eye.scale, 10 * eye.scale * blink, 0, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = "rgba(217, 132, 196, 0.6)";
    context.lineWidth = 1;
    context.stroke();
    context.beginPath();
    context.arc(0, 0, 4 * eye.scale * blink, 0, Math.PI * 2);
    context.fillStyle = "#e8a4d5";
    context.shadowBlur = 9;
    context.shadowColor = "#df6fbc";
    context.fill();
    context.restore();
  }

  function drawTide(width, height) {
    const isEbb = state.tide === "EBB";
    const color = isEbb ? "#74e7ed" : "#c796ff";
    context.save();
    context.globalAlpha = 0.78;
    context.strokeStyle = color;
    context.fillStyle = color;
    context.lineWidth = 1.5;
    const x = width * 0.06;
    const y = height * 0.13;
    context.beginPath();
    context.moveTo(x, y + (isEbb ? 0 : 13));
    context.lineTo(x, y + (isEbb ? 13 : 0));
    context.stroke();
    context.beginPath();
    context.moveTo(x - 4, y + (isEbb ? 9 : 4));
    context.lineTo(x, y + (isEbb ? 13 : 0));
    context.lineTo(x + 4, y + (isEbb ? 9 : 4));
    context.stroke();
    context.font = "500 8px 'DM Mono', monospace";
    context.textAlign = "left";
    context.fillText(isEbb ? "EBB CURRENT" : "FLOOD CURRENT", x + 10, y + 9);
    context.restore();
  }

  function drawIon(width, height, time) {
    const point = pointOnPath(state.ionProgress, width, height);
    const color = state.selectedNode >= 0 ? colors[state.selectedNode] : "#c5ffcf";
    context.save();
    context.beginPath();
    context.arc(point.x, point.y, 13, 0, Math.PI * 2);
    context.fillStyle = color;
    context.globalAlpha = 0.13;
    context.shadowBlur = 22;
    context.shadowColor = color;
    context.fill();
    context.globalAlpha = 1;
    context.shadowBlur = 15;
    context.beginPath();
    context.arc(point.x, point.y, 5, 0, Math.PI * 2);
    context.fillStyle = "#f4ffdc";
    context.fill();
    context.shadowBlur = 0;
    context.beginPath();
    context.arc(point.x, point.y, 2.3, 0, Math.PI * 2);
    context.fillStyle = color;
    context.fill();
    context.restore();
  }

  function drawScene(timestamp = 0) {
    if (!canvas || !context) return;
    const { width, height } = sceneSize();
    if (!width || !height) return;
    context.clearRect(0, 0, width, height);
    drawBackground(width, height, timestamp);
    drawEnergyTube(width, height);
    drawTide(width, height);
    drawDestination(width, height, timestamp);
    nodes.forEach((node, index) => drawNode(node, index, width, height, timestamp));
    predators.forEach((eye, index) => drawPredator(eye, width, height, timestamp, index));
    drawIon(width, height, timestamp);
  }

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
    const remaining = Math.floor(seconds % 60).toString().padStart(2, "0");
    return `${minutes}:${remaining}`;
  }

  function updateHud() {
    scoreValue.textContent = state.score.toString().padStart(4, "0");
    timerValue.textContent = formatTime(state.elapsed);
    tideValue.innerHTML = `${state.tide} <span class="tide-arrow">${state.tide === "EBB" ? "↓" : "↑"}</span>`;
    const status = {
      ready: "Awaiting explorer",
      playing: "Ion in transit",
      paused: "Expedition paused"
    };
    statusValue.textContent = status[state.mode];
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(state.toastTimeout);
    state.toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 1800);
  }

  function setMode(mode) {
    state.mode = mode;
    if (mode === "playing") {
      startScreen.classList.add("is-hidden");
      canvas.setAttribute("aria-label", "Jungle puzzle scene. Use keys 1 to 4 to shift quadrupole nodes and guide the ion.");
    } else if (mode === "ready") {
      startScreen.classList.remove("is-hidden");
      canvas.setAttribute("aria-label", "Jungle puzzle scene. Press Play Game to begin.");
    }
    updateHud();
  }

  function startGame() {
    if (state.mode === "playing") return;
    state.lastTimestamp = performance.now();
    state.lastTideChange = state.lastTimestamp;
    state.lastTick = state.lastTimestamp;
    setMode("playing");
    showToast(`${levels[0]} · expedition started`);
  }

  function togglePause() {
    if (state.mode === "ready") {
      startGame();
    } else {
      setMode(state.mode === "playing" ? "paused" : "playing");
      state.lastTimestamp = performance.now();
      showToast(state.mode === "paused" ? "Expedition paused" : "Back to the trail");
    }
  }

  function activateNode(index) {
    if (index < 0 || index >= nodes.length) return;
    if (state.mode === "ready") startGame();
    if (state.mode === "paused") return;
    state.selectedNode = state.selectedNode === index ? -1 : index;
    nodeButtons.forEach((button, buttonIndex) => {
      const active = state.selectedNode === buttonIndex;
      button.classList.toggle("is-selected", active);
      button.setAttribute("aria-pressed", String(active));
    });
    showToast(state.selectedNode < 0 ? "Pigment field released" : `${nodes[index].name} field · ${state.tide.toLowerCase()} current`);
    drawScene(performance.now());
  }

  function openDialog(mode) {
    dialog.classList.toggle("is-settings", mode === "settings");
    if (mode === "settings") {
      dialogEyebrow.textContent = "EXPEDITION OPTIONS";
      dialogTitle.textContent = "Settings";
      dialogContent.innerHTML = `
        <div class="setting-row">
          <div><strong>Reduced motion</strong><span>Soften ambient animation</span></div>
          <button class="toggle-button" id="motion-toggle" type="button" aria-pressed="${state.reducedMotion}">${state.reducedMotion ? "ON" : "OFF"}</button>
        </div>
        <div class="setting-row">
          <div><strong>Ambient sound</strong><span>Sound is not included in this preview</span></div>
          <span>OFF</span>
        </div>`;
      dialogAction.innerHTML = 'Save settings <span class="button-arrow" aria-hidden="true">→</span>';
      dialogContent.querySelector("#motion-toggle").addEventListener("click", (event) => {
        state.reducedMotion = !state.reducedMotion;
        const button = event.currentTarget;
        button.textContent = state.reducedMotion ? "ON" : "OFF";
        button.setAttribute("aria-pressed", String(state.reducedMotion));
        makeParticles(sceneSize().width, sceneSize().height);
        drawScene(performance.now());
      });
    } else {
      dialogEyebrow.textContent = "FIELD GUIDE";
      dialogTitle.textContent = "How to play";
      dialogContent.innerHTML = `
        <p>Help the wandering ion find the glowing destination. Watch the current: it reverses between ebb and flood.</p>
        <ul>
          <li>Press <kbd>1</kbd>–<kbd>4</kbd> or click a node to shift its pigment field.</li>
          <li>Press <kbd>SPACE</kbd> to pause or resume your expedition.</li>
          <li>Reach the destination to earn points. Avoid the watchful predator eyes.</li>
        </ul>`;
      dialogAction.innerHTML = 'Understood <span class="button-arrow" aria-hidden="true">→</span>';
    }
    if (!dialog.open) dialog.showModal();
  }

  function resetGame() {
    state.score = 0;
    state.elapsed = 0;
    state.ionProgress = 0.07;
    state.selectedNode = -1;
    state.tide = "EBB";
    state.lastTimestamp = performance.now();
    nodeButtons.forEach((button) => {
      button.classList.remove("is-selected");
      button.setAttribute("aria-pressed", "false");
    });
    setMode("ready");
    updateHud();
    showToast("Expedition reset · ready when you are");
    drawScene(performance.now());
  }

  function checkPredatorCollision(point, width, height) {
    return predators.some((eye) => {
      const dx = point.x - eye.x * width;
      const dy = point.y - eye.y * height;
      return Math.hypot(dx, dy) < 22 * eye.scale;
    });
  }

  function updateGame(timestamp, delta) {
    if (state.mode !== "playing") return;
    state.elapsed += delta / 1000;
    if (timestamp - state.lastTideChange >= 10000) {
      state.tide = state.tide === "EBB" ? "FLOOD" : "EBB";
      state.lastTideChange = timestamp;
      showToast(`${state.tide} tide rising`);
    }

    const currentDirection = state.tide === "EBB" ? 1 : 0.72;
    const fieldBoost = state.selectedNode >= 0 ? 1.35 : 1;
    const oldProgress = state.ionProgress;
    state.ionProgress += delta * 0.000018 * currentDirection * fieldBoost;
    if (state.ionProgress >= 1) {
      state.ionProgress = 0.035;
      state.score += 100;
      showToast("Ion delivered · +100");
    }

    const { width, height } = sceneSize();
    const point = pointOnPath(state.ionProgress, width, height);
    if (timestamp >= state.predatorImmunityUntil && checkPredatorCollision(point, width, height)) {
      state.ionProgress = Math.max(0.04, oldProgress - 0.025);
      state.predatorImmunityUntil = timestamp + 3500;
      showToast("Predator spotted · ion diverted");
    }
    if (timestamp - state.lastTick >= 250) {
      updateHud();
      state.lastTick = timestamp;
    }
  }

  function animate(timestamp) {
    if (!state.lastFrame) state.lastFrame = timestamp;
    const delta = Math.min(timestamp - state.lastFrame, 50);
    state.lastFrame = timestamp;
    updateGame(timestamp, delta);
    drawScene(timestamp);
    window.requestAnimationFrame(animate);
  }

  playButton.addEventListener("click", startGame);
  document.querySelector("#how-button").addEventListener("click", () => openDialog("guide"));
  document.querySelector("#settings-button").addEventListener("click", () => openDialog("settings"));
  document.querySelector("#dialog-close").addEventListener("click", () => dialog.close());
  dialogAction.addEventListener("click", () => dialog.close());
  document.querySelector("#reset-button").addEventListener("click", resetGame);
  document.querySelector("#sound-button").addEventListener("click", (event) => {
    const button = event.currentTarget;
    button.setAttribute("aria-pressed", "false");
    showToast("Ambient audio is not included in this preview");
  });
  nodeButtons.forEach((button, index) => button.addEventListener("click", () => activateNode(index)));
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  document.addEventListener("keydown", (event) => {
    if (dialog.open) {
      if (event.key === "Escape") dialog.close();
      return;
    }
    if (/^[1-4]$/.test(event.key)) {
      activateNode(Number(event.key) - 1);
    } else if (event.code === "Space") {
      event.preventDefault();
      togglePause();
    } else if (event.key.toLowerCase() === "r") {
      resetGame();
    }
  });
  window.addEventListener("resize", resizeCanvas);
  if (typeof reduceMotion.addEventListener === "function") {
    reduceMotion.addEventListener("change", (event) => {
      state.reducedMotion = event.matches;
      makeParticles(sceneSize().width, sceneSize().height);
      drawScene(performance.now());
    });
  }

  resizeCanvas();
  updateHud();
  window.requestAnimationFrame(animate);
})();
