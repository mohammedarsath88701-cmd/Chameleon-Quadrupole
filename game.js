"use strict";

(() => {
  const canvas = document.querySelector("#game-canvas");
  const context = canvas.getContext("2d");
  const startScreen = document.querySelector("#start-screen");
  const playButton = document.querySelector("#play-button");
  const resumeButton = document.querySelector("#resume-button");
  const retryButton = document.querySelector("#retry-button");
  const restartLevelButton = document.querySelector("#restart-level-button");
  const levelSelectButton = document.querySelector("#level-select-button");
  const backHomeButton = document.querySelector("#back-home-button");
  const pauseButton = document.querySelector("#pause-button");
  const howButton = document.querySelector("#how-button");
  const playButtonLabel = playButton.querySelector("span");
  const startEyebrow = startScreen.querySelector(".start-card .eyebrow");
  const startTitle = startScreen.querySelector(".start-card h2");
  const startDescription = startScreen.querySelector(".start-description");
  const startHint = startScreen.querySelector(".start-hint");
  const retryButtonLabel = retryButton.querySelector("span");
  const levelTitle = document.querySelector("#level-title");
  const levelNumber = document.querySelector("#level-number");
  const levelItems = [...document.querySelectorAll(".level-item")];
  const chapterNumber = document.querySelector("#chapter-number");
  const sceneSector = document.querySelector("#scene-sector");
  const levelHint = document.querySelector("#level-hint");
  const statusValue = document.querySelector("#status-value");
  const scoreValue = document.querySelector("#score-value");
  const bestScoreValue = document.querySelector("#best-score");
  const timerValue = document.querySelector("#timer-value");
  const timerCard = document.querySelector("#timer-card");
  const livesCard = document.querySelector(".lives-card");
  const livesValue = document.querySelector("#lives-value");
  const energyValue = document.querySelector("#energy-value");
  const energyCard = document.querySelector("#energy-card");
  const energyMeter = document.querySelector("#energy-meter");
  const energyMeterFill = document.querySelector("#energy-meter-fill");
  const tideLabel = document.querySelector("#tide-label");
  const tideArrow = document.querySelector("#tide-arrow");
  const tideCountdownValue = document.querySelector("#tide-countdown");
  const tideCard = document.querySelector(".tide-card");
  const dangerValue = document.querySelector("#danger-value");
  const predatorCard = document.querySelector("#predator-card");
  const ionPositionValue = document.querySelector("#ion-position");
  const toast = document.querySelector("#game-toast");
  const dialog = document.querySelector("#info-dialog");
  const dialogEyebrow = document.querySelector("#dialog-eyebrow");
  const dialogTitle = document.querySelector("#dialog-title");
  const dialogContent = document.querySelector("#dialog-content");
  const dialogAction = document.querySelector("#dialog-action");
  const levelSelectScreen = document.querySelector("#level-select-screen");
  const levelSelectCards = [...document.querySelectorAll(".level-card")];
  const levelProgressSummary = document.querySelector("#level-progress-summary");
  const levelSelectHomeButton = document.querySelector("#level-select-home");
  const creditsButton = document.querySelector("#credits-button");
  const nodeButtons = [...document.querySelectorAll(".node-button")];
  const selectedField = document.querySelector("#selected-field");
  const selectedFieldLabel = selectedField.querySelector(".selected-field-label");
  const soundButton = document.querySelector("#sound-button");
  const soundButtonIcon = soundButton.querySelector("span");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const audioPreferencesStorageKey = "chameleon-quadrupole-audio-v1";
  const audioPreferences = {
    masterVolume: 0.65,
    musicVolume: 0.3,
    effectsVolume: 0.48,
    musicEnabled: true,
    effectsEnabled: true,
    muted: false
  };
  let audioGraph = null;
  let backgroundAudioActive = false;
  let musicTimer = 0;
  let musicStep = 0;
  let ambienceNodes = null;
  let canvasResizeObserver = null;
  let animationFrameId = null;
  let canvasPixelRatio = 0;
  let canvasSize = { width: 0, height: 0 };
  let audioUnavailableWarningSent = false;
  let audioStorageWarningSent = false;
  const recentAudioEffects = new Map();

  const levels = [
    "Jungle Awakening",
    "Tidal Challenge",
    "Predator Forest",
    "Chromatic Maze",
    "Quadrupole Master"
  ];
  const forestPredatorPatterns = [
    { cycle: 10.5, activeFor: 3.1, phase: 0.2, fade: 0.65 },
    { cycle: 12, activeFor: 3.6, phase: 4, fade: 0.9 },
    { cycle: 9.5, activeFor: 2.8, phase: 2.3, fade: 0.55 }
  ];
  const mazePredatorPatterns = [
    { cycle: 7.8, activeFor: 3.4, phase: 2, fade: 0.55 },
    { cycle: 9.1, activeFor: 4.1, phase: 5, fade: 0.75 },
    { cycle: 8.6, activeFor: 3, phase: 0.5, fade: 0.5 }
  ];
  const masterPredatorPatterns = [
    { cycle: 7.2, activeFor: 3.4, phase: 1.3, fade: 0.45 },
    { cycle: 8.1, activeFor: 3.8, phase: 5.2, fade: 0.55 },
    { cycle: 7.7, activeFor: 3.1, phase: 3.7, fade: 0.45 }
  ];
  const difficultySettings = [
    {
      difficulty: "EASY",
      description: "A gentle introduction with a clear, open trail, slow currents, and relaxed predator rhythms.",
      hint: "Steer gently with W/D or the arrow keys. Release the controls to let the current carry you.",
      duration: 120,
      lives: 4,
      movement: { tideStrength: 0.68, playerAcceleration: 0.14, targetAcceleration: 0.18, maxSpeed: 0.072 },
      tideDuration: 18000,
      predatorCount: 2,
      predators: [
        { cycle: 17, activeFor: 3, phase: 0, fade: 0.55 },
        { cycle: 19, activeFor: 3.2, phase: 7, fade: 0.6 },
        { cycle: 21, activeFor: 3, phase: 12, fade: 0.55 }
      ],
      obstacleCount: 0,
      obstacleSpeed: 0,
      energy: { drain: 7, recharge: 12 },
      completionBonus: 100
    },
    {
      difficulty: "MEDIUM",
      description: "Read the ebb and flood, switch colours at each tidal gate, and plan for a quicker current.",
      hint: "The next tidal gate shows its required colour. Match that node early, and release it between gates to recharge.",
      duration: 115,
      lives: 4,
      movement: { tideStrength: 0.8, playerAcceleration: 0.15, targetAcceleration: 0.19, maxSpeed: 0.078 },
      tideDuration: 12500,
      predatorCount: 3,
      predators: [
        { cycle: 13, activeFor: 4, phase: 2, fade: 0.6 },
        { cycle: 15, activeFor: 4.5, phase: 8, fade: 0.7 },
        { cycle: 14, activeFor: 4, phase: 5, fade: 0.6 }
      ],
      obstacleCount: 0,
      obstacleSpeed: 0,
      energy: { drain: 8, recharge: 11 },
      completionBonus: 125
    },
    {
      difficulty: "MEDIUM TO HARD",
      description: "A longer winding trail brings active predator rhythms and moving thorn pods into play.",
      hint: "Watch for a WARNING before each eye or thorn. Reverse briefly, then move through as the danger clears.",
      duration: 110,
      lives: 3,
      movement: { tideStrength: 0.9, playerAcceleration: 0.16, targetAcceleration: 0.2, maxSpeed: 0.084 },
      tideDuration: 11000,
      predatorCount: 3,
      predators: forestPredatorPatterns,
      obstacleCount: 2,
      obstacleSpeed: 0.78,
      energy: { drain: 9, recharge: 10 },
      completionBonus: 150
    },
    {
      difficulty: "HARD",
      description: "Navigate a complex trail, align four colour gates, and avoid more active eyes and faster prisms.",
      hint: "Use H if you lose track of the next gate; select its named node before you reach it.",
      duration: 105,
      lives: 3,
      movement: { tideStrength: 1, playerAcceleration: 0.17, targetAcceleration: 0.21, maxSpeed: 0.09 },
      tideDuration: 9500,
      predatorCount: 3,
      predators: mazePredatorPatterns,
      obstacleCount: 3,
      obstacleSpeed: 0.95,
      energy: { drain: 10, recharge: 9 },
      completionBonus: 175
    },
    {
      difficulty: "VERY HARD",
      description: "Master a long, twisting route with four tide-and-colour gates, vigilant hunters, and four wardens.",
      hint: "At a sealed gate, check both its colour and tide. If the field is correct, wait safely for the displayed tide.",
      duration: 100,
      lives: 3,
      movement: { tideStrength: 1.08, playerAcceleration: 0.18, targetAcceleration: 0.22, maxSpeed: 0.095 },
      tideDuration: 8500,
      predatorCount: 3,
      predators: masterPredatorPatterns,
      obstacleCount: 4,
      obstacleSpeed: 1.08,
      energy: { drain: 11, recharge: 8 },
      completionBonus: 200
    }
  ];
  const colors = ["#ff5f78", "#63b5ff", "#63e398", "#bd83ff"];
  const tubeColors = ["#63e398", "#66e4ee", "#63b5ff", "#bd83ff", "#50dbe1", "#f080c0", "#ffcb68", "#70edbd", "#d18bff", "#fff18a"];
  const maximumEnergy = 100;
  const nodeAccelerations = [0.06, 0.06, 0.06, 0.06];
  const pathCheckpointCount = 10;
  const pathCheckpointPoints = 10;
  const lifeCompletionBonus = 25;
  const bestScoreStorageKey = "chameleon-quadrupole-best-score";
  const progressStorageKey = "chameleon-quadrupole-progress-v1";
  const movementKeys = new Set(["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"]);
  const nodes = [
    { x: 0.33, y: 0.29, name: "Red" },
    { x: 0.72, y: 0.38, name: "Blue" },
    { x: 0.64, y: 0.72, name: "Green" },
    { x: 0.28, y: 0.66, name: "Purple" }
  ];
  const predators = [
    { progress: 0.2, name: "Verdant eye", color: "#77e59a", cycle: 12, activeFor: 5, phase: 0, scale: 0.82, dangerRadius: 42, collisionRadius: 15 },
    { progress: 0.52, name: "Amber eye", color: "#ffd66e", cycle: 15, activeFor: 6, phase: 8, scale: 1, dangerRadius: 46, collisionRadius: 16 },
    { progress: 0.82, name: "Crimson eye", color: "#ff647d", cycle: 18, activeFor: 7, phase: 12, scale: 0.9, dangerRadius: 43, collisionRadius: 15 }
  ];
  const forestObstacles = [
    { progress: 0.31, amplitude: 0.035, speed: 1.15, phase: 0, color: "#f0a3ff", name: "Violet thorn" },
    { progress: 0.59, amplitude: 0.043, speed: 0.82, phase: 2.4, color: "#70f2d0", name: "Jade thorn" },
    { progress: 0.79, amplitude: 0.03, speed: 1.38, phase: 4.1, color: "#ff9cad", name: "Rose thorn" }
  ];
  const mazeObstacles = [
    { progress: 0.29, amplitude: 0.025, speed: 1.1, phase: 0.6, color: "#ff6d9d", name: "Rose prism" },
    { progress: 0.56, amplitude: 0.032, speed: 0.9, phase: 2.8, color: "#5fe8dc", name: "Cyan prism" },
    { progress: 0.77, amplitude: 0.026, speed: 1.25, phase: 4.5, color: "#c27bff", name: "Violet prism" }
  ];
  const masterObstacles = [
    { progress: 0.25, amplitude: 0.026, speed: 1.25, phase: 0.8, color: "#ff77b7", name: "Rose warden" },
    { progress: 0.46, amplitude: 0.03, speed: 1.05, phase: 2.1, color: "#69f1e0", name: "Tidal warden" },
    { progress: 0.68, amplitude: 0.028, speed: 1.35, phase: 4.4, color: "#b28aff", name: "Violet warden" },
    { progress: 0.9, amplitude: 0.02, speed: 0.95, phase: 5.1, color: "#ffe17d", name: "Solar warden" }
  ];
  const mazeGates = [
    { progress: 0.13, node: 0, branch: -1 },
    { progress: 0.37, node: 1, branch: 1 },
    { progress: 0.62, node: 2, branch: -1 },
    { progress: 0.87, node: 3, branch: 1 }
  ];
  const masterGates = [
    { progress: 0.12, node: 0, branch: -1, tide: "EBB", bonus: 40 },
    { progress: 0.34, node: 1, branch: 1, tide: "FLOOD", bonus: 50 },
    { progress: 0.58, node: 2, branch: -1, tide: "EBB", bonus: 60 },
    { progress: 0.82, node: 3, branch: 1, tide: "FLOOD", bonus: 80 }
  ];
  const particles = [];
  const state = {
    mode: "ready",
    score: 0,
    bestScore: 0,
    bestScoreStorageAvailable: true,
    progressStorageAvailable: true,
    levelIndex: 0,
    levelScoreStart: 0,
    scoreCheckpoint: 0,
    lives: difficultySettings[0].lives,
    energy: maximumEnergy,
    levelTimeRemaining: difficultySettings[0].duration,
    timeWarningSent: false,
    energyWarningSent: false,
    elapsed: 0,
    ionProgress: 0.01,
    ionVelocity: 0,
    ionTarget: null,
    chameleonX: 0.1,
    chameleonY: 0.55,
    chameleonInitialized: false,
    facing: 1,
    movementFeedbackUntil: 0,
    keys: new Set(),
    selectedNode: -1,
    hoveredNode: -1,
    dangerStatus: "SAFE",
    dangerObstacleIndex: -1,
    collisionEffect: null,
    retryReadyAt: 0,
    failureReason: null,
    failureMessage: "",
    completionRecorded: false,
    fieldGateIndex: 0,
    lastGateHintAt: 0,
    mazeGateIndex: 0,
    mazeWrongPath: false,
    mazeGateFlashAt: 0,
    masterGateIndex: 0,
    masterGateLocked: false,
    masterGateLockReason: "",
    masterGateFlashAt: 0,
    tide: "EBB",
    tideTimeRemaining: difficultySettings[0].tideDuration,
    tideWarningSecond: 0,
    tideBlend: 0,
    reducedMotion: reduceMotion.matches,
    lastFrame: 0,
    pauseAnimationTime: 0,
    lastTick: 0,
    lastDestination: 0,
    toastTimeout: 0,
    lastTimestamp: 0
  };
  let progression = loadProgress();

  const pathsByLevel = [
    [
      { start: [0.11, 0.55], control1: [0.21, 0.49], control2: [0.33, 0.61], end: [0.43, 0.54] },
      { start: [0.43, 0.54], control1: [0.53, 0.47], control2: [0.62, 0.57], end: [0.72, 0.49] },
      { start: [0.72, 0.49], control1: [0.79, 0.44], control2: [0.86, 0.51], end: [0.91, 0.45] }
    ],
    [
      { start: [0.1, 0.57], control1: [0.16, 0.28], control2: [0.22, 0.82], end: [0.29, 0.45] },
      { start: [0.29, 0.45], control1: [0.35, 0.16], control2: [0.41, 0.22], end: [0.48, 0.55] },
      { start: [0.48, 0.55], control1: [0.54, 0.82], control2: [0.6, 0.79], end: [0.67, 0.43] },
      { start: [0.67, 0.43], control1: [0.73, 0.16], control2: [0.78, 0.22], end: [0.83, 0.56] },
      { start: [0.83, 0.56], control1: [0.87, 0.78], control2: [0.89, 0.35], end: [0.92, 0.42] }
    ],
    [
      { start: [0.08, 0.72], control1: [0.16, 0.88], control2: [0.21, 0.62], end: [0.29, 0.69] },
      { start: [0.29, 0.69], control1: [0.35, 0.8], control2: [0.34, 0.34], end: [0.43, 0.4] },
      { start: [0.43, 0.4], control1: [0.49, 0.29], control2: [0.51, 0.72], end: [0.58, 0.53] },
      { start: [0.58, 0.53], control1: [0.64, 0.36], control2: [0.64, 0.11], end: [0.7, 0.24] },
      { start: [0.7, 0.24], control1: [0.77, 0.38], control2: [0.74, 0.68], end: [0.82, 0.5] },
      { start: [0.82, 0.5], control1: [0.88, 0.28], control2: [0.9, 0.48], end: [0.93, 0.3] }
    ],
    [
      { start: [0.08, 0.53], control1: [0.13, 0.3], control2: [0.2, 0.24], end: [0.26, 0.37] },
      { start: [0.26, 0.37], control1: [0.31, 0.48], control2: [0.31, 0.16], end: [0.38, 0.22] },
      { start: [0.38, 0.22], control1: [0.43, 0.3], control2: [0.4, 0.64], end: [0.48, 0.65] },
      { start: [0.48, 0.65], control1: [0.54, 0.68], control2: [0.52, 0.33], end: [0.59, 0.38] },
      { start: [0.59, 0.38], control1: [0.65, 0.42], control2: [0.63, 0.75], end: [0.7, 0.72] },
      { start: [0.7, 0.72], control1: [0.77, 0.68], control2: [0.75, 0.28], end: [0.82, 0.31] },
      { start: [0.82, 0.31], control1: [0.88, 0.36], control2: [0.87, 0.65], end: [0.92, 0.61] },
      { start: [0.92, 0.61], control1: [0.96, 0.57], control2: [0.9, 0.3], end: [0.95, 0.4] }
    ],
    [
      { start: [0.06, 0.57], control1: [0.11, 0.28], control2: [0.18, 0.22], end: [0.24, 0.39] },
      { start: [0.24, 0.39], control1: [0.3, 0.55], control2: [0.29, 0.2], end: [0.36, 0.28] },
      { start: [0.36, 0.28], control1: [0.42, 0.34], control2: [0.39, 0.71], end: [0.47, 0.67] },
      { start: [0.47, 0.67], control1: [0.54, 0.63], control2: [0.51, 0.31], end: [0.58, 0.36] },
      { start: [0.58, 0.36], control1: [0.64, 0.41], control2: [0.61, 0.82], end: [0.69, 0.76] },
      { start: [0.69, 0.76], control1: [0.76, 0.7], control2: [0.73, 0.2], end: [0.8, 0.25] },
      { start: [0.8, 0.25], control1: [0.87, 0.3], control2: [0.83, 0.69], end: [0.9, 0.65] },
      { start: [0.9, 0.65], control1: [0.97, 0.62], control2: [0.89, 0.26], end: [0.96, 0.34] },
      { start: [0.96, 0.34], control1: [0.98, 0.39], control2: [0.95, 0.49], end: [0.94, 0.52] },
      { start: [0.94, 0.52], control1: [0.91, 0.58], control2: [0.97, 0.75], end: [0.95, 0.42] }
    ]
  ];

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    const width = bounds.width;
    const height = bounds.height;
    const sizeChanged = width !== canvasSize.width || height !== canvasSize.height;
    canvasSize = { width, height };
    if (!width || !height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.max(1, Math.round(width * dpr));
    const pixelHeight = Math.max(1, Math.round(height * dpr));
    const backingSizeChanged = canvas.width !== pixelWidth || canvas.height !== pixelHeight;
    const pixelRatioChanged = dpr !== canvasPixelRatio;
    if (!sizeChanged && !backingSizeChanged && !pixelRatioChanged) return;
    if (backingSizeChanged) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    if (backingSizeChanged || pixelRatioChanged) {
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    canvasPixelRatio = dpr;
    drawScene();
  }

  function sceneSize() {
    return canvasSize;
  }

  function getDifficultySettings() {
    return difficultySettings[state.levelIndex];
  }

  function getLevelObstacles() {
    const obstacles = state.levelIndex === 2 ? forestObstacles
      : state.levelIndex === 3 ? mazeObstacles
        : state.levelIndex === 4 ? masterObstacles : [];
    return obstacles.slice(0, getDifficultySettings().obstacleCount);
  }

  function getTideDuration() {
    return getDifficultySettings().tideDuration;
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
    const hues = state.levelIndex === 1 ? [174, 190, 204, 218]
      : state.levelIndex === 2 ? [158, 177, 285, 326, 48]
        : state.levelIndex === 3 ? [174, 191, 215, 260, 292, 326, 48]
          : state.levelIndex === 4 ? [160, 183, 205, 230, 268, 294, 324, 45]
            : [150, 174, 278, 44];
    particles.length = 0;
    for (let index = 0; index < count; index += 1) {
      particles.push({
        x: random() * width,
        y: random() * height,
        radius: 0.7 + random() * 1.8,
        phase: random() * Math.PI * 2,
        speed: 0.12 + random() * 0.35,
        hue: hues[Math.floor(random() * hues.length)]
      });
    }
  }

  function getPathSegments() {
    return pathsByLevel[state.levelIndex] || pathsByLevel[0];
  }

  function pointOnPath(progress, width, height, segments = getPathSegments()) {
    const segmentPosition = Math.min(progress, 0.99999) * segments.length;
    const segmentIndex = Math.floor(segmentPosition);
    const t = segmentPosition - segmentIndex;
    const segment = segments[segmentIndex];
    const [p0, p1, p2, p3] = [segment.start, segment.control1, segment.control2, segment.end]
      .map(([x, y]) => ({ x: x * width, y: y * height }));
    const inverse = 1 - t;
    const x = inverse ** 3 * p0.x + 3 * inverse ** 2 * t * p1.x + 3 * inverse * t ** 2 * p2.x + t ** 3 * p3.x;
    const y = inverse ** 3 * p0.y + 3 * inverse ** 2 * t * p1.y + 3 * inverse * t ** 2 * p2.y + t ** 3 * p3.y;
    return { x, y };
  }

  const pathSamplesByLevel = pathsByLevel.map((segments) =>
    Array.from({ length: 481 }, (_, index) => {
      const progress = index / 480;
      const point = pointOnPath(progress, 1, 1, segments);
      return { progress, x: point.x, y: point.y };
    })
  );

  function nearestPathPoint(x, y, width, height) {
    let nearestProgress = 0;
    let nearestDistance = Infinity;
    let nearestX = 0;
    let nearestY = 0;
    const samples = pathSamplesByLevel[state.levelIndex] || pathSamplesByLevel[0];
    for (const sample of samples) {
      const sampleX = sample.x * width;
      const sampleY = sample.y * height;
      const distance = (sampleX - x) ** 2 + (sampleY - y) ** 2;
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestProgress = sample.progress;
        nearestX = sampleX;
        nearestY = sampleY;
      }
    }
    return {
      progress: nearestProgress,
      distance: Math.sqrt(nearestDistance),
      point: { x: nearestX, y: nearestY }
    };
  }

  function nearestPathProgress(x, y, width, height) {
    return nearestPathPoint(x, y, width, height).progress;
  }

  function ionPoint(width, height) {
    return pointOnPath(state.ionProgress, width, height);
  }

  function drawBackground(width, height, time) {
    const gradient = context.createLinearGradient(0, 0, width, height);
    const tidalLevel = state.levelIndex === 1;
    const forestLevel = state.levelIndex === 2;
    const mazeLevel = state.levelIndex === 3;
    const masterLevel = state.levelIndex === 4;
    gradient.addColorStop(0, masterLevel ? "#1c1646" : mazeLevel ? "#241343" : forestLevel ? "#17162e" : tidalLevel ? "#082a34" : "#0b3523");
    gradient.addColorStop(0.52, masterLevel ? "#124b58" : mazeLevel ? "#123c52" : forestLevel ? "#123d39" : tidalLevel ? "#0d3a48" : "#103a2a");
    gradient.addColorStop(1, masterLevel ? "#51214e" : mazeLevel ? "#421b4a" : forestLevel ? "#301a3d" : tidalLevel ? "#101d37" : "#071f1b");
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    const glow = context.createRadialGradient(width * 0.51, height * 0.48, 8, width * 0.51, height * 0.48, width * 0.65);
    glow.addColorStop(0, masterLevel ? "rgba(130, 243, 222, 0.22)" : mazeLevel ? "rgba(104, 193, 255, 0.2)" : forestLevel ? "rgba(159, 81, 185, 0.2)" : tidalLevel ? "rgba(43, 175, 190, 0.24)" : "rgba(60, 147, 91, 0.28)");
    glow.addColorStop(1, masterLevel ? "rgba(24, 13, 43, 0)" : mazeLevel ? "rgba(24, 13, 43, 0)" : forestLevel ? "rgba(21, 15, 36, 0)" : tidalLevel ? "rgba(8, 24, 42, 0)" : "rgba(7, 25, 20, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);
    if (tidalLevel) drawWaterRipples(width, height, time);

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

    if (forestLevel || mazeLevel || masterLevel) drawForestCanopy(width, height, time);

    const random = seededRandom(11);
    context.save();
    for (let index = 0; index < 14; index += 1) {
      const x = random() * width;
      const y = random() * height;
      const radius = 30 + random() * 95;
      const plantGlow = context.createRadialGradient(x, y, 0, x, y, radius);
      plantGlow.addColorStop(0, masterLevel
        ? index % 4 === 0 ? "rgba(116, 255, 220, 0.17)" : index % 4 === 1 ? "rgba(224, 120, 255, 0.16)" : index % 4 === 2 ? "rgba(255, 144, 186, 0.14)" : "rgba(255, 227, 119, 0.14)"
        : mazeLevel
        ? index % 3 === 0 ? "rgba(77, 227, 234, 0.15)" : index % 3 === 1 ? "rgba(201, 89, 246, 0.14)" : "rgba(255, 140, 171, 0.12)"
        : forestLevel ? index % 2 ? "rgba(89, 242, 194, 0.13)" : "rgba(211, 92, 226, 0.11)"
          : index % 2 ? "rgba(46, 156, 92, 0.12)" : "rgba(103, 105, 191, 0.09)");
      plantGlow.addColorStop(1, forestLevel || mazeLevel || masterLevel ? "rgba(36, 47, 59, 0)" : "rgba(40, 100, 70, 0)");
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

  function drawForestCanopy(width, height, time) {
    const random = seededRandom(713);
    const mazeLevel = state.levelIndex === 3;
    const masterLevel = state.levelIndex === 4;
    const vineColors = masterLevel
      ? ["#65f2df", "#e084ff", "#ff8dbb", "#99b3ff", "#ffe587", "#86f0a8"]
      : mazeLevel ? ["#5fe9e0", "#d17aff", "#ff87ad", "#84a6ff", "#e7d878"]
        : ["#54d4a0", "#b66ad2", "#db7eab", "#74c8d8"];
    context.save();
    context.lineCap = "round";
    for (let index = 0; index < (masterLevel ? 30 : mazeLevel ? 22 : 17); index += 1) {
      const x = random() * width;
      const length = height * (0.18 + random() * 0.34);
      const sway = state.reducedMotion ? 0 : Math.sin(time * 0.0005 + index) * 13;
      const color = vineColors[index % vineColors.length];
      context.beginPath();
      context.moveTo(x, -4);
      context.bezierCurveTo(x + sway - 12, length * 0.34, x - sway + 18, length * 0.72, x + sway, length);
      context.strokeStyle = color;
      context.globalAlpha = 0.2 + (index % 3) * 0.035;
      context.lineWidth = index % 4 === 0 ? 2.4 : 1.2;
      context.shadowBlur = 8;
      context.shadowColor = color;
      context.stroke();
      for (let leaf = 0; leaf < 3; leaf += 1) {
        const leafY = length * (0.35 + leaf * 0.2);
        const leafX = x + sway * (leafY / Math.max(1, length));
        drawLeaf(leafX, leafY, leaf % 2 ? -1 : 1, 8 + leaf % 2 * 3, color, 0.47);
      }
    }
    context.restore();
  }

  function drawWaterRipples(width, height, time) {
    const direction = state.tide === "EBB" ? 1 : -1;
    context.save();
    context.lineWidth = 1;
    context.setLineDash([12, 24]);
    context.lineDashOffset = state.reducedMotion ? 0 : -time * 0.035 * direction;
    for (let lane = 0; lane < 5; lane += 1) {
      const baseY = height * (0.12 + lane * 0.19);
      context.beginPath();
      for (let step = 0; step <= 32; step += 1) {
        const x = width * step / 32;
        const wave = state.reducedMotion ? 0 : Math.sin(x * 0.018 + time * 0.0007 * direction + lane) * 5;
        const y = baseY + wave;
        if (step === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.strokeStyle = lane % 2 ? "rgba(102, 228, 238, 0.12)" : "rgba(130, 165, 255, 0.13)";
      context.stroke();
    }
    context.setLineDash([]);
    context.restore();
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
    const tidalLevel = state.levelIndex === 1;
    const forestLevel = state.levelIndex === 2;
    const mazeLevel = state.levelIndex === 3;
    const masterLevel = state.levelIndex === 4;
    const plants = masterLevel ? [
      { x: width * 0.04, y: height * 0.88, color: "#65f2df", scale: 1.18 },
      { x: width * 0.96, y: height * 0.87, color: "#e084ff", scale: 1.08 },
      { x: width * 0.85, y: height * 0.12, color: "#ff8dbb", scale: 0.78 },
      { x: width * 0.14, y: height * 0.13, color: "#99b3ff", scale: 0.7 },
      { x: width * 0.49, y: height * 0.92, color: "#ffe587", scale: 0.74 },
      { x: width * 0.72, y: height * 0.1, color: "#86f0a8", scale: 0.62 },
      { x: width * 0.3, y: height * 0.9, color: "#ff9ed4", scale: 0.62 },
      { x: width * 0.63, y: height * 0.9, color: "#a6f5ff", scale: 0.58 }
    ] : mazeLevel ? [
      { x: width * 0.045, y: height * 0.88, color: "#5fe9e0", scale: 1.1 },
      { x: width * 0.95, y: height * 0.86, color: "#db83ff", scale: 1 },
      { x: width * 0.84, y: height * 0.13, color: "#ff87ad", scale: 0.72 },
      { x: width * 0.15, y: height * 0.15, color: "#88aaff", scale: 0.64 },
      { x: width * 0.49, y: height * 0.91, color: "#ffe27a", scale: 0.68 },
      { x: width * 0.73, y: height * 0.11, color: "#7cf2b9", scale: 0.58 },
      { x: width * 0.3, y: height * 0.88, color: "#ffa3d4", scale: 0.55 }
    ] : forestLevel ? [
      { x: width * 0.045, y: height * 0.84, color: "#57edbe", scale: 1.1 },
      { x: width * 0.95, y: height * 0.88, color: "#d68aff", scale: 1 },
      { x: width * 0.86, y: height * 0.17, color: "#ff8fc6", scale: 0.72 },
      { x: width * 0.15, y: height * 0.13, color: "#83caff", scale: 0.58 },
      { x: width * 0.48, y: height * 0.89, color: "#d6ff82", scale: 0.66 },
      { x: width * 0.76, y: height * 0.79, color: "#8df5dc", scale: 0.64 }
    ] : [
      { x: width * 0.045, y: height * 0.84, color: tidalLevel ? "#66e4ee" : "#78d98c", scale: 1 },
      { x: width * 0.95, y: height * 0.88, color: tidalLevel ? "#748fff" : "#c796ff", scale: 0.9 },
      { x: width * 0.86, y: height * 0.17, color: tidalLevel ? "#b1a0ff" : "#ff91b9", scale: 0.6 }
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

  function drawEnergyTube(width, height, time) {
    context.save();
    context.lineCap = "round";
    context.lineJoin = "round";
    const pathSegments = getPathSegments();
    const activeSegment = Math.min(pathSegments.length - 1, Math.floor(state.ionProgress * pathSegments.length));
    pathSegments.forEach((segment, index) => {
      const points = [segment.start, segment.control1, segment.control2, segment.end];
      const traceSegment = () => {
        context.beginPath();
        context.moveTo(points[0][0] * width, points[0][1] * height);
        context.bezierCurveTo(points[1][0] * width, points[1][1] * height, points[2][0] * width, points[2][1] * height, points[3][0] * width, points[3][1] * height);
      };
      traceSegment();
      context.strokeStyle = "rgba(2, 16, 15, 0.68)";
      context.lineWidth = Math.max(28, width * 0.04);
      context.stroke();
      traceSegment();
      context.strokeStyle = "rgba(82, 194, 161, 0.14)";
      context.lineWidth = Math.max(20, width * 0.03);
      context.stroke();
      traceSegment();
      context.globalAlpha = index === activeSegment ? 0.96 : 0.56;
      context.strokeStyle = tubeColors[index];
      context.lineWidth = index === activeSegment ? Math.max(4, width * 0.006) : Math.max(3, width * 0.004);
      context.shadowBlur = index === activeSegment ? 19 : 11;
      context.shadowColor = tubeColors[index];
      context.stroke();
      context.shadowBlur = 0;
      traceSegment();
      context.globalAlpha = index === activeSegment ? 0.78 : 0.38;
      context.strokeStyle = "#e2fff4";
      context.lineWidth = 1.4;
      context.setLineDash([3, 10]);
      const currentDirection = state.tide === "EBB" ? 1 : -1;
      context.lineDashOffset = state.reducedMotion ? 0 : -time * 0.025 * currentDirection;
      context.stroke();
      context.setLineDash([]);
      context.globalAlpha = 1;
    });
    context.restore();
  }

  function drawTubeParticles(width, height, time) {
    const particleCount = state.reducedMotion ? 4 : 9;
    const pathSegments = getPathSegments();
    const currentDirection = state.tide === "EBB" ? 1 : -1;
    for (let index = 0; index < particleCount; index += 1) {
      const offset = state.reducedMotion ? 0 : time * 0.000022 * currentDirection;
      const progress = ((offset + (index + 0.5) / particleCount) % 1 + 1) % 1;
      const point = pointOnPath(progress, width, height);
      const segmentIndex = Math.min(pathSegments.length - 1, Math.floor(progress * pathSegments.length));
      context.beginPath();
      context.arc(point.x, point.y, index % 3 === 0 ? 2 : 1.5, 0, Math.PI * 2);
      context.fillStyle = tubeColors[segmentIndex];
      context.shadowBlur = 12;
      context.shadowColor = tubeColors[segmentIndex];
      context.fill();
    }
    context.shadowBlur = 0;
  }

  function drawNode(node, index, width, height, time) {
    const x = node.x * width;
    const y = node.y * height;
    const color = colors[index];
    const active = state.selectedNode === index;
    const hovered = state.hoveredNode === index;
    const pulse = state.reducedMotion ? 0 : Math.sin(time * 0.003 + index * 1.5) * 2;
    context.save();
    context.beginPath();
    context.arc(x, y, (active ? 24 : hovered ? 21 : 18) + pulse, 0, Math.PI * 2);
    context.fillStyle = color;
    context.globalAlpha = active ? 0.2 : hovered ? 0.14 : 0.08;
    context.shadowBlur = active ? 28 : hovered ? 22 : 15;
    context.shadowColor = color;
    context.fill();
    context.globalAlpha = 1;
    context.shadowBlur = active ? 19 : hovered ? 14 : 10;
    context.strokeStyle = color;
    context.lineWidth = active ? 2.5 : hovered ? 2 : 1.5;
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

  function drawNodeConnections(width, height, time) {
    const links = [[0, 1], [1, 2], [2, 3], [3, 0]];
    context.save();
    context.lineCap = "round";
    links.forEach(([fromIndex, toIndex], linkIndex) => {
      const from = nodes[fromIndex];
      const to = nodes[toIndex];
      const startX = from.x * width;
      const startY = from.y * height;
      const endX = to.x * width;
      const endY = to.y * height;
      context.beginPath();
      context.moveTo(startX, startY);
      context.lineTo(endX, endY);
      context.strokeStyle = "rgba(132, 210, 170, 0.2)";
      context.lineWidth = 1.2;
      context.setLineDash([3, 8]);
      context.lineDashOffset = state.reducedMotion ? 0 : -time * 0.018;
      context.stroke();
      context.setLineDash([]);

      const progress = state.reducedMotion ? 0.5 : (time * 0.0002 + linkIndex * 0.25) % 1;
      const particleX = startX + (endX - startX) * progress;
      const particleY = startY + (endY - startY) * progress;
      context.beginPath();
      context.arc(particleX, particleY, 2.2, 0, Math.PI * 2);
      context.fillStyle = colors[fromIndex];
      context.shadowBlur = 10;
      context.shadowColor = colors[fromIndex];
      context.fill();
    });
    context.restore();
  }

  function drawDestination(width, height, time) {
    const destination = pointOnPath(1, width, height);
    const x = destination.x;
    const y = destination.y;
    const approach = Math.max(0, Math.min(1, (state.ionProgress - 0.78) / 0.22));
    const pulse = state.reducedMotion ? 0 : Math.sin(time * 0.003) * (3 + approach * 4);
    context.save();
    context.beginPath();
    context.arc(x, y, 21 + pulse, 0, Math.PI * 2);
    context.fillStyle = `rgba(255, 222, 133, ${0.1 + approach * 0.16})`;
    context.shadowBlur = 22 + approach * 28;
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

  function drawStart(width, height) {
    const source = pointOnPath(0, width, height);
    const x = source.x;
    const y = source.y;
    context.save();
    context.beginPath();
    context.arc(x, y, 13, 0, Math.PI * 2);
    context.strokeStyle = "rgba(102, 228, 238, 0.58)";
    context.lineWidth = 1;
    context.setLineDash([2, 4]);
    context.stroke();
    context.setLineDash([]);
    context.beginPath();
    context.arc(x, y, 3, 0, Math.PI * 2);
    context.fillStyle = "#9af4c5";
    context.shadowBlur = 12;
    context.shadowColor = "#66e4ee";
    context.fill();
    context.shadowBlur = 0;
    context.fillStyle = "rgba(190, 231, 211, 0.72)";
    context.font = "500 8px 'DM Mono', monospace";
    context.textAlign = "center";
    context.fillText("ION SOURCE", x, y + 25);
    context.restore();
  }

  function isPredatorActive(eye) {
    return getPredatorIntensity(eye) >= 0.72;
  }

  function getPredatorIntensity(eye) {
    const index = predators.indexOf(eye);
    const settings = getDifficultySettings();
    const pattern = settings.predators[index];
    if (!pattern || index >= settings.predatorCount) return 0;
    const phase = (state.elapsed + pattern.phase) % pattern.cycle;
    if (phase >= pattern.activeFor) return 0;
    const fadeIn = Math.min(1, phase / pattern.fade);
    const fadeOut = Math.min(1, (pattern.activeFor - phase) / pattern.fade);
    const intensity = Math.min(fadeIn, fadeOut);
    return intensity * intensity * (3 - 2 * intensity);
  }

  function movingObstacleProgress(obstacle) {
    const progress = obstacle.progress + obstacle.amplitude
      * Math.sin(state.elapsed * obstacle.speed * getDifficultySettings().obstacleSpeed + obstacle.phase);
    return Math.max(0.02, Math.min(0.98, progress));
  }

  function drawObstacleZones(width, height, time) {
    predators.forEach((eye) => {
      if (predators.indexOf(eye) >= getDifficultySettings().predatorCount) return;
      const intensity = getPredatorIntensity(eye);
      const active = intensity > 0.02;
      const phasedLevel = state.levelIndex >= 2 && state.levelIndex <= 4;
      const start = Math.max(0, eye.progress - 0.045);
      const end = Math.min(1, eye.progress + 0.045);
      context.save();
      context.beginPath();
      for (let step = 0; step <= 16; step += 1) {
        const progress = start + (end - start) * step / 16;
        const point = pointOnPath(progress, width, height);
        if (step === 0) context.moveTo(point.x, point.y);
        else context.lineTo(point.x, point.y);
      }
      context.strokeStyle = active ? eye.color : "#77c98b";
      context.globalAlpha = phasedLevel
        ? 0.07 + intensity * (0.32 + (state.reducedMotion ? 0 : (Math.sin(time * 0.006) + 1) * 0.07))
        : active ? 0.34 + (state.reducedMotion ? 0 : (Math.sin(time * 0.006) + 1) * 0.08) : 0.11;
      context.lineWidth = Math.max(16, width * 0.024);
      context.lineCap = "round";
      context.shadowBlur = active ? 18 : 5;
      context.shadowColor = eye.color;
      context.stroke();
      context.globalAlpha = phasedLevel ? 0.15 + intensity * 0.7 : active ? 0.85 : 0.35;
      context.lineWidth = 1.3;
      context.setLineDash(active ? [4, 5] : [2, 7]);
      context.lineDashOffset = state.reducedMotion ? 0 : -time * 0.018;
      context.stroke();
      context.restore();
    });
  }

  function drawMovingObstacles(width, height, time) {
    if (state.levelIndex < 2 || state.levelIndex > 4) return;
    const obstacles = getLevelObstacles();
    obstacles.forEach((obstacle, index) => {
      const progress = movingObstacleProgress(obstacle);
      const point = pointOnPath(progress, width, height);
      const pulse = state.reducedMotion ? 0 : Math.sin(time * 0.006 + index) * 2;
      const rotation = state.reducedMotion ? 0 : time * (index % 2 ? -0.0012 : 0.0012);
      const start = Math.max(0, progress - 0.035);
      const end = Math.min(1, progress + 0.035);
      context.save();
      context.beginPath();
      for (let step = 0; step <= 10; step += 1) {
        const pathPoint = pointOnPath(start + (end - start) * step / 10, width, height);
        if (step === 0) context.moveTo(pathPoint.x, pathPoint.y);
        else context.lineTo(pathPoint.x, pathPoint.y);
      }
      context.strokeStyle = obstacle.color;
      context.globalAlpha = 0.16;
      context.lineWidth = Math.max(18, width * 0.026);
      context.lineCap = "round";
      context.shadowBlur = 12;
      context.shadowColor = obstacle.color;
      context.stroke();
      context.translate(point.x, point.y);
      context.rotate(rotation);
      context.globalAlpha = 0.88;
      context.strokeStyle = obstacle.color;
      context.fillStyle = "rgba(12, 21, 28, 0.94)";
      context.lineWidth = 1.5;
      context.shadowBlur = 14;
      context.shadowColor = obstacle.color;
      context.beginPath();
      context.arc(0, 0, 9 + pulse, 0, Math.PI * 2);
      context.fill();
      context.stroke();
      context.shadowBlur = 0;
      for (let thorn = 0; thorn < 6; thorn += 1) {
        const angle = thorn * Math.PI / 3;
        context.beginPath();
        context.moveTo(Math.cos(angle) * 7, Math.sin(angle) * 7);
        context.lineTo(Math.cos(angle) * 16, Math.sin(angle) * 16);
        context.stroke();
        context.beginPath();
        context.arc(Math.cos(angle) * 16, Math.sin(angle) * 16, 1.7, 0, Math.PI * 2);
        context.fillStyle = obstacle.color;
        context.fill();
      }
      context.restore();
    });
  }

  function drawPredator(eye, width, height, time, index) {
    if (index >= getDifficultySettings().predatorCount) return;
    const point = pointOnPath(eye.progress, width, height);
    const x = point.x;
    const y = point.y;
    const intensity = getPredatorIntensity(eye);
    const active = intensity >= 0.72;
    const phasedLevel = state.levelIndex >= 2 && state.levelIndex <= 4;
    const color = intensity > 0.15 ? eye.color : "#718d79";
    const blinkPhase = (time * 0.00072 + index * 0.41) % 4.6;
    const blinkWave = state.reducedMotion ? 0 : Math.max(0, 1 - Math.abs(blinkPhase - 4.2) / 0.28);
    const blink = 1 - (0.5 - Math.cos(blinkWave * Math.PI) * 0.5) * 0.88;
    context.save();
    context.translate(x, y);
    context.globalAlpha = phasedLevel ? 0.09 + intensity * 0.86 : active ? 0.9 : 0.48;
    context.strokeStyle = "rgba(35, 91, 56, 0.9)";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(-26, -16);
    context.bezierCurveTo(-16, -24, 6, 21, 25, 13);
    context.stroke();
    drawLeaf(-20, -14, -1, 8, "#4e9f63", 0.55);
    drawLeaf(20, 12, 1, 9, "#3c8758", 0.62);
    drawLeaf(2, -20, -1, 7, "#63b879", 0.48);
    context.beginPath();
    context.arc(0, 0, 28 + (active && !state.reducedMotion ? Math.sin(time * 0.005) * 2 : 0), 0, Math.PI * 2);
    context.strokeStyle = color;
    context.globalAlpha = phasedLevel ? 0.04 + intensity * 0.22 : active ? 0.22 : 0.06;
    context.lineWidth = 1;
    context.setLineDash([3, 5]);
    context.stroke();
    context.setLineDash([]);
    context.globalAlpha = phasedLevel ? 0.08 + intensity * 0.82 : active ? 0.9 : 0.55;
    const eyeGradient = context.createRadialGradient(-4, -4, 1, 0, 0, 23 * eye.scale);
    eyeGradient.addColorStop(0, active ? eye.color : "#52675a");
    eyeGradient.addColorStop(1, "rgba(3, 18, 15, 0.97)");
    context.fillStyle = eyeGradient;
    context.shadowBlur = active ? 18 : 5;
    context.shadowColor = color;
    context.beginPath();
    context.ellipse(0, 0, 19 * eye.scale, 10 * eye.scale * blink, 0, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = color;
    context.lineWidth = 1;
    context.stroke();
    context.beginPath();
    context.ellipse(1, 0, 3.2 * eye.scale, 5 * eye.scale * blink, 0, 0, Math.PI * 2);
    context.fillStyle = active ? "#f5ffd9" : "#899b8d";
    context.shadowBlur = active ? 9 : 0;
    context.shadowColor = color;
    context.fill();
    context.beginPath();
    context.arc(1.5, 0, 1.6 * eye.scale * blink, 0, Math.PI * 2);
    context.fillStyle = "#14281d";
    context.fill();
    if (active) {
      for (let particle = 0; particle < 3; particle += 1) {
        const angle = (state.reducedMotion ? 0 : time * 0.0012) + particle * Math.PI * 2 / 3 + index;
        const radius = 24 + (state.reducedMotion ? 0 : Math.sin(time * 0.003 + particle) * 2);
        context.beginPath();
        context.arc(Math.cos(angle) * radius, Math.sin(angle) * radius * 0.55, 1.5, 0, Math.PI * 2);
        context.fillStyle = color;
        context.globalAlpha = 0.75;
        context.shadowBlur = 8;
        context.shadowColor = color;
        context.fill();
      }
    }
    context.restore();
  }

  function getTideColor() {
    const blend = state.tideBlend;
    const ebb = [102, 228, 238];
    const flood = [189, 131, 255];
    const channels = ebb.map((channel, index) => Math.round(channel + (flood[index] - channel) * blend));
    return `rgb(${channels.join(", ")})`;
  }

  function drawTide(width, height) {
    const isEbb = state.tide === "EBB";
    const color = getTideColor();
    const direction = isEbb ? 1 : -1;
    context.save();
    context.globalAlpha = 0.78;
    context.strokeStyle = color;
    context.fillStyle = color;
    context.lineWidth = 1.5;
    const x = width * 0.06;
    const y = height * 0.13;
    context.beginPath();
    context.moveTo(x + (direction > 0 ? 0 : 13), y + 6);
    context.lineTo(x + (direction > 0 ? 13 : 0), y + 6);
    context.stroke();
    context.beginPath();
    const tipX = x + (direction > 0 ? 13 : 0);
    context.moveTo(tipX + (direction > 0 ? -4 : 4), y + 2);
    context.lineTo(tipX, y + 6);
    context.lineTo(tipX + (direction > 0 ? -4 : 4), y + 10);
    context.stroke();
    context.font = "500 8px 'DM Mono', monospace";
    context.textAlign = "left";
    context.fillText(isEbb ? "EBB CURRENT" : "FLOOD CURRENT", x + 19, y + 9);
    context.restore();
  }

  function drawCurrentArrows(width, height) {
    const direction = state.tide === "EBB" ? 1 : -1;
    const color = getTideColor();
    const arrowProgresses = state.levelIndex === 1 ? [0.12, 0.3, 0.48, 0.68, 0.88] : [0.2, 0.5, 0.8];
    arrowProgresses.forEach((progress) => {
      const before = pointOnPath(Math.max(0, progress - direction * 0.006), width, height);
      const after = pointOnPath(Math.min(0.99999, progress + direction * 0.006), width, height);
      const point = pointOnPath(progress, width, height);
      const angle = Math.atan2(after.y - before.y, after.x - before.x);
      context.save();
      context.translate(point.x, point.y);
      context.rotate(angle);
      context.beginPath();
      context.moveTo(7, 0);
      context.lineTo(-4, -4);
      context.lineTo(-2, 0);
      context.lineTo(-4, 4);
      context.closePath();
      context.fillStyle = color;
      context.globalAlpha = 0.78;
      context.shadowBlur = 9;
      context.shadowColor = color;
      context.fill();
      context.restore();
    });
  }

  const tidalFieldGates = [
    { progress: 0.12, node: 0 },
    { progress: 0.37, node: 1 },
    { progress: 0.62, node: 2 },
    { progress: 0.87, node: 3 }
  ];

  function drawTidalFieldGates(width, height, time) {
    if (state.levelIndex !== 1) return;
    tidalFieldGates.forEach((gate, index) => {
      const point = pointOnPath(gate.progress, width, height);
      const active = index === state.fieldGateIndex;
      const cleared = index < state.fieldGateIndex;
      const color = colors[gate.node];
      const pulse = active && !state.reducedMotion ? Math.sin(time * 0.006) * 2 : 0;
      context.save();
      context.globalAlpha = active ? 0.95 : cleared ? 0.38 : 0.62;
      context.strokeStyle = color;
      context.fillStyle = color;
      context.lineWidth = active ? 1.8 : 1;
      context.setLineDash(active ? [3, 3] : []);
      context.shadowBlur = active ? 14 : 5;
      context.shadowColor = color;
      context.beginPath();
      context.arc(point.x, point.y, 11 + pulse, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
      context.beginPath();
      context.arc(point.x, point.y, 3.5, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
      context.font = "600 7px 'DM Mono', monospace";
      context.textAlign = "center";
      context.fillText(`${nodes[gate.node].name.toUpperCase()} FIELD`, point.x, point.y - 16);
      context.restore();
    });
  }

  function drawMazeBranches(width, height, time) {
    const masterLevel = state.levelIndex === 4;
    if (state.levelIndex !== 3 && !masterLevel) return;
    const gates = masterLevel ? masterGates : mazeGates;
    const gateIndex = masterLevel ? state.masterGateIndex : state.mazeGateIndex;
    const gateLocked = masterLevel ? state.masterGateLocked : state.mazeWrongPath;
    const gateFlashAt = masterLevel ? state.masterGateFlashAt : state.mazeGateFlashAt;
    gates.forEach((gate, index) => {
      const start = pointOnPath(gate.progress, width, height);
      const endX = Math.min(width * 0.94, start.x + width * 0.105);
      const endY = Math.max(height * 0.1, Math.min(height * 0.9, start.y + gate.branch * height * 0.2));
      const color = colors[gate.node];
      context.save();
      context.beginPath();
      context.moveTo(start.x, start.y);
      context.bezierCurveTo(
        start.x + width * 0.035, start.y + gate.branch * height * 0.025,
        start.x + width * 0.065, endY,
        endX, endY
      );
      context.strokeStyle = "rgba(4, 13, 27, 0.9)";
      context.lineWidth = Math.max(15, width * 0.024);
      context.lineCap = "round";
      context.stroke();
      context.setLineDash([5, 6]);
      context.lineDashOffset = state.reducedMotion ? 0 : -time * 0.018;
      context.strokeStyle = "rgba(255, 104, 132, 0.58)";
      context.lineWidth = 2;
      context.shadowBlur = 9;
      context.shadowColor = "#ff6884";
      context.stroke();
      context.setLineDash([]);

      context.globalAlpha = 0.86;
      context.beginPath();
      context.arc(endX, endY, 8, 0, Math.PI * 2);
      context.strokeStyle = "#ff6884";
      context.lineWidth = 1.6;
      context.stroke();
      context.beginPath();
      context.moveTo(endX - 3, endY - 3);
      context.lineTo(endX + 3, endY + 3);
      context.moveTo(endX + 3, endY - 3);
      context.lineTo(endX - 3, endY + 3);
      context.stroke();
      context.font = "600 7px 'DM Mono', monospace";
      context.textAlign = "center";
      context.fillStyle = "#ff9aaa";
      context.fillText("DEAD END", endX, endY + (gate.branch < 0 ? -13 : 17));

      const pulse = state.reducedMotion ? 0 : Math.sin(time * 0.005 + index) * 2;
      const active = index === gateIndex;
      const cleared = index < gateIndex;
      const justOpened = cleared && index === gateIndex - 1 && time - gateFlashAt < 700;
      const gatePoint = pointOnPath(gate.progress, width, height);
      const before = pointOnPath(Math.max(0, gate.progress - 0.004), width, height);
      const after = pointOnPath(Math.min(0.99999, gate.progress + 0.004), width, height);
      const angle = Math.atan2(after.y - before.y, after.x - before.x) + Math.PI / 2;
      context.translate(gatePoint.x, gatePoint.y);
      context.rotate(angle);
      context.globalAlpha = cleared ? 0.55 : 0.95;
      context.strokeStyle = cleared ? "#b9ffd9" : color;
      context.fillStyle = cleared ? "#b9ffd9" : color;
      context.lineWidth = active ? 2 : 1.2;
      context.shadowBlur = active ? 15 : 7;
      context.shadowColor = context.strokeStyle;
      context.beginPath();
      context.arc(0, 0, 12 + (active ? pulse : 0), 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.moveTo(-8, -5);
      context.lineTo(8, -5);
      context.moveTo(-8, 0);
      context.lineTo(8, 0);
      context.moveTo(-8, 5);
      context.lineTo(8, 5);
      context.stroke();
      context.rotate(-angle);
      context.shadowBlur = 0;
      context.font = "600 7px 'DM Mono', monospace";
      context.textAlign = "center";
      context.fillStyle = cleared ? "#c9ffe0" : color;
      context.fillText(cleared ? "OPEN" : masterLevel
        ? `${nodes[gate.node].name.toUpperCase()} · ${gate.tide}`
        : `${nodes[gate.node].name.toUpperCase()} GATE`, 0, -19);
      if (active && state.selectedNode === gate.node && (!masterLevel || state.tide === gate.tide)) {
        context.globalAlpha = 0.92;
        context.fillStyle = "#efffda";
        context.fillText(masterLevel ? "NODE + TIDE ALIGNED" : "FIELD ALIGNED", 0, 22);
      } else if (masterLevel && active && state.selectedNode === gate.node) {
        context.globalAlpha = 0.92;
        context.fillStyle = "#ffe493";
        context.fillText(`WAIT FOR ${gate.tide}`, 0, 22);
      }
      if (active && gateLocked) {
        context.globalAlpha = 1;
        context.fillStyle = "#ff8296";
        context.fillText(masterLevel
          ? state.masterGateLockReason === "tide" ? `WAIT FOR ${gate.tide}` : `USE ${nodes[gate.node].name.toUpperCase()}`
          : `USE ${nodes[gate.node].name.toUpperCase()}`, 0, 31);
      }
      context.restore();

      if (justOpened) {
        const progress = (time - gateFlashAt) / 700;
        context.save();
        context.globalAlpha = 1 - progress;
        context.strokeStyle = color;
        context.lineWidth = 2;
        context.shadowBlur = 16;
        context.shadowColor = color;
        context.beginPath();
        context.arc(gatePoint.x, gatePoint.y, 13 + progress * 35, 0, Math.PI * 2);
        context.stroke();
        context.restore();
      }
    });
  }

  function drawChameleon(x, y, direction, time, scale) {
    const bob = state.reducedMotion ? 0 : Math.sin(time * 0.004) * 2;
    const blink = Math.sin(time * 0.0011 + 1.4) > 0.985 ? 0.16 : 1;
    context.save();
    context.translate(x, y + bob);
    context.scale(direction * scale, scale);
    context.lineCap = "round";
    context.lineJoin = "round";

    const tailGradient = context.createLinearGradient(-34, -13, -7, 4);
    tailGradient.addColorStop(0, "#c796ff");
    tailGradient.addColorStop(0.55, "#66e4ee");
    tailGradient.addColorStop(1, "#9af4c5");
    context.beginPath();
    context.moveTo(-8, 3);
    context.bezierCurveTo(-22, 3, -29, -7, -34, -12);
    context.bezierCurveTo(-41, -20, -32, -25, -27, -20);
    context.bezierCurveTo(-23, -15, -29, -12, -32, -16);
    context.strokeStyle = tailGradient;
    context.lineWidth = 4 * scale;
    context.shadowBlur = 12;
    context.shadowColor = "#66e4ee";
    context.stroke();
    context.shadowBlur = 0;

    context.strokeStyle = "#69d990";
    context.lineWidth = 3 * scale;
    [[-9, 8, -14, 15, -18, 14], [6, 8, 10, 15, 15, 14]].forEach((leg) => {
      context.beginPath();
      context.moveTo(leg[0], leg[1]);
      context.quadraticCurveTo(leg[2], leg[3], leg[4], leg[5]);
      context.stroke();
    });

    const bodyGradient = context.createLinearGradient(-16, -12, 17, 12);
    bodyGradient.addColorStop(0, "#48c978");
    bodyGradient.addColorStop(0.58, "#76e5a1");
    bodyGradient.addColorStop(1, "#66e4ee");
    context.beginPath();
    context.ellipse(0, 2, 17, 11, -0.08, 0, Math.PI * 2);
    context.fillStyle = bodyGradient;
    context.shadowBlur = 15;
    context.shadowColor = "rgba(91, 238, 170, 0.68)";
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = "rgba(199, 150, 255, 0.82)";
    context.lineWidth = 1.5;
    context.beginPath();
    context.ellipse(0, 2, 17, 11, -0.08, Math.PI * 1.08, Math.PI * 1.78);
    context.stroke();

    const headGradient = context.createLinearGradient(8, -15, 24, 3);
    headGradient.addColorStop(0, "#91f3a5");
    headGradient.addColorStop(1, "#58d6c6");
    context.beginPath();
    context.ellipse(15, -5, 10, 8, -0.12, 0, Math.PI * 2);
    context.fillStyle = headGradient;
    context.fill();
    context.beginPath();
    context.ellipse(15, -11, 5.2, 5.5 * blink, 0, 0, Math.PI * 2);
    context.fillStyle = "#f4fff1";
    context.fill();
    context.beginPath();
    context.arc(17, -11, 2.4 * blink, 0, Math.PI * 2);
    context.fillStyle = "#17352d";
    context.fill();
    context.beginPath();
    context.arc(17.7, -12, 0.9, 0, Math.PI * 2);
    context.fillStyle = "#fff";
    context.fill();
    context.beginPath();
    context.arc(23, -3, 1.5, 0, Math.PI * 2);
    context.fillStyle = "#c796ff";
    context.fill();
    context.restore();
  }

  function drawIon(width, height, time) {
    const point = ionPoint(width, height);
    const color = state.selectedNode >= 0 ? colors[state.selectedNode] : "#c5ffcf";
    const speed = Math.abs(state.ionVelocity);
    const trailLength = 0.012 + Math.min(0.035, speed * 0.42);
    const pulse = state.reducedMotion ? 0 : Math.sin(time * 0.007) * 2;
    context.save();
    context.beginPath();
    for (let index = 0; index <= 6; index += 1) {
      const progress = Math.max(0, Math.min(1, state.ionProgress - state.facing * trailLength * (1 - index / 6)));
      const trailPoint = pointOnPath(progress, width, height);
      if (index === 0) context.moveTo(trailPoint.x, trailPoint.y);
      else context.lineTo(trailPoint.x, trailPoint.y);
    }
    context.strokeStyle = color;
    context.globalAlpha = 0.18 + Math.min(0.45, speed * 5);
    context.lineWidth = 2 + Math.min(3, speed * 30);
    context.lineCap = "round";
    context.shadowBlur = 12;
    context.shadowColor = color;
    context.stroke();
    context.globalAlpha = 1;
    context.beginPath();
    context.arc(point.x, point.y, 15 + pulse, 0, Math.PI * 2);
    context.fillStyle = color;
    context.globalAlpha = 0.13;
    context.shadowBlur = 24;
    context.shadowColor = color;
    context.fill();
    context.globalAlpha = 0.42;
    context.beginPath();
    context.arc(point.x, point.y, 9 + pulse * 0.35, 0, Math.PI * 2);
    context.strokeStyle = color;
    context.lineWidth = 1;
    context.stroke();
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

    const chameleonX = state.chameleonInitialized
      ? state.chameleonX * width
      : point.x - state.facing * 28;
    const chameleonY = state.chameleonInitialized
      ? state.chameleonY * height
      : point.y + 22;
    drawChameleon(chameleonX, chameleonY, state.facing, time, Math.max(0.72, Math.min(1, width / 850)));
  }

  function drawCollisionEffect(width, height, time) {
    const effect = state.collisionEffect;
    if (!effect) return;
    const duration = state.reducedMotion ? 500 : 1050;
    const progress = (time - effect.startedAt) / duration;
    if (progress >= 1) {
      state.collisionEffect = null;
      return;
    }

    const x = effect.x * width;
    const y = effect.y * height;
    const fade = 1 - Math.max(0, progress);
    const radius = 14 + Math.max(0, progress) * 58;
    context.save();
    context.globalAlpha = fade;
    const glow = context.createRadialGradient(x, y, 1, x, y, radius);
    glow.addColorStop(0, "rgba(255, 91, 117, 0.62)");
    glow.addColorStop(0.45, "rgba(255, 91, 117, 0.18)");
    glow.addColorStop(1, "rgba(255, 91, 117, 0)");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#ff7188";
    context.lineWidth = 2;
    context.shadowBlur = 18;
    context.shadowColor = "#ff526f";
    context.beginPath();
    context.arc(x, y, radius * 0.72, 0, Math.PI * 2);
    context.stroke();
    context.restore();
  }

  function drawIonTarget(width, height, time) {
    if (state.ionTarget === null) return;
    const point = pointOnPath(state.ionTarget, width, height);
    const x = point.x;
    const y = point.y;
    const pulse = state.reducedMotion ? 0 : Math.sin(time * 0.006) * 2;
    context.save();
    context.strokeStyle = "rgba(199, 150, 255, 0.9)";
    context.lineWidth = 1.5;
    context.shadowBlur = 12;
    context.shadowColor = "#c796ff";
    context.beginPath();
    context.arc(x, y, 8 + pulse, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.moveTo(x - 13, y);
    context.lineTo(x - 5, y);
    context.moveTo(x + 5, y);
    context.lineTo(x + 13, y);
    context.moveTo(x, y - 13);
    context.lineTo(x, y - 5);
    context.moveTo(x, y + 5);
    context.lineTo(x, y + 13);
    context.stroke();
    context.restore();
  }

  function drawScene(timestamp = 0) {
    if (!canvas || !context) return;
    const { width, height } = sceneSize();
    if (!width || !height) return;
    context.clearRect(0, 0, width, height);
    drawBackground(width, height, timestamp);
    drawEnergyTube(width, height, timestamp);
    drawMazeBranches(width, height, timestamp);
    drawObstacleZones(width, height, timestamp);
    drawMovingObstacles(width, height, timestamp);
    drawTidalFieldGates(width, height, timestamp);
    drawNodeConnections(width, height, timestamp);
    drawTubeParticles(width, height, timestamp);
    drawCurrentArrows(width, height);
    drawTide(width, height);
    drawStart(width, height);
    drawDestination(width, height, timestamp);
    nodes.forEach((node, index) => drawNode(node, index, width, height, timestamp));
    predators.forEach((eye, index) => drawPredator(eye, width, height, timestamp, index));
    drawIonTarget(width, height, timestamp);
    drawIon(width, height, timestamp);
    drawCollisionEffect(width, height, timestamp);
  }

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
    const remaining = Math.floor(seconds % 60).toString().padStart(2, "0");
    return `${minutes}:${remaining}`;
  }

  function updateLevelHud() {
    levelNumber.textContent = (state.levelIndex + 1).toString().padStart(2, "0");
    levelTitle.textContent = levels[state.levelIndex];
    chapterNumber.textContent = (state.levelIndex + 1).toString().padStart(2, "0");
    sceneSector.textContent = state.levelIndex === 1 ? "02-T"
      : state.levelIndex === 2 ? "03-P"
        : state.levelIndex === 3 ? "04-M"
          : state.levelIndex === 4 ? "05-Q"
          : `${(state.levelIndex + 1).toString().padStart(2, "0")}-A`;
    levelHint.innerHTML = state.levelIndex === 1
      ? '<span aria-hidden="true">✧</span> Tidal gates require matching fields · watch the faster current'
      : state.levelIndex === 2
        ? '<span aria-hidden="true">✧</span> Tune fields with 1–4 · reverse and time your passage past thorn pods'
        : state.levelIndex === 3
          ? '<span aria-hidden="true">✧</span> Match the glowing gate with 1–4 · avoid the red dead ends'
            : state.levelIndex === 4
              ? '<span aria-hidden="true">✧</span> Align each colour gate and tide · earn bonus points by passing safely'
          : '<span aria-hidden="true">✧</span> Click the tube or steer · switch colour fields with 1–4';
    levelItems.forEach((item, index) => {
      const completed = progression.completedLevels[index];
      const unlocked = progression.unlockedLevels[index];
      const current = index === state.levelIndex && !["level-complete", "completed"].includes(state.mode);
      item.classList.toggle("is-current", current);
      item.classList.toggle("is-complete", completed);
      item.classList.toggle("is-upcoming", !current && !completed);
      item.classList.toggle("is-locked", !unlocked);
      if (current) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
      item.querySelector(".level-state").textContent = completed ? "DONE" : current ? "NOW" : unlocked ? "OPEN" : "LOCKED";
    });
  }

  function updateHud() {
    pauseButton.hidden = state.mode !== "playing";
    scoreValue.textContent = state.score.toString().padStart(4, "0");
    bestScoreValue.textContent = `BEST ${state.bestScore.toString().padStart(4, "0")}`;
    timerValue.textContent = formatTime(Math.ceil(Math.max(0, state.levelTimeRemaining)));
    timerValue.setAttribute("aria-label", `${Math.ceil(Math.max(0, state.levelTimeRemaining))} seconds remaining`);
    timerCard.classList.toggle("is-warning", state.mode !== "ready" && state.mode !== "completed" && state.levelTimeRemaining <= 15);
    livesValue.textContent = state.lives.toString();
    livesCard.classList.toggle("is-warning", state.lives <= 1);
    const energy = Math.round(state.energy);
    energyValue.textContent = `${energy}%`;
    energyMeter.setAttribute("aria-valuenow", energy.toString());
    energyMeterFill.style.width = `${energy}%`;
    energyCard.classList.toggle("is-warning", state.energy <= 25);
    ionPositionValue.textContent = `PATH ${Math.round(state.ionProgress * 100).toString().padStart(2, "0")}%`;
    tideLabel.textContent = state.tide;
    tideArrow.textContent = state.tide === "EBB" ? "→" : "←";
    tideCountdownValue.textContent = formatTime(Math.ceil(Math.max(0, state.tideTimeRemaining) / 1000));
    tideCard.classList.toggle("is-warning", state.tideTimeRemaining <= 3000);
    dangerValue.textContent = state.mazeWrongPath ? "WRONG PATH"
      : state.masterGateLocked ? "GATE LOCKED" : state.dangerStatus;
    predatorCard.classList.toggle("is-warning", state.dangerStatus === "WARNING" || state.mazeWrongPath || state.masterGateLocked);
    predatorCard.classList.toggle("is-danger", state.dangerStatus === "COLLISION");
    predatorCard.classList.toggle("is-try-again", state.dangerStatus === "TRY AGAIN");
    const status = {
      ready: "Awaiting explorer",
      playing: state.dangerStatus,
      paused: "Expedition paused",
      failed: state.failureReason || "TRY AGAIN",
      "level-complete": "Level complete · continue when ready",
      completed: "Expedition complete"
    };
    const activeMasterGate = state.mode === "playing" && state.levelIndex === 4 && state.masterGateLocked
      ? masterGates[state.masterGateIndex]
      : null;
    statusValue.textContent = state.mode === "playing" && state.mazeWrongPath
      ? `Wrong path · match ${nodes[mazeGates[state.mazeGateIndex].node].name} field`
      : activeMasterGate
        ? state.masterGateLockReason === "tide"
          ? `Gate locked · wait for ${activeMasterGate.tide}`
          : `Gate locked · match ${nodes[activeMasterGate.node].name} field`
        : state.mode === "playing" && state.dangerStatus !== "WARNING"
          && performance.now() < state.movementFeedbackUntil
          ? "Ion responding"
          : status[state.mode];
  }

  function loadBestScore() {
    try {
      const storedScore = window.localStorage.getItem(bestScoreStorageKey);
      const score = storedScore === null ? 0 : Number(storedScore);
      if (!Number.isSafeInteger(score) || score < 0) {
        console.warn("Stored best score is invalid; starting with zero.");
        return 0;
      }
      return score;
    } catch (error) {
      state.bestScoreStorageAvailable = false;
      console.warn("Unable to read the best score from localStorage.", error);
      showToast("Best score storage is unavailable in this browser");
      return 0;
    }
  }

  function defaultProgression() {
    return {
      unlockedLevels: levels.map((_, index) => index === 0),
      completedLevels: levels.map(() => false),
      bestScores: levels.map(() => 0)
    };
  }

  function loadProgress() {
    try {
      const storedProgress = window.localStorage.getItem(progressStorageKey);
      if (storedProgress === null) return defaultProgression();

      const parsed = JSON.parse(storedProgress);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        console.warn("Saved level progression is invalid; starting with Level 1 unlocked.");
        return defaultProgression();
      }

      const storedCompletions = Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [];
      const completedLevels = [];
      let previousLevelCompleted = true;
      levels.forEach((_, index) => {
        const completed = storedCompletions[index] === true && previousLevelCompleted;
        completedLevels.push(completed);
        previousLevelCompleted = completed;
      });
      const storedScores = Array.isArray(parsed.bestScores) ? parsed.bestScores : [];
      const bestScores = levels.map((_, index) => {
        const score = storedScores[index];
        return Number.isSafeInteger(score) && score >= 0 ? score : 0;
      });

      return {
        unlockedLevels: levels.map((_, index) => index === 0 || completedLevels[index - 1]),
        completedLevels,
        bestScores
      };
    } catch (error) {
      state.progressStorageAvailable = false;
      console.warn("Unable to read saved level progression from localStorage.", error);
      showToast("Saved level progress is unavailable in this browser");
      return defaultProgression();
    }
  }

  function saveProgress() {
    if (!state.progressStorageAvailable) return;
    try {
      window.localStorage.setItem(progressStorageKey, JSON.stringify(progression));
    } catch (error) {
      state.progressStorageAvailable = false;
      console.warn("Unable to save level progression to localStorage.", error);
      showToast("Level progress could not be saved");
    }
  }

  function updateLevelSelectCards() {
    let completedCount = 0;
    let unlockedCount = 0;
    levelSelectCards.forEach((card, index) => {
      const unlocked = progression.unlockedLevels[index];
      const completed = progression.completedLevels[index];
      const bestScore = progression.bestScores[index];
      const stateLabel = completed ? "COMPLETED" : unlocked ? "UNLOCKED" : "LOCKED";
      const stateIcon = completed ? "✓" : unlocked ? "●" : "🔒";

      if (completed) completedCount += 1;
      if (unlocked) unlockedCount += 1;
      card.disabled = !unlocked;
      card.classList.toggle("is-locked", !unlocked);
      card.classList.toggle("is-unlocked", unlocked && !completed);
      card.classList.toggle("is-complete", completed);
      card.setAttribute("aria-label", `Level ${index + 1}, ${levels[index]}, ${stateLabel.toLowerCase()}, difficulty ${card.querySelector(".level-card-difficulty").textContent}, best score ${bestScore}.`);
      card.querySelector(".level-card-state-icon").textContent = stateIcon;
      card.querySelector(".level-card-state-label").textContent = stateLabel;
      card.querySelector(".level-card-best").textContent = `BEST ${bestScore.toString().padStart(4, "0")}`;
      card.title = unlocked
        ? `${completed ? "Replay" : "Play"} ${levels[index]}`
        : `Complete ${levels[index - 1]} to unlock this level`;
    });
    levelProgressSummary.textContent = `${completedCount} / ${levels.length} COMPLETE · ${unlockedCount} UNLOCKED`;
  }

  function recordLevelCompletion() {
    const levelIndex = state.levelIndex;
    const levelScore = Math.max(0, state.score - state.levelScoreStart);
    progression.completedLevels[levelIndex] = true;
    progression.unlockedLevels[levelIndex] = true;
    if (levelIndex + 1 < levels.length) progression.unlockedLevels[levelIndex + 1] = true;
    if (levelScore > progression.bestScores[levelIndex]) {
      progression.bestScores[levelIndex] = levelScore;
    }
    saveProgress();
    updateLevelSelectCards();
    updateLevelHud();
    updateHud();
    emitGameSignal("level-progress-saved", {
      level: levelIndex + 1,
      completed: progression.completedLevels[levelIndex],
      unlockedLevels: progression.unlockedLevels.map((unlocked) => unlocked),
      bestScore: progression.bestScores[levelIndex]
    });
    return levelScore;
  }

  function awardPoints(points, reason) {
    if (points <= 0) return;
    state.score += points;
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      if (state.bestScoreStorageAvailable) {
        try {
          window.localStorage.setItem(bestScoreStorageKey, state.bestScore.toString());
        } catch (error) {
          state.bestScoreStorageAvailable = false;
          console.warn("Unable to save the best score to localStorage.", error);
          showToast("Best score could not be saved");
        }
      }
    }
    updateHud();
    emitGameSignal("score-change", { score: state.score, points, reason });
  }

  function emitGameSignal(type, detail = {}) {
    window.dispatchEvent(new CustomEvent(`chameleon:${type}`, { detail }));
  }

  function syncNodeControls() {
    nodeButtons.forEach((button, index) => {
      const active = state.selectedNode === index;
      button.classList.toggle("is-selected", active);
      button.setAttribute("aria-pressed", String(active));
    });
    const activeNode = nodes[state.selectedNode];
    selectedField.classList.toggle("is-active", Boolean(activeNode));
    selectedFieldLabel.textContent = activeNode ? `${activeNode.name} energy active` : "No field selected";
    if (activeNode) {
      selectedField.style.setProperty("--field-color", colors[state.selectedNode]);
    } else {
      selectedField.style.removeProperty("--field-color");
    }
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(state.toastTimeout);
    state.toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 1800);
  }

  function loadAudioPreferences() {
    try {
      const saved = window.localStorage.getItem(audioPreferencesStorageKey);
      if (saved === null) return;
      const parsed = JSON.parse(saved);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        console.warn("Saved audio preferences are invalid; using default audio settings.");
        return;
      }

      ["masterVolume", "musicVolume", "effectsVolume"].forEach((key) => {
        if (typeof parsed[key] === "number" && Number.isFinite(parsed[key])) {
          audioPreferences[key] = Math.max(0, Math.min(1, parsed[key]));
        }
      });
      ["musicEnabled", "effectsEnabled", "muted"].forEach((key) => {
        if (typeof parsed[key] === "boolean") audioPreferences[key] = parsed[key];
      });
    } catch (error) {
      console.warn("Unable to load saved audio preferences.", error);
    }
  }

  function saveAudioPreferences() {
    try {
      window.localStorage.setItem(audioPreferencesStorageKey, JSON.stringify(audioPreferences));
    } catch (error) {
      if (!audioStorageWarningSent) {
        audioStorageWarningSent = true;
        console.warn("Unable to save audio preferences.", error);
        showToast("Audio settings could not be saved in this browser");
      }
    }
  }

  function reportAudioUnavailable(error) {
    if (error) console.warn("Web Audio could not be initialized.", error);
    if (audioUnavailableWarningSent) return;
    audioUnavailableWarningSent = true;
    showToast("Web Audio is unavailable · the game remains playable without sound");
  }

  function ensureAudioGraph() {
    if (audioGraph) return audioGraph;
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (typeof AudioContextConstructor !== "function") {
      reportAudioUnavailable();
      return null;
    }

    try {
      const audioContext = new AudioContextConstructor();
      const masterGain = audioContext.createGain();
      const musicGain = audioContext.createGain();
      const effectsGain = audioContext.createGain();
      musicGain.connect(masterGain);
      effectsGain.connect(masterGain);
      masterGain.connect(audioContext.destination);
      audioGraph = { context: audioContext, masterGain, musicGain, effectsGain };
      applyAudioMix();
      return audioGraph;
    } catch (error) {
      reportAudioUnavailable(error);
      return null;
    }
  }

  function setAudioParamSmoothly(parameter, value, audioContext) {
    const now = audioContext.currentTime;
    parameter.cancelScheduledValues(now);
    parameter.setTargetAtTime(value, now, 0.1);
  }

  function applyAudioMix() {
    if (!audioGraph) return;
    const { context: audioContext, masterGain, musicGain, effectsGain } = audioGraph;
    const masterVolume = audioPreferences.muted ? 0 : audioPreferences.masterVolume;
    const musicVolume = backgroundAudioActive && audioPreferences.musicEnabled
      ? audioPreferences.musicVolume
      : 0;
    const effectsVolume = audioPreferences.effectsEnabled ? audioPreferences.effectsVolume : 0;
    setAudioParamSmoothly(masterGain.gain, masterVolume, audioContext);
    setAudioParamSmoothly(musicGain.gain, musicVolume, audioContext);
    setAudioParamSmoothly(effectsGain.gain, effectsVolume, audioContext);
  }

  function resumeAudioContext() {
    if (!audioGraph || audioGraph.context.state === "running" || audioGraph.context.state === "closed") return;
    try {
      const resumeRequest = audioGraph.context.resume();
      if (resumeRequest && typeof resumeRequest.catch === "function") {
        resumeRequest.catch((error) => console.warn("Web Audio could not resume.", error));
      }
    } catch (error) {
      console.warn("Web Audio could not resume.", error);
    }
  }

  function startJungleAmbience() {
    if (!audioGraph || ambienceNodes) return;
    const { context: audioContext, musicGain } = audioGraph;
    const frameCount = Math.max(1, Math.floor(audioContext.sampleRate * 2));
    const buffer = audioContext.createBuffer(1, frameCount, audioContext.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < samples.length; index += 1) {
      samples[index] = (Math.random() * 2 - 1) * 0.7;
    }

    const source = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();
    const layerGain = audioContext.createGain();
    const sway = audioContext.createOscillator();
    const swayDepth = audioContext.createGain();
    source.buffer = buffer;
    source.loop = true;
    filter.type = "lowpass";
    filter.frequency.value = 980;
    filter.Q.value = 0.45;
    layerGain.gain.value = 0.11;
    sway.type = "sine";
    sway.frequency.value = 0.08;
    swayDepth.gain.value = 0.045;
    source.connect(filter);
    filter.connect(layerGain);
    layerGain.connect(musicGain);
    sway.connect(swayDepth);
    swayDepth.connect(layerGain.gain);
    source.start();
    sway.start();
    ambienceNodes = { source, sway, filter, gain: layerGain };
  }

  function stopJungleAmbience(immediate = false) {
    if (!ambienceNodes) return;
    const nodes = ambienceNodes;
    ambienceNodes = null;
    if (!immediate && audioGraph) setAudioParamSmoothly(nodes.gain.gain, 0, audioGraph.context);
    const stopNodes = () => {
      nodes.source.stop();
      nodes.sway.stop();
      nodes.source.disconnect();
      nodes.sway.disconnect();
      nodes.filter.disconnect();
      nodes.gain.disconnect();
    };
    if (immediate) stopNodes();
    else window.setTimeout(stopNodes, 180);
  }

  function playTone(destination, frequency, duration, waveform, volume, delay = 0, endFrequency = 0) {
    if (!audioGraph) return;
    const { context: audioContext } = audioGraph;
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    const start = audioContext.currentTime + delay;
    const end = start + duration;
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (endFrequency > 0) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, end);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + Math.min(0.025, duration * 0.25));
    envelope.gain.exponentialRampToValueAtTime(0.0001, end);
    oscillator.connect(envelope);
    envelope.connect(destination);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
    };
    oscillator.start(start);
    oscillator.stop(end + 0.025);
  }

  function playMusicStep() {
    if (!audioGraph || !backgroundAudioActive || !audioPreferences.musicEnabled || audioPreferences.muted) return;
    const melody = [392, 0, 523.25, 587.33, 440, 0, 659.25, 523.25, 392, 0, 587.33, 523.25, 440, 0, 392, 329.63];
    const bass = [130.81, 146.83, 110, 164.81];
    const note = melody[musicStep % melody.length];
    if (note) playTone(audioGraph.musicGain, note, 0.38, "sine", 0.075);
    if (musicStep % 4 === 0) {
      playTone(audioGraph.musicGain, bass[Math.floor(musicStep / 4) % bass.length], 0.72, "triangle", 0.045);
    }
    musicStep += 1;
  }

  function syncBackgroundAudio() {
    const shouldPlay = backgroundAudioActive
      && audioPreferences.musicEnabled
      && !audioPreferences.muted
      && audioPreferences.masterVolume > 0
      && audioPreferences.musicVolume > 0;
    if (!shouldPlay) {
      if (musicTimer) window.clearInterval(musicTimer);
      musicTimer = 0;
      stopJungleAmbience();
      applyAudioMix();
      return;
    }

    if (!ensureAudioGraph()) return;
    resumeAudioContext();
    startJungleAmbience();
    applyAudioMix();
    if (!musicTimer) {
      musicStep = 0;
      playMusicStep();
      musicTimer = window.setInterval(playMusicStep, 620);
    }
  }

  function setAudioPlayback(active) {
    backgroundAudioActive = active;
    syncBackgroundAudio();
  }

  function updateAudioControls() {
    const isMuted = audioPreferences.muted;
    soundButton.setAttribute("aria-pressed", String(isMuted));
    soundButton.setAttribute("aria-label", isMuted ? "Unmute audio" : "Mute audio");
    soundButton.title = isMuted ? "Unmute audio" : "Mute audio";
    soundButtonIcon.textContent = isMuted ? "×" : "♫";

    dialogContent.querySelectorAll("[data-audio-toggle]").forEach((button) => {
      const preference = button.dataset.audioToggle;
      const enabled = audioPreferences[preference];
      button.textContent = enabled ? "ON" : "OFF";
      button.setAttribute("aria-pressed", String(enabled));
    });
    dialogContent.querySelectorAll("[data-audio-volume]").forEach((slider) => {
      const channel = slider.dataset.audioVolume;
      const preference = `${channel}Volume`;
      const value = Math.round(audioPreferences[preference] * 100);
      slider.value = String(value);
      const output = dialogContent.querySelector(`[data-audio-output="${channel}"]`);
      if (output) output.textContent = `${value}%`;
    });
  }

  function setAudioVolume(channel, value) {
    const preference = `${channel}Volume`;
    if (!Object.prototype.hasOwnProperty.call(audioPreferences, preference) || !Number.isFinite(value)) return;
    audioPreferences[preference] = Math.max(0, Math.min(1, value));
    if (channel === "master" || channel === "music") syncBackgroundAudio();
    else applyAudioMix();
    saveAudioPreferences();
    updateAudioControls();
  }

  function toggleAudioPreference(preference) {
    if (preference !== "musicEnabled" && preference !== "effectsEnabled") return;
    audioPreferences[preference] = !audioPreferences[preference];
    if (preference === "musicEnabled") syncBackgroundAudio();
    else applyAudioMix();
    saveAudioPreferences();
    updateAudioControls();
  }

  function setAudioMuted(muted) {
    audioPreferences.muted = muted;
    syncBackgroundAudio();
    applyAudioMix();
    saveAudioPreferences();
    updateAudioControls();
  }

  function playSoundEffect(name, detail) {
    if (!audioPreferences.effectsEnabled || audioPreferences.effectsVolume <= 0 || audioPreferences.muted
      || audioPreferences.masterVolume <= 0) return;
    const now = performance.now();
    const cooldown = name === "warning" ? 1400 : name === "click" ? 45 : name === "movement" ? 100 : 0;
    const lastPlayed = recentAudioEffects.get(name);
    if (cooldown && lastPlayed !== undefined && now - lastPlayed < cooldown) return;
    recentAudioEffects.set(name, now);
    if (!ensureAudioGraph()) return;
    resumeAudioContext();

    const nodeFrequency = [440, 523.25, 659.25, 783.99][detail] || 523.25;
    const presets = {
      click: [[740, 0.045, 0, "sine", 0.075]],
      "level-select": [[523.25, 0.13, 0, "triangle", 0.12], [783.99, 0.17, 0.09, "sine", 0.1]],
      node: [[nodeFrequency, 0.15, 0, "sine", 0.14]],
      movement: [[329.63, 0.075, 0, "triangle", 0.06]],
      tide: detail === "FLOOD"
        ? [[587.33, 0.18, 0, "sine", 0.11], [392, 0.22, 0.13, "triangle", 0.09]]
        : [[392, 0.18, 0, "sine", 0.11], [587.33, 0.22, 0.13, "triangle", 0.09]],
      warning: [[740, 0.13, 0, "triangle", 0.09], [587.33, 0.17, 0.12, "sine", 0.08]],
      collision: [[329.63, 0.18, 0, "sawtooth", 0.12], [196, 0.24, 0.11, "triangle", 0.11], [110, 0.3, 0.25, "sine", 0.1]],
      energy: [[392, 0.13, 0, "triangle", 0.1], [261.63, 0.19, 0.12, "sine", 0.09]],
      "level-complete": [[523.25, 0.22, 0, "sine", 0.11], [659.25, 0.24, 0.13, "triangle", 0.1], [783.99, 0.32, 0.27, "sine", 0.09]],
      "game-over": [[392, 0.2, 0, "triangle", 0.11], [329.63, 0.22, 0.15, "triangle", 0.1], [261.63, 0.26, 0.31, "sine", 0.09], [196, 0.36, 0.5, "sine", 0.08]]
    };
    const tones = presets[name];
    if (!tones) return;
    tones.forEach(([frequency, duration, delay, waveform, volume]) => {
      playTone(audioGraph.effectsGain, frequency, duration, waveform, volume, delay);
    });
  }

  function disposeAudio() {
    backgroundAudioActive = false;
    if (musicTimer) window.clearInterval(musicTimer);
    musicTimer = 0;
    stopJungleAmbience(true);
    if (audioGraph && audioGraph.context.state !== "closed") {
      const closeRequest = audioGraph.context.close();
      if (closeRequest && typeof closeRequest.catch === "function") {
        closeRequest.catch((error) => console.warn("Web Audio did not close cleanly.", error));
      }
    }
  }

  function showLevelHint() {
    let hint = getDifficultySettings().hint;
    if (state.levelIndex === 1 && state.fieldGateIndex < tidalFieldGates.length) {
      hint = `Next gate: select the ${nodes[tidalFieldGates[state.fieldGateIndex].node].name} node. Release it after crossing to recharge.`;
    } else if (state.levelIndex === 3 && state.mazeGateIndex < mazeGates.length) {
      hint = `Next gate: select the ${nodes[mazeGates[state.mazeGateIndex].node].name} node before the marker.`;
    } else if (state.levelIndex === 4 && state.masterGateIndex < masterGates.length) {
      const gate = masterGates[state.masterGateIndex];
      hint = state.selectedNode === gate.node
        ? `Field aligned. Wait for the ${gate.tide} tide, then cross the gate.`
        : `Next gate: select ${nodes[gate.node].name} and cross during the ${gate.tide} tide.`;
    } else if (state.dangerStatus === "WARNING") {
      hint = "Danger is close. Reverse or pause your movement, then continue when the warning clears.";
    }
    showToast(`HINT · ${hint}`);
  }

  function setMode(mode) {
    state.mode = mode;
    setAudioPlayback(mode === "playing");
    if (mode === "playing") {
      startScreen.classList.add("is-hidden");
      canvas.setAttribute("aria-label", state.levelIndex === 4
        ? "Quadrupole Master, the final level. Match all four colour gates to their tide phases and avoid predator eyes and moving wardens."
        : state.levelIndex === 3
          ? "Chromatic Maze with four colour gates and red dead ends. Use W or D to advance, A or S to reverse, and 1 through 4 to match each gate."
        : "Jungle puzzle scene with a winding energy tube and timed predator eyes. Use W or D and the up or right arrows to advance; use A or S and the left or down arrows to reverse. Click a tube point to guide the ion.");
    } else if (mode === "ready" || mode === "level-complete") {
      startScreen.classList.remove("is-hidden");
      if (mode === "ready") canvas.setAttribute("aria-label", "Jungle puzzle scene. Press Play Game to begin.");
    }
    updateLevelHud();
    updateHud();
  }

  function startGame() {
    if (state.mode === "playing" || state.mode === "failed" || state.mode === "completed" || state.mode === "level-complete") return;
    state.lastTimestamp = performance.now();
    state.tideTimeRemaining = getTideDuration();
    state.tideWarningSecond = 0;
    state.tideBlend = state.tide === "EBB" ? 0 : 1;
    state.lastTick = state.lastTimestamp;
    setMode("playing");
    showToast(`${levels[state.levelIndex]} · expedition started`);
  }

  function playAgain() {
    startFreshExpedition(0);
    startGame();
    emitGameSignal("new-expedition");
  }

  function openLevelSelect() {
    if (state.mode === "playing" || levelSelectScreen.open) return;
    if (state.mode === "paused") {
      state.pauseAnimationTime = 0;
      setMode("ready");
      resetStartScreen();
    }
    updateLevelSelectCards();
    levelSelectScreen.showModal();
    const firstUnlockedCard = levelSelectCards.find((card) => !card.disabled);
    if (firstUnlockedCard) firstUnlockedCard.focus();
  }

  function selectLevel(levelIndex) {
    if (!Number.isInteger(levelIndex) || levelIndex < 0 || levelIndex >= levels.length) return;
    if (!progression.unlockedLevels[levelIndex]) {
      showToast("Complete the previous level to unlock this expedition");
      return;
    }
    if (state.mode === "playing" || state.mode === "paused") return;
    if (levelSelectScreen.open) levelSelectScreen.close();
    startFreshExpedition(levelIndex);
    playSoundEffect("level-select");
    showToast(`${levels[levelIndex]} selected · saved progress preserved`);
    emitGameSignal("level-select", { level: levelIndex + 1 });
  }

  function togglePause() {
    if (state.mode === "failed" || state.mode === "completed" || state.mode === "level-complete") return;
    if (state.mode === "ready") {
      startGame();
    } else if (state.mode === "playing") {
      state.keys.clear();
      state.pauseAnimationTime = state.lastFrame;
      setMode("paused");
      state.lastTimestamp = performance.now();
      showPauseScreen();
    } else {
      state.pauseAnimationTime = 0;
      setMode("playing");
      state.lastTimestamp = performance.now();
      showToast("Back to the trail");
    }
  }

  function activateNode(index) {
    if (index < 0 || index >= nodes.length) return;
    if (state.mode === "failed" || state.mode === "completed" || state.mode === "level-complete") return;
    if (state.mode === "ready") startGame();
    if (state.mode === "paused") return;
    if (state.selectedNode !== index && state.energy <= 0) {
      showToast("Field energy depleted · wait to recharge");
      return;
    }
    state.selectedNode = state.selectedNode === index ? -1 : index;
    syncNodeControls();
    playSoundEffect("node", index);
    showToast(state.selectedNode < 0 ? "Pigment field released" : `${nodes[index].name} field · ${state.tide.toLowerCase()} current`);
    emitGameSignal("field-change", { node: state.selectedNode < 0 ? null : nodes[state.selectedNode].name });
    drawScene(performance.now());
  }

  function openDialog(mode) {
    dialog.classList.toggle("is-settings", mode === "settings");
    if (mode === "settings") {
      dialogEyebrow.textContent = "EXPEDITION OPTIONS";
      dialogTitle.textContent = "Settings";
      dialogContent.innerHTML = `
        <div class="audio-settings" aria-label="Audio settings">
          <div class="setting-row">
            <div><strong>Original music + jungle ambience</strong><span>Soft synthesized score and filtered canopy sounds</span></div>
            <button class="toggle-button" data-audio-toggle="musicEnabled" type="button" aria-pressed="${audioPreferences.musicEnabled}">${audioPreferences.musicEnabled ? "ON" : "OFF"}</button>
          </div>
          <label class="audio-volume-row">
            <span class="audio-volume-heading"><strong>Master volume</strong><output data-audio-output="master">${Math.round(audioPreferences.masterVolume * 100)}%</output></span>
            <input type="range" min="0" max="100" step="1" value="${Math.round(audioPreferences.masterVolume * 100)}" data-audio-volume="master" aria-label="Master volume">
          </label>
          <label class="audio-volume-row">
            <span class="audio-volume-heading"><strong>Music and ambience</strong><output data-audio-output="music">${Math.round(audioPreferences.musicVolume * 100)}%</output></span>
            <input type="range" min="0" max="100" step="1" value="${Math.round(audioPreferences.musicVolume * 100)}" data-audio-volume="music" aria-label="Music and jungle ambience volume">
          </label>
          <div class="setting-row">
            <div><strong>Sound effects</strong><span>Controls, currents, hazards, and deliveries</span></div>
            <button class="toggle-button" data-audio-toggle="effectsEnabled" type="button" aria-pressed="${audioPreferences.effectsEnabled}">${audioPreferences.effectsEnabled ? "ON" : "OFF"}</button>
          </div>
          <label class="audio-volume-row">
            <span class="audio-volume-heading"><strong>Sound effects volume</strong><output data-audio-output="effects">${Math.round(audioPreferences.effectsVolume * 100)}%</output></span>
            <input type="range" min="0" max="100" step="1" value="${Math.round(audioPreferences.effectsVolume * 100)}" data-audio-volume="effects" aria-label="Sound effects volume">
          </label>
          <p class="audio-settings-note">Settings are saved automatically. Browser audio starts after your first interaction.</p>
        </div>
        <div class="setting-row">
          <div><strong>Reduced motion</strong><span>Soften ambient animation</span></div>
          <button class="toggle-button" id="motion-toggle" type="button" aria-pressed="${state.reducedMotion}">${state.reducedMotion ? "ON" : "OFF"}</button>
        </div>`;
      dialogAction.innerHTML = 'Done <span class="button-arrow" aria-hidden="true">→</span>';
      dialogContent.querySelectorAll("[data-audio-toggle]").forEach((button) => {
        button.addEventListener("click", () => toggleAudioPreference(button.dataset.audioToggle));
      });
      dialogContent.querySelectorAll("[data-audio-volume]").forEach((slider) => {
        slider.addEventListener("input", () => {
          setAudioVolume(slider.dataset.audioVolume, Number(slider.value) / 100);
        });
      });
      updateAudioControls();
      dialogContent.querySelector("#motion-toggle").addEventListener("click", (event) => {
        state.reducedMotion = !state.reducedMotion;
        const button = event.currentTarget;
        button.textContent = state.reducedMotion ? "ON" : "OFF";
        button.setAttribute("aria-pressed", String(state.reducedMotion));
        makeParticles(sceneSize().width, sceneSize().height);
        drawScene(performance.now());
      });
    } else if (mode === "credits") {
      dialogEyebrow.textContent = "FIELD CREDITS";
      dialogTitle.textContent = "CHAMELEON QUADRAPOLE";
      dialogContent.innerHTML = `
        <p>A five-level 2D physics puzzle through a living chromatic jungle.</p>
        <ul>
          <li>Game logic and interaction: Vanilla JavaScript.</li>
          <li>Interface and visual effects: HTML5, CSS3, and HTML5 Canvas.</li>
          <li>Original synthesized music, ambience, and sound effects: Web Audio API.</li>
          <li>Designed for play in a modern web browser, with no external game engine or audio library.</li>
        </ul>`;
      dialogAction.innerHTML = 'Back to expedition <span class="button-arrow" aria-hidden="true">→</span>';
    } else {
      dialogEyebrow.textContent = "FIELD GUIDE";
      dialogTitle.textContent = "How to play";
      dialogContent.innerHTML = `
        <p>Guide the ion safely through all five levels. Each level has its own timer, lives, current, and field-energy balance. Press <kbd>H</kbd> at any time for an optional level-specific hint.</p>
        <ul>
          <li>Use <kbd>W</kbd>/<kbd>D</kbd> or <kbd>↑</kbd>/<kbd>→</kbd> to advance and <kbd>A</kbd>/<kbd>S</kbd> or <kbd>←</kbd>/<kbd>↓</kbd> to reverse along the tube. Click a tube point to guide the ion there.</li>
          <li>Press <kbd>1</kbd>–<kbd>4</kbd> or click a node to shift its pigment field.</li>
          <li>Adjust master, music, and effects volume in Settings; use the sound icon to mute all audio.</li>
          <li>Earn points for each 10% of new route progress, a level-scaled safe-delivery bonus, and extra points for lives remaining. Your best score is saved in this browser.</li>
          <li>Node energy drains while selected and recharges while released; the rates are tuned to each level.</li>
          <li>Watch the predator indicator. Reverse or tune a node when an active eye guards the route.</li>
          <li>In Tidal Challenge, activate the matching colour node before crossing each numbered field gate.</li>
          <li>In Predator Forest, watch for eyes that appear in different rhythms and thorn pods that patrol the tube.</li>
          <li>In Chromatic Maze, match each numbered gate with its colour node; follow the lit route and avoid red dead ends.</li>
              <li>In Quadrupole Master, each gate also requires the indicated ebb or flood tide. Safely crossing a lit section earns a bonus.</li>
          <li>A collision or timeout costs one life. Press <kbd>SPACE</kbd> to pause or resume your expedition.</li>
        </ul>`;
      dialogAction.innerHTML = 'Understood <span class="button-arrow" aria-hidden="true">→</span>';
    }
    if (!dialog.open) dialog.showModal();
  }

  function resetLevelAttempt(resetScoreProgress) {
    state.elapsed = 0;
    state.levelTimeRemaining = getDifficultySettings().duration;
    state.timeWarningSent = false;
    state.energy = maximumEnergy;
    state.energyWarningSent = false;
    state.ionProgress = 0.01;
    state.ionVelocity = 0;
    state.ionTarget = null;
    state.chameleonInitialized = false;
    state.facing = 1;
    state.movementFeedbackUntil = 0;
    state.keys.clear();
    state.selectedNode = -1;
    state.fieldGateIndex = 0;
    state.lastGateHintAt = 0;
    state.mazeGateIndex = 0;
    state.mazeWrongPath = false;
    state.mazeGateFlashAt = 0;
    state.masterGateIndex = 0;
    state.masterGateLocked = false;
    state.masterGateLockReason = "";
    state.masterGateFlashAt = 0;
    state.tide = "EBB";
    state.tideTimeRemaining = getTideDuration();
    state.tideWarningSecond = 0;
    state.tideBlend = 0;
    state.dangerStatus = "SAFE";
    state.dangerObstacleIndex = -1;
    state.collisionEffect = null;
    state.retryReadyAt = 0;
    state.failureReason = null;
    state.failureMessage = "";
    state.completionRecorded = false;
    state.pauseAnimationTime = 0;
    if (resetScoreProgress) state.scoreCheckpoint = 0;
    state.lastTimestamp = performance.now();
    syncNodeControls();
  }

  function resetGame() {
    startFreshExpedition(0);
    showToast("Expedition reset · ready when you are");
  }

  function startFreshExpedition(levelIndex) {
    if (!Number.isInteger(levelIndex) || !progression.unlockedLevels[levelIndex]) return false;
    state.score = 0;
    state.levelIndex = levelIndex;
    state.levelScoreStart = 0;
    state.lives = getDifficultySettings().lives;
    resetLevelAttempt(true);
    makeParticles(sceneSize().width, sceneSize().height);
    resetStartScreen();
    setMode("ready");
    updateHud();
    drawScene(performance.now());
    return true;
  }

  function detectCollision(point, width, height) {
    const ionRadius = 5;
    if (point.x < ionRadius || point.y < ionRadius || point.x > width - ionRadius || point.y > height - ionRadius) {
      return { type: "boundary" };
    }

    const nearestPath = nearestPathPoint(point.x, point.y, width, height);
    const tubeRadius = Math.max(14, width * 0.02);
    if (nearestPath.distance > tubeRadius) {
      return { type: "tube" };
    }

    for (const eye of predators) {
      if (!isPredatorActive(eye)) continue;
      const predatorPoint = pointOnPath(eye.progress, width, height);
      if (Math.hypot(point.x - predatorPoint.x, point.y - predatorPoint.y) <= eye.collisionRadius + ionRadius) {
        return { type: "predator", eye };
      }
    }
    if (state.levelIndex >= 2 && state.levelIndex <= 4) {
      for (const obstacle of getLevelObstacles()) {
        const obstaclePoint = pointOnPath(movingObstacleProgress(obstacle), width, height);
        if (Math.hypot(point.x - obstaclePoint.x, point.y - obstaclePoint.y) <= 14 + ionRadius) {
          return {
            type: state.levelIndex === 2 ? "thorn" : state.levelIndex === 3 ? "maze-obstacle" : "master-obstacle",
            obstacle
          };
        }
      }
    }
    return null;
  }

  function updatePredatorAwareness(point, width, height) {
    let nearestIndex = -1;
    let nearestDistance = Infinity;
    let activeDanger = false;
    let nearestName = "";
    let nearestIsMovingObstacle = false;
    predators.forEach((eye, index) => {
      if (index >= getDifficultySettings().predatorCount) return;
      const distance = Math.abs(state.ionProgress - eye.progress);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
        nearestName = eye.name;
        nearestIsMovingObstacle = false;
      }
      if (isPredatorActive(eye)) {
        const eyePoint = pointOnPath(eye.progress, width, height);
        if (Math.hypot(point.x - eyePoint.x, point.y - eyePoint.y) <= eye.dangerRadius) activeDanger = true;
      }
    });
    let movingObstacleWarning = false;
    if (state.levelIndex >= 2 && state.levelIndex <= 4) {
      getLevelObstacles().forEach((obstacle) => {
        const distance = Math.abs(state.ionProgress - movingObstacleProgress(obstacle));
        if (distance < 0.085) movingObstacleWarning = true;
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestName = obstacle.name;
          nearestIsMovingObstacle = true;
        }
      });
    }
    state.dangerObstacleIndex = nearestIndex;

    const nextStatus = activeDanger || movingObstacleWarning || nearestDistance < 0.11 ? "WARNING" : "SAFE";
    if (nextStatus === state.dangerStatus) return;
    state.dangerStatus = nextStatus;
    if (nextStatus === "WARNING") {
      playSoundEffect("warning");
      showToast(nearestIsMovingObstacle
        ? `${nearestName} crossing the route`
        : `Predator nearby · ${nearestName.replace(" eye", "")} eye ahead`);
      emitGameSignal("warning", { obstacle: nearestName });
    } else {
      emitGameSignal("safe");
    }
  }

  function showPauseScreen() {
    const settings = getDifficultySettings();
    startScreen.classList.remove("is-failure", "is-complete", "is-victory");
    startScreen.classList.add("is-paused");
    startScreen.classList.remove("is-hidden");
    startEyebrow.textContent = `PAUSED · LEVEL ${String(state.levelIndex + 1).padStart(2, "0")} · ${settings.difficulty}`;
    startTitle.textContent = "Expedition paused";
    startDescription.textContent = `${levels[state.levelIndex]} · ${formatTime(Math.ceil(state.levelTimeRemaining))} remaining · score ${state.score.toString().padStart(4, "0")}.`;
    startHint.innerHTML = "PRESS <kbd>SPACE</kbd> OR SELECT RESUME TO CONTINUE";
    playButton.hidden = true;
    resumeButton.hidden = false;
    retryButton.hidden = true;
    restartLevelButton.hidden = false;
    levelSelectButton.hidden = false;
    backHomeButton.hidden = true;
    howButton.hidden = true;
    resumeButton.focus();
  }

  function resetStartScreen() {
    startScreen.classList.remove("is-failure", "is-complete", "is-paused", "is-victory");
    const settings = getDifficultySettings();
    startEyebrow.textContent = `LEVEL ${String(state.levelIndex + 1).padStart(2, "0")} · ${settings.difficulty}`;
    startTitle.textContent = levels[state.levelIndex];
    startDescription.textContent = settings.description;
    startHint.innerHTML = state.levelIndex === 1
      ? "<kbd>1</kbd>–<kbd>4</kbd> MATCH EACH GATE · <kbd>H</kbd> OPTIONAL HINT"
      : state.levelIndex === 2
        ? "<kbd>W</kbd>/<kbd>D</kbd> ADVANCE · <kbd>A</kbd>/<kbd>S</kbd> REVERSE · <kbd>H</kbd> HINT"
        : state.levelIndex === 3
          ? "MATCH THE GLOWING GATE · <kbd>H</kbd> OPTIONAL HINT"
          : state.levelIndex === 4
            ? "MATCH THE FIELD · WATCH THE TIDE · <kbd>H</kbd> HINT"
            : "<kbd>W</kbd>/<kbd>D</kbd> STEER · CLICK TUBE TO GUIDE · <kbd>H</kbd> OPTIONAL HINT";
    playButton.hidden = false;
    playButtonLabel.textContent = `Begin Level ${state.levelIndex + 1}`;
    resumeButton.hidden = true;
    retryButton.hidden = true;
    retryButtonLabel.textContent = "Retry expedition";
    restartLevelButton.hidden = true;
    levelSelectButton.hidden = false;
    backHomeButton.hidden = true;
    howButton.hidden = false;
  }

  function triggerFailure(collision, point, width, height, timestamp) {
    if (state.mode === "failed") return;
    const obstacleMessage = collision.obstacle
      ? `${collision.obstacle.name} struck the ion.`
      : "A moving obstacle struck the ion.";
    const messages = {
      predator: "An active predator eye struck the ion.",
      thorn: obstacleMessage,
      "maze-obstacle": obstacleMessage,
      "master-obstacle": obstacleMessage,
      tube: "The ion drifted outside the energy tube.",
      boundary: "The ion reached the edge of the game area.",
      timeout: "The level timer reached zero."
    };
    const headlines = {
      predator: "Predator strike",
      thorn: "Thorn strike",
      "maze-obstacle": "Prism strike",
      "master-obstacle": "Warden strike",
      tube: "Path lost",
      boundary: "Boundary hit",
      timeout: "Time ran out"
    };
    state.mode = "failed";
    setAudioPlayback(false);
    if (collision.type !== "timeout") playSoundEffect("collision");
    state.dangerStatus = collision.type === "timeout" ? "SAFE" : "COLLISION";
    state.lives = Math.max(0, state.lives - 1);
    state.failureReason = collision.type === "timeout" ? "TIME UP" : "COLLISION";
    state.failureMessage = messages[collision.type];
    state.ionVelocity = 0;
    state.ionTarget = null;
    state.keys.clear();
    state.collisionEffect = collision.type === "timeout"
      ? null
      : { x: point.x / width, y: point.y / height, startedAt: timestamp };
    state.retryReadyAt = timestamp + 850;
    startScreen.classList.remove("is-complete", "is-paused", "is-victory");
    startScreen.classList.add("is-failure");
    startScreen.classList.remove("is-hidden");
    startEyebrow.textContent = collision.type === "timeout" ? "LEVEL TIMER EXPIRED" : "COLLISION DETECTED";
    startTitle.textContent = headlines[collision.type];
    startDescription.textContent = messages[collision.type];
    startHint.textContent = "RECOVERY INITIALIZING…";
    playButton.hidden = true;
    resumeButton.hidden = true;
    retryButton.hidden = true;
    restartLevelButton.hidden = true;
    levelSelectButton.hidden = true;
    backHomeButton.hidden = true;
    howButton.hidden = true;
    const failureLabel = collision.type === "timeout" ? "Time expired." : "Collision detected.";
    canvas.setAttribute("aria-label", `${failureLabel} ${messages[collision.type]} ${state.lives} lives remain.`);
    updateHud();
    showToast(`LIFE LOST · ${messages[collision.type]} ${state.lives} remaining`);
    emitGameSignal("life-lost", { lives: state.lives, cause: collision.type });
    emitGameSignal(collision.type === "timeout" ? "time-expired" : "collision", { type: collision.type });
  }

  function updateFailureState(timestamp) {
    if (state.mode !== "failed" || timestamp < state.retryReadyAt || state.failureReason === "TRY AGAIN" || state.failureReason === "OUT OF LIVES") return;
    if (state.lives > 0) {
      state.failureReason = "TRY AGAIN";
      startEyebrow.textContent = "LEVEL INTERRUPTED";
      startTitle.textContent = "Try again";
      startDescription.textContent = `${state.failureMessage} ${state.lives} ${state.lives === 1 ? "life" : "lives"} remain. Retry this level and try a new route.`;
      startHint.textContent = "PRESS R OR SELECT TRY AGAIN";
      retryButtonLabel.textContent = "TRY AGAIN";
    } else {
      state.failureReason = "OUT OF LIVES";
      startEyebrow.textContent = "GAME OVER";
      startTitle.textContent = "Out of lives";
      startDescription.textContent = `${state.failureMessage} No lives remain. Try again to restart this level with fresh lives.`;
      startHint.textContent = "RESTART THIS LEVEL OR RETURN HOME";
      retryButtonLabel.textContent = "TRY AGAIN";
      playSoundEffect("game-over");
    }
    retryButton.hidden = false;
    levelSelectButton.hidden = false;
    backHomeButton.hidden = false;
    retryButton.focus();
    const failureScreenLabel = state.lives === 0 ? "Game over" : "Level interrupted";
    canvas.setAttribute("aria-label", `${failureScreenLabel} in ${levels[state.levelIndex]}. Failure reason: ${state.failureMessage}`);
    updateHud();
    emitGameSignal("retry-ready");
  }

  function restartCurrentLevel() {
    if (state.mode !== "paused" && state.mode !== "failed") return;
    state.score = state.levelScoreStart;
    state.lives = getDifficultySettings().lives;
    resetLevelAttempt(true);
    resetStartScreen();
    setMode("ready");
    startGame();
    showToast(`${levels[state.levelIndex]} restarted`);
    emitGameSignal("level-restart", { level: state.levelIndex + 1 });
  }

  function retryGame() {
    if (state.mode === "level-complete") {
      const nextLevelIndex = state.levelIndex + 1;
      if (nextLevelIndex >= levels.length || !progression.unlockedLevels[nextLevelIndex]) return;
      state.levelIndex = nextLevelIndex;
      state.levelScoreStart = state.score;
      state.lives = getDifficultySettings().lives;
      resetLevelAttempt(true);
      makeParticles(sceneSize().width, sceneSize().height);
      resetStartScreen();
      setMode("ready");
      showToast(`${levels[state.levelIndex]} · level ${state.levelIndex + 1} ready`);
      emitGameSignal("level-start-ready", { level: state.levelIndex + 1 });
      return;
    }
    if (state.mode === "failed" && state.failureReason === "OUT OF LIVES") {
      restartCurrentLevel();
      return;
    }
    if (state.mode !== "failed" || state.failureReason !== "TRY AGAIN") return;
    resetLevelAttempt(false);
    resetStartScreen();
    setMode("ready");
    startGame();
    emitGameSignal("retry");
  }

  function getSteeringInput() {
    const forward = state.keys.has("d") || state.keys.has("w")
      || state.keys.has("arrowright") || state.keys.has("arrowup");
    const reverse = state.keys.has("a") || state.keys.has("s")
      || state.keys.has("arrowleft") || state.keys.has("arrowdown");
    const keyDirection = Number(forward) - Number(reverse);
    if (keyDirection) {
      state.ionTarget = null;
      return keyDirection;
    }

    if (state.ionTarget !== null) {
      const difference = state.ionTarget - state.ionProgress;
      if (Math.abs(difference) < 0.004) {
        state.ionProgress = state.ionTarget;
        state.ionTarget = null;
        state.ionVelocity = 0;
        return 0;
      }
      return Math.sign(difference) * Math.min(1, Math.abs(difference) / 0.08);
    }

    return 0;
  }

  function updateTide(delta) {
    state.tideTimeRemaining -= delta;
    const secondsRemaining = Math.ceil(Math.max(0, state.tideTimeRemaining) / 1000);
    if (secondsRemaining > 0 && secondsRemaining <= 3 && state.tideWarningSecond !== secondsRemaining) {
      state.tideWarningSecond = secondsRemaining;
      showToast(`Tide reversal in ${secondsRemaining}…`);
    }

    if (state.tideTimeRemaining <= 0) {
      state.tide = state.tide === "EBB" ? "FLOOD" : "EBB";
      state.tideTimeRemaining += getTideDuration();
      state.tideWarningSecond = 0;
      playSoundEffect("tide", state.tide);
      showToast(`${state.tide} current · direction reversed`);
      emitGameSignal("tide-change", { tide: state.tide });
    }

    const targetBlend = state.tide === "EBB" ? 0 : 1;
    const transition = 1 - Math.exp(-delta / 700);
    state.tideBlend += (targetBlend - state.tideBlend) * transition;
  }

  function updateEnergy(delta) {
    const energySettings = getDifficultySettings().energy;
    if (state.selectedNode >= 0) {
      state.energy = Math.max(0, state.energy - energySettings.drain * delta / 1000);
      if (state.energy === 0) {
        state.selectedNode = -1;
        syncNodeControls();
        playSoundEffect("energy");
        showToast("Field energy depleted · controls recharging");
        emitGameSignal("energy-depleted");
      }
    } else {
      state.energy = Math.min(maximumEnergy, state.energy + energySettings.recharge * delta / 1000);
    }

    if (state.energy <= 25 && !state.energyWarningSent) {
      state.energyWarningSent = true;
      showToast("Low field energy · release the node to recharge");
      emitGameSignal("energy-low", { energy: Math.round(state.energy) });
    } else if (state.energy > 25) {
      state.energyWarningSent = false;
    }
  }

  function awardProgressPoints(progress) {
    const checkpoint = Math.min(pathCheckpointCount, Math.floor(progress * pathCheckpointCount));
    if (checkpoint <= state.scoreCheckpoint) return;
    const points = (checkpoint - state.scoreCheckpoint) * pathCheckpointPoints;
    state.scoreCheckpoint = checkpoint;
    awardPoints(points, "tube-progress");
  }

  function isSafeMasterSection(point, width, height) {
    for (const eye of predators) {
      if (!isPredatorActive(eye)) continue;
      const eyePoint = pointOnPath(eye.progress, width, height);
      if (Math.hypot(point.x - eyePoint.x, point.y - eyePoint.y) <= eye.dangerRadius) return false;
    }
    for (const obstacle of getLevelObstacles()) {
      const obstaclePoint = pointOnPath(movingObstacleProgress(obstacle), width, height);
      if (Math.hypot(point.x - obstaclePoint.x, point.y - obstaclePoint.y) <= 38) return false;
    }
    return true;
  }

  function finishLevel(timestamp) {
    if (state.mode !== "playing" || state.completionRecorded) return;
    state.completionRecorded = true;
    const completedLevel = levels[state.levelIndex];
    const destinationBonus = getDifficultySettings().completionBonus;
    const livesBonus = state.lives * lifeCompletionBonus;
    awardPoints(destinationBonus + livesBonus, "safe-destination");
    const levelScore = recordLevelCompletion();
    emitGameSignal("level-complete", { level: state.levelIndex + 1, bonus: destinationBonus, livesBonus });
    setAudioPlayback(false);
    playSoundEffect("level-complete");
    showToast(`${completedLevel} complete · +${destinationBonus + livesBonus} delivery bonus`);

    if (state.levelIndex < levels.length - 1) {
      state.mode = "level-complete";
      state.failureReason = null;
      state.ionVelocity = 0;
      state.ionTarget = null;
      state.keys.clear();
      state.selectedNode = -1;
      state.dangerStatus = "SAFE";
      syncNodeControls();
      startScreen.classList.remove("is-failure", "is-paused", "is-victory");
      startScreen.classList.add("is-complete");
      startScreen.classList.remove("is-hidden");
      startEyebrow.textContent = `LEVEL ${state.levelIndex + 1} COMPLETED · NEXT LEVEL UNLOCKED`;
      startTitle.textContent = completedLevel;
      startDescription.textContent = `${completedLevel} is complete. Final level score: ${levelScore.toString().padStart(4, "0")} · total expedition score: ${state.score.toString().padStart(4, "0")}.`;
      startHint.textContent = `SAFE DELIVERY · +${destinationBonus} COMPLETION · +${livesBonus} LIVES BONUS`;
      playButton.hidden = true;
      resumeButton.hidden = true;
      howButton.hidden = true;
      retryButton.hidden = false;
      restartLevelButton.hidden = true;
      levelSelectButton.hidden = false;
      backHomeButton.hidden = false;
      retryButtonLabel.textContent = "NEXT LEVEL";
      canvas.setAttribute("aria-label", `${completedLevel} complete. Final score ${state.score}. Continue to Level ${state.levelIndex + 2}.`);
      updateLevelHud();
      updateHud();
      state.lastTick = timestamp;
      return;
    }

    state.mode = "completed";
    state.failureReason = null;
    state.ionVelocity = 0;
    state.ionTarget = null;
    state.keys.clear();
    state.selectedNode = -1;
    state.dangerStatus = "SAFE";
    syncNodeControls();
    startScreen.classList.remove("is-failure", "is-paused");
    startScreen.classList.add("is-complete", "is-victory");
    startScreen.classList.remove("is-hidden");
    const completedCount = progression.completedLevels.filter(Boolean).length;
    const progressPercent = Math.round(completedCount / levels.length * 100);
    startEyebrow.textContent = "FINAL VICTORY · ALL FIVE LEVELS COMPLETED";
    startTitle.textContent = "Expedition mastered!";
    startDescription.textContent = `Quadrupole Master complete · total score ${state.score.toString().padStart(4, "0")} · best ${state.bestScore.toString().padStart(4, "0")} · ${completedCount} / ${levels.length} levels completed · ${progressPercent}% overall progress.`;
    startHint.textContent = "THE CHROMATIC CANOPY IS YOURS";
    playButton.hidden = false;
    playButtonLabel.textContent = "PLAY AGAIN";
    resumeButton.hidden = true;
    howButton.hidden = true;
    retryButton.hidden = true;
    restartLevelButton.hidden = true;
    levelSelectButton.hidden = false;
    backHomeButton.hidden = false;
    canvas.setAttribute("aria-label", `FINAL LEVEL COMPLETED. All five levels complete. Final score ${state.score}.`);
    updateLevelHud();
    updateHud();
    emitGameSignal("expedition-complete", { score: state.score, bestScore: state.bestScore });
  }

  function updateGame(timestamp, delta) {
    if (state.mode !== "playing") return;
    const { width, height } = sceneSize();
    if (!width || !height) return;
    state.elapsed += delta / 1000;
    state.levelTimeRemaining = Math.max(0, state.levelTimeRemaining - delta / 1000);
    if (state.levelTimeRemaining === 0) {
      triggerFailure({ type: "timeout" }, ionPoint(width, height), width, height, timestamp);
      return;
    }
    if (state.levelTimeRemaining <= 15 && !state.timeWarningSent) {
      state.timeWarningSent = true;
      showToast("15 seconds remaining in this level");
      emitGameSignal("time-low", { seconds: 15 });
    }
    updateEnergy(delta);
    updateTide(delta);

    const steering = getSteeringInput();
    const previousProgress = state.ionProgress;
    const seconds = delta / 1000;
    const tideDirection = state.tide === "EBB" ? 1 : -1;
    const settings = getDifficultySettings();
    const currentAcceleration = state.ionTarget === null
      ? tideDirection * (state.selectedNode >= 0 ? nodeAccelerations[state.selectedNode] : 0.026) * settings.movement.tideStrength
      : 0;
    const playerAcceleration = steering * (state.ionTarget === null
      ? settings.movement.playerAcceleration
      : settings.movement.targetAcceleration);
    const drag = Math.exp(-1.25 * seconds);
    state.ionVelocity = (state.ionVelocity + (currentAcceleration + playerAcceleration) * seconds) * drag;
    state.ionVelocity = Math.max(-settings.movement.maxSpeed, Math.min(settings.movement.maxSpeed, state.ionVelocity));
    state.ionProgress = Math.max(0, Math.min(1, state.ionProgress + state.ionVelocity * seconds));

    if (state.levelIndex === 1 && state.fieldGateIndex < tidalFieldGates.length) {
      const gate = tidalFieldGates[state.fieldGateIndex];
      if (previousProgress < gate.progress && state.ionProgress >= gate.progress) {
        if (state.selectedNode === gate.node) {
          state.fieldGateIndex += 1;
          showToast(`${nodes[gate.node].name.toUpperCase()} field matched · gate passed`);
          emitGameSignal("field-gate-passed", { gate: state.fieldGateIndex, field: nodes[gate.node].name });
        } else {
          state.ionProgress = Math.max(previousProgress, gate.progress - 0.008);
          state.ionVelocity = 0;
          if (timestamp - state.lastGateHintAt >= 2200) {
            state.lastGateHintAt = timestamp;
            showToast(`${nodes[gate.node].name.toUpperCase()} field required at this tidal gate`);
            emitGameSignal("field-gate-warning", { gate: state.fieldGateIndex + 1, field: nodes[gate.node].name });
          }
        }
      }
    }

    if (state.levelIndex === 3 && state.mazeGateIndex < mazeGates.length) {
      const gate = mazeGates[state.mazeGateIndex];
      if (previousProgress < gate.progress && state.ionProgress >= gate.progress) {
        if (state.selectedNode === gate.node) {
          state.mazeGateIndex += 1;
          state.mazeWrongPath = false;
          state.mazeGateFlashAt = timestamp;
          showToast(`${nodes[gate.node].name.toUpperCase()} gate aligned · safe route open`);
          emitGameSignal("maze-gate-passed", { gate: state.mazeGateIndex, field: nodes[gate.node].name });
        } else {
          state.ionProgress = Math.min(previousProgress, gate.progress - 0.008);
          state.ionVelocity = 0;
          state.mazeWrongPath = true;
          if (timestamp - state.lastGateHintAt >= 1800) {
            state.lastGateHintAt = timestamp;
            showToast(`Dead end ahead · ${nodes[gate.node].name.toUpperCase()} field opens this route`);
            emitGameSignal("maze-gate-warning", { gate: state.mazeGateIndex + 1, field: nodes[gate.node].name });
          }
        }
      }
    }

    if (state.levelIndex === 4 && state.masterGateIndex < masterGates.length) {
      const gate = masterGates[state.masterGateIndex];
      if (previousProgress < gate.progress && state.ionProgress >= gate.progress) {
        const fieldAligned = state.selectedNode === gate.node;
        const tideAligned = state.tide === gate.tide;
        if (fieldAligned && tideAligned) {
          const gatePoint = pointOnPath(gate.progress, width, height);
          const earnedBonus = isSafeMasterSection(gatePoint, width, height) ? gate.bonus : 0;
          state.masterGateIndex += 1;
          state.masterGateLocked = false;
          state.masterGateLockReason = "";
          state.masterGateFlashAt = timestamp;
          if (earnedBonus) awardPoints(earnedBonus, "master-safe-section");
          showToast(earnedBonus
            ? `${nodes[gate.node].name.toUpperCase()} gate cleared · +${earnedBonus} safe-section bonus`
            : `${nodes[gate.node].name.toUpperCase()} gate cleared · danger nearby, no bonus`);
          emitGameSignal("master-gate-passed", { gate: state.masterGateIndex, field: nodes[gate.node].name, bonus: earnedBonus });
        } else {
          state.ionProgress = Math.min(previousProgress, gate.progress - 0.008);
          state.ionVelocity = 0;
          state.masterGateLocked = true;
          state.masterGateLockReason = fieldAligned ? "tide" : "field";
          if (timestamp - state.lastGateHintAt >= 1800) {
            state.lastGateHintAt = timestamp;
            const instruction = fieldAligned
              ? `Wait for ${gate.tide} tide`
              : `Select ${nodes[gate.node].name} node`;
            showToast(`Master gate sealed · ${instruction}`);
            emitGameSignal("master-gate-warning", {
              gate: state.masterGateIndex + 1,
              field: nodes[gate.node].name,
              tide: gate.tide,
              reason: state.masterGateLockReason
            });
          }
        }
      }
    }

    awardProgressPoints(state.ionProgress);

    if (state.ionProgress >= 1) {
      state.ionProgress = 1;
      state.ionVelocity = 0;
      state.ionTarget = null;
      finishLevel(timestamp);
      return;
    }

    const movementDirection = Math.sign(state.ionProgress - previousProgress);
    if (steering) state.movementFeedbackUntil = timestamp + 650;
    const point = ionPoint(width, height);
    updatePredatorAwareness(point, width, height);
    const collision = detectCollision(point, width, height);
    if (collision) {
      triggerFailure(collision, point, width, height, timestamp);
      return;
    }

    const safePoint = ionPoint(width, height);
    if (movementDirection) state.facing = movementDirection;
    const chameleonTargetX = safePoint.x / width - state.facing * 0.035;
    const chameleonTargetY = safePoint.y / height + 0.035;
    const followEase = 1 - Math.exp(-7 * seconds);
    state.chameleonX += (chameleonTargetX - state.chameleonX) * followEase;
    state.chameleonY += (chameleonTargetY - state.chameleonY) * followEase;
    state.chameleonInitialized = true;

    if (timestamp - state.lastTick >= 250) {
      updateHud();
      state.lastTick = timestamp;
    }
  }

  function animate(timestamp) {
    animationFrameId = null;
    if (!state.lastFrame) state.lastFrame = timestamp;
    const delta = Math.min(timestamp - state.lastFrame, 50);
    state.lastFrame = timestamp;
    updateGame(timestamp, delta);
    updateFailureState(timestamp);
    drawScene(state.mode === "paused" ? state.pauseAnimationTime : timestamp);
    startAnimationLoop();
  }

  function startAnimationLoop() {
    if (animationFrameId !== null || document.visibilityState === "hidden") return;
    animationFrameId = window.requestAnimationFrame(animate);
  }

  function stopAnimationLoop() {
    if (animationFrameId === null) return;
    window.cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }

  function isMazeDeadEndAt(x, y, width, height) {
    if (state.levelIndex !== 3 && state.levelIndex !== 4) return false;
    const gates = state.levelIndex === 4 ? masterGates : mazeGates;
    for (const gate of gates) {
      const start = pointOnPath(gate.progress, width, height);
      const endX = Math.min(width * 0.94, start.x + width * 0.105);
      const endY = Math.max(height * 0.1, Math.min(height * 0.9, start.y + gate.branch * height * 0.2));
      const control1 = { x: start.x + width * 0.035, y: start.y + gate.branch * height * 0.025 };
      const control2 = { x: start.x + width * 0.065, y: endY };
      for (let step = 2; step <= 24; step += 1) {
        const t = step / 24;
        const inverse = 1 - t;
        const branchX = inverse ** 3 * start.x + 3 * inverse ** 2 * t * control1.x
          + 3 * inverse * t ** 2 * control2.x + t ** 3 * endX;
        const branchY = inverse ** 3 * start.y + 3 * inverse ** 2 * t * control1.y
          + 3 * inverse * t ** 2 * control2.y + t ** 3 * endY;
        if (Math.hypot(x - branchX, y - branchY) <= Math.max(12, width * 0.015)) return true;
      }
    }
    return false;
  }

  function setIonTargetFromPointer(event, announce) {
    if (state.mode === "paused" || state.mode === "failed" || state.mode === "completed" || state.mode === "level-complete") return;
    if (state.mode === "ready") startGame();
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    if (isMazeDeadEndAt(x, y, bounds.width, bounds.height)) {
      showToast(state.levelIndex === 4
        ? "Dead end · follow the lit route to the tide-aligned gate"
        : "Dead end · follow the lit route through its colour gate");
      emitGameSignal(state.levelIndex === 4 ? "master-dead-end" : "maze-dead-end");
      return;
    }
    state.ionTarget = nearestPathProgress(x, y, bounds.width, bounds.height);
    state.ionVelocity = 0;
    state.keys.clear();
    playSoundEffect("movement");
    state.movementFeedbackUntil = performance.now() + 1200;
    if (announce) showToast("Path selected · ion following the tube");
    drawScene(performance.now());
  }

  function getNodeAtPointer(event) {
    const bounds = canvas.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    return nodes.findIndex((node) => Math.hypot(x - node.x * bounds.width, y - node.y * bounds.height) < 30);
  }

  playButton.addEventListener("click", () => {
    if (state.mode === "completed") playAgain();
    else startGame();
  });
  resumeButton.addEventListener("click", togglePause);
  retryButton.addEventListener("click", retryGame);
  restartLevelButton.addEventListener("click", restartCurrentLevel);
  levelSelectButton.addEventListener("click", openLevelSelect);
  backHomeButton.addEventListener("click", () => {
    startFreshExpedition(0);
    showToast("Home · choose an unlocked level when you are ready");
  });
  pauseButton.addEventListener("click", togglePause);
  levelSelectHomeButton.addEventListener("click", () => levelSelectScreen.close());
  levelSelectCards.forEach((button) => {
    button.addEventListener("click", () => selectLevel(Number(button.dataset.levelIndex)));
  });
  document.querySelector("#how-button").addEventListener("click", () => openDialog("guide"));
  document.querySelector("#settings-button").addEventListener("click", () => openDialog("settings"));
  creditsButton.addEventListener("click", () => openDialog("credits"));
  document.querySelector("#dialog-close").addEventListener("click", () => dialog.close());
  dialogAction.addEventListener("click", () => dialog.close());
  document.querySelector("#reset-button").addEventListener("click", resetGame);
  soundButton.addEventListener("click", () => {
    const muted = !audioPreferences.muted;
    setAudioMuted(muted);
    showToast(muted ? "Audio muted" : "Audio restored");
  });
  document.addEventListener("click", (event) => {
    const target = event.target;
    const button = target && typeof target.closest === "function" ? target.closest("button") : null;
    if (button) playSoundEffect("click");
  });
  nodeButtons.forEach((button, index) => button.addEventListener("click", () => activateNode(index)));
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    const nodeIndex = getNodeAtPointer(event);
    if (nodeIndex >= 0) {
      activateNode(nodeIndex);
      return;
    }
    setIonTargetFromPointer(event, true);
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    const hoveredNode = getNodeAtPointer(event);
    if (state.hoveredNode !== hoveredNode) {
      state.hoveredNode = hoveredNode;
      canvas.classList.toggle("node-hover", hoveredNode >= 0);
    }
    if ((event.buttons & 1) && hoveredNode < 0) setIonTargetFromPointer(event, false);
  });
  canvas.addEventListener("pointerleave", () => {
    state.hoveredNode = -1;
    canvas.classList.remove("node-hover");
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  levelSelectScreen.addEventListener("click", (event) => {
    if (event.target === levelSelectScreen) levelSelectScreen.close();
  });
  document.addEventListener("keydown", (event) => {
    if (levelSelectScreen.open) {
      if (event.key === "Escape") levelSelectScreen.close();
      return;
    }
    if (dialog.open) {
      if (event.key === "Escape") dialog.close();
      return;
    }
    const key = event.key.toLowerCase();
    if (state.mode === "completed" || state.mode === "level-complete") return;
    if (state.mode === "failed") {
      if (key === "r") retryGame();
      return;
    }
    if (movementKeys.has(key)) {
      event.preventDefault();
      if (state.mode === "paused") return;
      if (!event.repeat) playSoundEffect("movement");
      if (state.mode === "ready") startGame();
      state.keys.add(key);
      state.ionTarget = null;
      state.movementFeedbackUntil = performance.now() + 850;
      if (!event.repeat) showToast("Ion responding · keep steering");
    } else if (/^[1-4]$/.test(event.key)) {
      activateNode(Number(event.key) - 1);
    } else if (event.code === "Space") {
      event.preventDefault();
      togglePause();
    } else if (key === "h" && state.mode !== "paused") {
      showLevelHint();
    } else if (key === "r" && state.mode !== "paused") {
      resetGame();
    }
  });
  document.addEventListener("keyup", (event) => state.keys.delete(event.key.toLowerCase()));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      setAudioPlayback(false);
      stopAnimationLoop();
      return;
    }
    state.lastFrame = 0;
    if (state.mode === "playing") setAudioPlayback(true);
    startAnimationLoop();
  });
  window.addEventListener("blur", () => state.keys.clear());
  window.addEventListener("pagehide", () => {
    stopAnimationLoop();
    if (canvasResizeObserver) canvasResizeObserver.disconnect();
    disposeAudio();
  });
  window.addEventListener("resize", resizeCanvas);
  if (typeof window.ResizeObserver === "function") {
    canvasResizeObserver = new window.ResizeObserver(resizeCanvas);
    canvasResizeObserver.observe(canvas);
  }
  if (typeof reduceMotion.addEventListener === "function") {
    reduceMotion.addEventListener("change", (event) => {
      state.reducedMotion = event.matches;
      makeParticles(sceneSize().width, sceneSize().height);
      drawScene(performance.now());
    });
  }

  loadAudioPreferences();
  state.bestScore = loadBestScore();
  resizeCanvas();
  syncNodeControls();
  resetStartScreen();
  updateLevelSelectCards();
  updateLevelHud();
  updateHud();
  updateAudioControls();
  startAnimationLoop();
})();
