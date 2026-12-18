/* ============================================================
   风阅秋日 · A Day in the Autumn Wind
   原生 JavaScript
   - 五张动态画页 / 双视频预加载
   - 滑动、鼠标划动与麦克风吹气
   - 有机纸页卷帘 / 风迹 / 飘叶
   - 独立全局背景音乐与合成风声
   ============================================================ */

(() => {
  "use strict";

  const PAGES = [
    {
      name: "晨曦",
      time: "06:30",
      video: "assets/videos/01.mp4",
      poster: "assets/posters/01.jpg",
      sky: "#d8d0c0",
      tone: "dawn",
      theme: "#d8d0c0",
      leafShape: "leaf",
      leafGold: "#e5b94f",
      leafEdge: "rgba(255, 247, 220, 0.58)",
      leafVein: "rgba(255, 250, 233, 0.64)",
      leafOpacity: 0.48,
    },
    {
      name: "清昼",
      time: "10:00",
      video: "assets/videos/02.mp4",
      poster: "assets/posters/02.jpg",
      sky: "#8fc9d9",
      tone: "day",
      theme: "#8fc9d9",
      leafShape: "feather",
      leafGold: "#e0a066",
      leafEdge: "rgba(255, 238, 214, 0.58)",
      leafVein: "rgba(255, 247, 236, 0.6)",
      leafOpacity: 0.46,
    },
    {
      name: "斜阳",
      time: "16:30",
      video: "assets/videos/03.mp4",
      poster: "assets/posters/03.jpg",
      sky: "#316c6d",
      tone: "dusk",
      theme: "#316c6d",
      leafShape: "maple",
      leafGold: "#d98f5c",
      leafEdge: "rgba(255, 228, 201, 0.55)",
      leafVein: "rgba(255, 243, 228, 0.58)",
      leafOpacity: 0.46,
    },
    {
      name: "暮色",
      time: "18:30",
      video: "assets/videos/04.mp4",
      poster: "assets/posters/04.jpg",
      sky: "#26457d",
      tone: "night",
      theme: "#1d3460",
      leafShape: "maple",
      leafGold: "#e1b05a",
      leafEdge: "rgba(255, 245, 222, 0.55)",
      leafVein: "rgba(255, 250, 236, 0.58)",
      leafOpacity: 0.42,
    },
    {
      name: "深夜",
      time: "21:00",
      video: "assets/videos/05.mp4",
      poster: "assets/posters/05.jpg",
      sky: "#09243a",
      tone: "night",
      theme: "#071a2b",
      leafShape: "maple",
      leafGold: "#e5bd65",
      leafEdge: "rgba(255, 249, 228, 0.55)",
      leafVein: "rgba(255, 250, 237, 0.58)",
      leafOpacity: 0.4,
    },
  ];


  const PAGE_LEAF_LAYOUTS = [
    [
      { x: 7, y: 18, s: 18, a: -28 },
      { x: 86, y: 18, s: 14, a: 34 },
      { x: 72, y: 46, s: 12, a: -15 },
      { x: 14, y: 58, s: 22, a: 22 },
      { x: 91, y: 70, s: 16, a: -36 },
      { x: 31, y: 81, s: 14, a: 40 },
    ],
    [
      { x: 11, y: 13, s: 16, a: 30 },
      { x: 79, y: 19, s: 20, a: -20 },
      { x: 90, y: 47, s: 13, a: 40 },
      { x: 7, y: 54, s: 14, a: -32 },
      { x: 27, y: 70, s: 17, a: 18 },
      { x: 73, y: 79, s: 15, a: -24 },
    ],
    [
      { x: 15, y: 18, s: 14, a: -22 },
      { x: 84, y: 25, s: 18, a: 32 },
      { x: 92, y: 56, s: 16, a: -18 },
      { x: 9, y: 63, s: 13, a: 24 },
      { x: 43, y: 82, s: 12, a: 45 },
      { x: 70, y: 73, s: 20, a: -30 },
    ],
    [
      { x: 18, y: 23, s: 18, a: 26 },
      { x: 80, y: 18, s: 14, a: -30 },
      { x: 90, y: 60, s: 16, a: 16 },
      { x: 7, y: 50, s: 13, a: -23 },
      { x: 61, y: 83, s: 13, a: 35 },
      { x: 34, y: 75, s: 16, a: -40 },
    ],
    [
      { x: 13, y: 28, s: 20, a: -25 },
      { x: 83, y: 23, s: 16, a: 30 },
      { x: 91, y: 65, s: 18, a: -20 },
      { x: 11, y: 69, s: 14, a: 20 },
      { x: 66, y: 81, s: 14, a: -35 },
      { x: 30, y: 50, s: 13, a: 40 },
    ],
  ];

  const FINAL_PAGE = PAGES.length - 1;
  const AUDIO_FILE = "assets/audio/autumn-wind.mp3";
  const MUSIC_VOLUME = 0.27;
  const MUSIC_DUCKED = 0.14;
  const MUSIC_START = 10;
  const SWIPE_THRESHOLD = 34;
  const PAGER_SWITCH_MS = 520;
  const TRANSITION_WATCHDOG_MS = 450;
  const INTRO_QUICK_MS = 460;
  const TAU = Math.PI * 2;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const smoothstep = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  const $ = (selector) => document.querySelector(selector);

  const smoothPath = (points) => {
    if (points.length < 2) return "";
    let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i - 1] || points[i];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || p2;
      const c1x = p1.x + (p2.x - p0.x) / 6;
      const c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6;
      const c2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
    }
    return d;
  };

  /* -----------------------------
     DOM
     ----------------------------- */
  const frame = $("#frame");
  const layers = [
    { el: $("#layerA"), poster: $("#posterA"), video: $("#videoA"), leaves: $("#leavesA") },
    { el: $("#layerB"), poster: $("#posterB"), video: $("#videoB"), leaves: $("#leavesB") },
  ];
  const windArt = $("#windArt");
  const gustLines = $("#gustLines");
  const gustLeaves = $("#gustLeaves");
  const edgeCurl = $("#edgeCurl");
  const edgeHairline = $("#edgeHairline");
  const edgeLine = $("#edgeLine");
  const intro = $("#intro");
  const introLeafHit = $("#introLeafHit");
  const introLeaf = $("#introLeaf");
  const chapter = $("#chapter");
  const chapterName = $("#chapterName");
  const chapterTime = $("#chapterTime");
  const soundToggle = $("#soundToggle");
  const pager = $("#pager");
  const pagerButtons = [];
  const bgm = $("#bgm");
  const liveRegion = $("#live");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  /* -----------------------------
     状态
     ----------------------------- */
  const state = {
    current: 0,
    activeLayer: 0,
    started: false,
    introGone: false,
    transitioning: false,
    transition: null,
    pointer: null,
    frameWidth: 0,
    frameHeight: 0,
    lastFrameAt: performance.now(),
    lastWindAt: 0,
    preloadTimer: null,
    introTimer: null,
    finaleFading: false,
    finaleEnded: false,
    micRequesting: false,
    micReady: false,
    micDenied: false,
    lastMicSample: 0,
    audio: {
      ctx: null,
      initialized: false,
      started: false,
      initializing: false,
      fallback: false,
      muted: false,
      musicGain: null,
      masterGain: null,
      mediaSource: null,
      windBuffer: null,
      lastMusicTarget: MUSIC_VOLUME,
      offsetApplied: false,
      mic: {
        active: false,
        stream: null,
        source: null,
        analyser: null,
        timeData: null,
        freqData: null,
        noiseFloor: 0.009,
        armed: true,
        quietFrames: 0,
        blowFrames: 0,
        startedAt: 0,
      },
    },
  };

  /* -----------------------------
     视频画页
     ----------------------------- */
  const activeLayer = () => layers[state.activeLayer];
  const activeVideo = () => activeLayer().video;

  function syncSizes() {
    state.frameWidth = frame.clientWidth;
    state.frameHeight = frame.clientHeight;
    windArt.setAttribute("viewBox", `0 0 ${state.frameWidth} ${state.frameHeight}`);
  }

  function preparePage(layerIndex, pageIndex, options = {}) {
    const layer = layers[layerIndex];
    const page = PAGES[pageIndex];
    if (!layer || !page) return;
    const preload = options.preload || "metadata";

    layer.el.style.background = page.sky;
    layer.el.style.setProperty("--sky", page.sky);
    layer.poster.style.backgroundImage = `url("${page.poster}")`;

    const video = layer.video;
    const next = String(pageIndex);
    if (video.dataset.page !== next) {
      try {
        video.pause();
      } catch (_) {
        /* noop */
      }
      video.classList.remove("is-playing");
      video.dataset.page = next;
      video.loop = pageIndex !== FINAL_PAGE;
      video.preload = preload;
      video.src = page.video;
      video.load();
    } else {
      video.loop = pageIndex !== FINAL_PAGE;
      if (video.preload !== preload) video.preload = preload;
    }
    video.muted = true;
    video.playsInline = true;
    preparePageLeaves(layer, pageIndex);
  }

  function preparePageLeaves(layer, pageIndex) {
    const container = layer.leaves;
    if (!container) return;
    const key = String(pageIndex);
    if (container.dataset.page === key) return;
    container.dataset.page = key;
    container.replaceChildren();

    const page = PAGES[pageIndex];
    const layout = PAGE_LEAF_LAYOUTS[pageIndex] || [];
    layout.forEach((spec, index) => {
      const leaf = document.createElement("div");
      leaf.className = "page-leaf";
      leaf.style.left = `${spec.x}%`;
      leaf.style.top = `${spec.y}%`;
      leaf.style.setProperty("--leaf-size", `${spec.s}px`);
      leaf.style.setProperty("--leaf-gold", page.leafGold);
      leaf.style.setProperty("--leaf-edge", page.leafEdge);
      leaf.style.setProperty("--leaf-vein", page.leafVein);
      leaf.style.setProperty("--leaf-opacity", String(page.leafOpacity));
      leaf.style.setProperty("--leaf-angle", `${spec.a}deg`);
      leaf.style.setProperty("--idle-duration", `${6.2 + (index % 4) * 0.85}s`);
      leaf.style.setProperty("--idle-delay", `${-((index * 1.37) % 6).toFixed(2)}s`);
      leaf.innerHTML = `<div class="page-leaf-idle"><svg viewBox="0 0 48 62" aria-hidden="true"><use href="#${page.leafShape}-symbol"></use></svg></div>`;
      container.appendChild(leaf);
    });
  }

  function playVideo(video) {
    if (!video || !video.src) return;
    const promise = video.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch(() => {});
    }
  }

  function playCurrentPage() {
    const video = activeVideo();
    if (video) playVideo(video);
  }

  function setLayerOrder(outgoing, incoming) {
    layers[outgoing].el.style.zIndex = "2";
    layers[incoming].el.style.zIndex = "1";
  }

  function cancelPreload() {
    if (state.preloadTimer) {
      clearTimeout(state.preloadTimer);
      state.preloadTimer = null;
    }
  }

  function schedulePreload() {
    cancelPreload();
    state.preloadTimer = setTimeout(() => {
      state.preloadTimer = null;
      if (state.transitioning) return;
      const next = (state.current + 1) % PAGES.length;
      preparePage(1 - state.activeLayer, next, { preload: "metadata" });
    }, 1800);
  }

  function setChapter(index, visible = true) {
    const page = PAGES[index];
    if (!page) return;
    chapterName.textContent = page.name;
    chapterTime.textContent = page.time;
    chapter.classList.remove("is-fading");
    chapter.classList.toggle("is-visible", Boolean(visible));
    state.finaleFading = false;
  }

  function hideChapter() {
    chapter.classList.remove("is-visible", "is-fading");
    state.finaleFading = false;
  }

  function applyPageMeta(index) {
    const page = PAGES[index];
    frame.dataset.page = String(index);
    frame.dataset.tone = page.tone;
    if (themeMeta) themeMeta.setAttribute("content", page.theme || page.sky);
    if (pagerButtons.length) setPager(index);
  }

  /* -----------------------------
     风力手势
     ----------------------------- */
  function ensureAudioStarted() {
    if (state.audio.started) {
      if (state.audio.ctx && state.audio.ctx.state === "suspended") {
        state.audio.ctx.resume().catch(() => {});
      }
      return;
    }
    if (state.audio.initializing) return;
    state.audio.initializing = true;

    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) throw new Error("Web Audio unavailable");

      if (!state.audio.ctx) {
        state.audio.ctx = new AudioCtor();
      }
      const ctx = state.audio.ctx;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});

      if (!state.audio.initialized) {
        try {
          const source = ctx.createMediaElementSource(bgm);
          const musicGain = ctx.createGain();
          const masterGain = ctx.createGain();
          musicGain.gain.value = 0;
          masterGain.gain.value = state.audio.muted ? 0 : 1;
          source.connect(musicGain);
          musicGain.connect(masterGain);
          masterGain.connect(ctx.destination);
          state.audio.mediaSource = source;
          state.audio.musicGain = musicGain;
          state.audio.masterGain = masterGain;
        } catch (_) {
          state.audio.fallback = true;
          bgm.volume = 0;
        }

        state.audio.windBuffer = createWindBuffer(ctx);
        state.audio.initialized = true;
      }

      bgm.loop = false;
      bgm.preload = "auto";
      bgm.muted = state.audio.fallback ? state.audio.muted : false;
      bgm.volume = state.audio.fallback ? 0 : 1;

      if (!state.audio.offsetApplied) {
        if (bgm.readyState >= 1) {
          applyMusicStartOffset();
        } else {
          bgm.addEventListener("loadedmetadata", applyMusicStartOffset, { once: true });
        }
      }

      const playPromise = bgm.play();
      state.audio.started = true;

      if (state.audio.musicGain && !state.audio.muted) {
        const now = ctx.currentTime;
        state.audio.musicGain.gain.cancelScheduledValues(now);
        state.audio.musicGain.gain.setValueAtTime(0, now);
        state.audio.musicGain.gain.linearRampToValueAtTime(
          state.micReady ? MUSIC_DUCKED : MUSIC_VOLUME,
          now + 4
        );
      } else if (state.audio.fallback) {
        fadeElementVolume(bgm, state.audio.muted ? 0 : MUSIC_VOLUME, 4);
      }

      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          state.audio.started = false;
          updateSoundUI();
        });
      }
    } catch (_) {
      state.audio.started = false;
    } finally {
      state.audio.initializing = false;
      updateSoundUI();
    }
  }

  function applyMusicStartOffset() {
    if (state.audio.offsetApplied) return;
    if (!Number.isFinite(bgm.duration) || bgm.duration <= MUSIC_START) return;
    try {
      bgm.currentTime = MUSIC_START;
      state.audio.offsetApplied = true;
    } catch (_) {
      /* metadata not ready yet */
    }
  }

  function loopMusicFromOffset() {
    if (!state.audio.started) return;
    try {
      bgm.currentTime = MUSIC_START;
    } catch (_) {
      /* noop */
    }
    bgm.play().catch(() => {});
  }

  function createWindBuffer(ctx) {
    const length = Math.floor(ctx.sampleRate * 3);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let brown = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      brown = (brown + 0.018 * white) / 1.018;
      data[i] = (white * 0.65 + brown * 2.4) * 0.55;
    }
    return buffer;
  }

  function fadeElementVolume(element, target, seconds) {
    const start = element.volume;
    const startAt = performance.now();
    const duration = seconds * 1000;
    const step = () => {
      const t = clamp((performance.now() - startAt) / duration, 0, 1);
      element.volume = clamp(lerp(start, target, easeOutCubic(t)), 0, 1);
      if (t < 1 && state.audio.started) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function setMusicTarget(value, seconds = 0.6) {
    const audio = state.audio;
    if (audio.fallback) {
      bgm.volume = audio.muted ? 0 : value;
      return;
    }
    if (!audio.ctx || !audio.musicGain) return;
    const now = audio.ctx.currentTime;
    audio.musicGain.gain.cancelScheduledValues(now);
    audio.musicGain.gain.setTargetAtTime(value, now, Math.max(0.08, seconds / 3));
    audio.lastMusicTarget = value;
  }

  function setMasterMuted(muted) {
    const audio = state.audio;
    audio.muted = muted;
    if (audio.fallback) {
      bgm.muted = muted;
      if (!muted) bgm.volume = audio.lastMusicTarget;
    } else if (audio.ctx && audio.masterGain) {
      const now = audio.ctx.currentTime;
      audio.masterGain.gain.cancelScheduledValues(now);
      audio.masterGain.gain.setTargetAtTime(muted ? 0 : 1, now, 0.14);
    }
    updateSoundUI();
  }

  function updateSoundUI() {
    const audio = state.audio;
    const muted = audio.muted;
    soundToggle.dataset.muted = muted ? "true" : "false";
    soundToggle.setAttribute("aria-pressed", muted ? "true" : "false");
    soundToggle.setAttribute(
      "aria-label",
      muted ? "开启声音" : audio.started ? "静音声音" : "开启声音"
    );
  }

  function playWindSound(direction, strength) {
    const audio = state.audio;
    if (!audio.ctx || !audio.windBuffer || audio.muted) return;
    const ctx = audio.ctx;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    try {
      const now = ctx.currentTime;
      const source = ctx.createBufferSource();
      source.buffer = audio.windBuffer;
      source.loop = true;

      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.value = 580 + strength * 780;
      band.Q.value = 0.55;

      const low = ctx.createBiquadFilter();
      low.type = "lowpass";
      low.frequency.value = 1500 + strength * 1600;
      low.Q.value = 0.4;

      const gain = ctx.createGain();
      const peak = (0.022 + strength * 0.055) * 0.9;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.24);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45 + strength * 0.45);

      let tail = low;
      if (typeof ctx.createStereoPanner === "function") {
        const panner = ctx.createStereoPanner();
        const dir = direction === "forward" ? -1 : 1;
        panner.pan.setValueAtTime(dir * -0.32, now);
        panner.pan.linearRampToValueAtTime(dir * 0.32, now + 1.3 + strength * 0.4);
        low.connect(panner);
        tail = panner;
      }

      source.connect(band);
      band.connect(low);
      tail.connect(gain);
      gain.connect(audio.masterGain || ctx.destination);
      source.start(now, Math.random() * 0.8);
      source.stop(now + 2.2);
    } catch (_) {
      /* noop */
    }
  }

  function emitWind(direction, strength) {
    state.lastWindAt = performance.now();
    createGustLines(direction, strength);
    createGustLeaves(direction, strength);
    playWindSound(direction, strength);
  }

  function createGustLines(direction, strength) {
    gustLines.replaceChildren();
    const width = state.frameWidth;
    const height = state.frameHeight;
    const count = strength > 0.68 ? 3 : 2;
    const forward = direction === "forward";

    for (let i = 0; i < count; i++) {
      const startX = forward ? width + 24 : -24;
      const endX = forward ? -24 : width + 24;
      const baseY = height * (0.33 + i * 0.09 + Math.random() * 0.04);
      const amplitude = height * (0.018 + strength * 0.028);
      const phase = Math.random() * TAU;
      const points = [];

      for (let j = 0; j <= 6; j++) {
        const t = j / 6;
        points.push({
          x: lerp(startX, endX, t),
          y:
            baseY +
            Math.sin(t * Math.PI * 1.4 + phase) * amplitude +
            Math.sin(t * Math.PI * 3.1 + phase * 0.7) * amplitude * 0.25,
        });
      }

      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("class", "gust-line");
      path.setAttribute("d", smoothPath(points));
      gustLines.appendChild(path);

      const length = path.getTotalLength();
      path.style.strokeDasharray = length.toFixed(2);
      path.style.strokeDashoffset = length.toFixed(2);

      const opacity = 0.42 + strength * 0.28;
      const anim = path.animate(
        [
          { strokeDashoffset: length, opacity: 0 },
          { strokeDashoffset: 0, opacity, offset: 0.55 },
          { strokeDashoffset: 0, opacity: 0 },
        ],
        {
          duration: 1600 + i * 180,
          delay: i * 90,
          easing: "cubic-bezier(.2,.65,.2,1)",
          fill: "forwards",
        }
      );
      anim.finished.then(() => path.remove()).catch(() => path.remove());
    }
  }

  function createGustLeaves(direction, strength) {
    gustLeaves.replaceChildren();
    const width = state.frameWidth;
    const height = state.frameHeight;
    const forward = direction === "forward";
    const count = 3 + (strength > 0.58 ? 1 : 0);

    for (let i = 0; i < count; i++) {
      const size = 7 + Math.random() * 6 + strength * 2;
      const startX = forward
        ? width * (0.68 + Math.random() * 0.28)
        : width * (-0.05 + Math.random() * 0.3);
      const startY = height * (0.28 + Math.random() * 0.48);
      const distance = width * (0.32 + Math.random() * 0.45) + 60;
      const endX = forward ? startX - distance : startX + distance;
      const endY = startY + (Math.random() * 2 - 1) * height * 0.13;
      const rotation = (forward ? -1 : 1) * (130 + Math.random() * 260);

      const leaf = document.createElement("div");
      leaf.className = "gust-leaf";
      leaf.style.left = `${startX.toFixed(1)}px`;
      leaf.style.top = `${startY.toFixed(1)}px`;
      leaf.style.setProperty("--leaf-size", `${size.toFixed(1)}px`);
      leaf.innerHTML =
        '<svg viewBox="0 0 48 62" aria-hidden="true"><use href="#leaf-symbol"></use></svg>';
      gustLeaves.appendChild(leaf);

      const duration = 1250 + Math.random() * 700;
      const opacity = 0.52 + strength * 0.36;
      const animation = leaf.animate(
        [
          {
            transform: "translate3d(0, 0, 0) rotate(0deg)",
            opacity: 0,
          },
          {
            transform: `translate3d(${((endX - startX) * 0.28).toFixed(1)}px, ${((endY - startY) * 0.08 - 22).toFixed(1)}px, 0) rotate(${(rotation * 0.25).toFixed(1)}deg)`,
            opacity,
            offset: 0.35,
          },
          {
            transform: `translate3d(${(endX - startX).toFixed(1)}px, ${(endY - startY).toFixed(1)}px, 0) rotate(${rotation.toFixed(1)}deg)`,
            opacity: 0,
          },
        ],
        {
          duration,
          delay: i * 70,
          easing: "cubic-bezier(.18,.6,.25,1)",
          fill: "forwards",
        }
      );
      animation.finished.then(() => leaf.remove()).catch(() => leaf.remove());
    }
  }

  /* -----------------------------
     首页
     ----------------------------- */
  function clearIntroTimer() {
    if (state.introTimer) {
      clearTimeout(state.introTimer);
      state.introTimer = null;
    }
  }

  function dismissIntro(direction, strength, options = {}) {
    if (state.started || state.introGone) return;
    const quick = Boolean(options.quick);
    state.started = true;
    if (quick) intro.classList.add("is-quick");
    intro.classList.add("is-blown");
    introLeafHit.disabled = true;
    introLeafHit.getAnimations().forEach((animation) => animation.cancel());

    const dir = direction === "forward" ? -1 : 1;
    const dx = dir * (135 + strength * 105);
    const dy = -(78 + strength * 72);
    const rotate = dir * (170 + strength * 120);

    try {
      introLeafHit.animate(
        [
          { transform: "translate3d(0, 0, 0) rotate(0deg)", opacity: 1 },
          {
            transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${rotate.toFixed(1)}deg)`,
            opacity: 0,
          },
        ],
        {
          duration: quick ? 420 : 1150,
          easing: "cubic-bezier(.18,.62,.2,1)",
          fill: "forwards",
        }
      );
    } catch (_) {
      /* noop */
    }

    clearIntroTimer();
    state.introTimer = setTimeout(() => {
      state.introTimer = null;
      intro.classList.add("is-gone");
      state.introGone = true;
    }, quick ? INTRO_QUICK_MS : 1750);
  }

  function expediteIntro() {
    if (state.introGone || !state.started) return;
    intro.classList.add("is-quick", "is-blown");
    introLeafHit.disabled = true;
    clearIntroTimer();
    state.introTimer = setTimeout(() => {
      state.introTimer = null;
      intro.classList.add("is-gone");
      state.introGone = true;
    }, 260);
  }

  function requestMicrophone() {
    if (state.micRequesting || state.micReady || state.micDenied) return;
    if (!state.started) {
      ensureAudioStarted();
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      state.micDenied = true;
      liveRegion.textContent = "当前环境无法启用麦克风，可以左右滑动屏幕翻页。";
      return;
    }

    state.micRequesting = true;
    navigator.mediaDevices
      .getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: false,
          autoGainControl: true,
        },
      })
      .then((stream) => {
        const audio = state.audio;
        const ctx = audio.ctx;
        if (!ctx) throw new Error("AudioContext unavailable");
        if (ctx.state === "suspended") ctx.resume().catch(() => {});

        const source = ctx.createMediaStreamSource(stream);
        const highpass = ctx.createBiquadFilter();
        highpass.type = "highpass";
        highpass.frequency.value = 90;
        const lowpass = ctx.createBiquadFilter();
        lowpass.type = "lowpass";
        lowpass.frequency.value = 6200;
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        analyser.smoothingTimeConstant = 0.48;
        const silent = ctx.createGain();
        silent.gain.value = 0;

        source.connect(highpass);
        highpass.connect(lowpass);
        lowpass.connect(analyser);
        analyser.connect(silent);
        silent.connect(ctx.destination);

        const mic = audio.mic;
        mic.active = true;
        mic.stream = stream;
        mic.source = source;
        mic.analyser = analyser;
        mic.timeData = new Float32Array(analyser.fftSize);
        mic.freqData = new Float32Array(analyser.frequencyBinCount);
        mic.noiseFloor = 0.009;
        mic.armed = true;
        mic.quietFrames = 0;
        mic.blowFrames = 0;
        mic.startedAt = performance.now();
        state.micReady = true;
        state.micRequesting = false;
        intro.classList.add("is-listening");
        setMusicTarget(MUSIC_DUCKED, 0.8);
        liveRegion.textContent = "麦克风已开启。轻轻吹一口气，让当前页的树叶动起来；左右滑动屏幕翻页。";
      })
      .catch(() => {
        state.micDenied = true;
        state.micRequesting = false;
        liveRegion.textContent = "麦克风没有开启。可以左右滑动屏幕翻页。";
      });
  }

  /* -----------------------------
     麦克风吹气检测
     ----------------------------- */
  function sampleMicrophone(now) {
    const mic = state.audio.mic;
    if (!mic.active || !mic.analyser || !state.audio.ctx) return;
    if (now - state.lastMicSample < 55) return;
    state.lastMicSample = now;

    const analyser = mic.analyser;
    const timeData = mic.timeData;

    if (analyser.getFloatTimeDomainData) {
      analyser.getFloatTimeDomainData(timeData);
    } else {
      const bytes = new Uint8Array(analyser.fftSize);
      analyser.getByteTimeDomainData(bytes);
      for (let i = 0; i < bytes.length; i++) timeData[i] = (bytes[i] - 128) / 128;
    }

    let sum = 0;
    let zeroCrossings = 0;
    let previous = timeData[0] || 0;
    for (let i = 0; i < timeData.length; i++) {
      const value = timeData[i];
      sum += value * value;
      if ((value >= 0) !== (previous >= 0)) zeroCrossings++;
      previous = value;
    }
    const rms = Math.sqrt(sum / timeData.length);
    const zcr = zeroCrossings / timeData.length;

    analyser.getFloatFrequencyData(mic.freqData);
    let magnitudeSum = 0;
    let logSum = 0;
    let weighted = 0;
    let bins = 0;
    const maxBin = Math.min(260, mic.freqData.length);

    for (let i = 1; i < maxBin; i++) {
      const db = mic.freqData[i];
      const magnitude = db < -105 ? 1e-9 : Math.pow(10, db / 20);
      magnitudeSum += magnitude;
      logSum += Math.log(magnitude + 1e-12);
      weighted += i * magnitude;
      bins++;
    }

    if (!bins) return;
    const arithmetic = magnitudeSum / bins;
    const geometric = Math.exp(logSum / bins);
    const flatness = geometric / (arithmetic + 1e-12);
    const binHz = state.audio.ctx.sampleRate / analyser.fftSize;
    const centroid = (weighted / (magnitudeSum + 1e-12)) * binHz;

    const threshold = Math.max(0.022, mic.noiseFloor * 1.9 + 0.008);
    mic.lastRms = rms;
    mic.lastFlatness = flatness;
    mic.lastCentroid = centroid;
    mic.lastZcr = zcr;
    mic.lastThreshold = threshold;
    const blowLike =
      rms > threshold &&
      flatness > 0.34 &&
      centroid > 170 &&
      centroid < 4800 &&
      zcr > 0.055;

    if (!blowLike) {
      if (rms < threshold * 0.65) {
        mic.quietFrames++;
        if (mic.quietFrames > 7) mic.armed = true;
      } else {
        mic.quietFrames = Math.max(0, mic.quietFrames - 1);
      }
      mic.blowFrames = 0;
      if (!state.transitioning && now - state.lastWindAt > 1100) {
        mic.noiseFloor = clamp(mic.noiseFloor * 0.985 + rms * 0.015, 0.003, 0.045);
      }
      return;
    }

    mic.quietFrames = 0;
    if (state.transitioning) {
      mic.blowFrames = 0;
      return;
    }

    if (
      mic.armed &&
      now - mic.startedAt > 700 &&
      now - state.lastWindAt > 2000
    ) {
      mic.blowFrames++;
      if (mic.blowFrames >= 3) {
        mic.armed = false;
        mic.blowFrames = 0;
        mic.quietFrames = 0;
        const strength = clamp(0.36 + (rms - threshold) * 3.7, 0.36, 1);
        triggerLeafBreeze(strength, "blow");
      }
    }
  }

  /* -----------------------------
     吹气拂叶
     ----------------------------- */
  function flutterPageLeaves(strength) {
    const layer = activeLayer();
    if (!layer || !layer.leaves) return;
    const page = PAGES[state.current];
    const baseOpacity = page.leafOpacity;
    const leaves = layer.leaves.querySelectorAll(".page-leaf");

    leaves.forEach((leaf, index) => {
      leaf.getAnimations().forEach((animation) => animation.cancel());
      const pull = 0.55 + strength * 0.75;
      const dx = -(22 + Math.random() * 38) * pull;
      const dy = -(8 + Math.random() * 26) * pull + (Math.random() < 0.3 ? 10 : 0);
      const rot = (index % 3 === 0 ? -1 : 1) * (16 + Math.random() * 48) * pull;
      const duration = 2000 + Math.random() * 500 - strength * 200;
      const delay = index * 40 + Math.random() * 70;
      const bright = Math.min(0.82, baseOpacity + 0.28);

      leaf.animate(
        [
          { transform: "translate3d(0, 0, 0) rotate(0deg) scale(1)", opacity: baseOpacity },
          {
            transform: `translate3d(${(dx * 0.32).toFixed(1)}px, ${(dy * 0.55 - 8).toFixed(1)}px, 0) rotate(${(rot * 0.35).toFixed(1)}deg) scale(1.03)`,
            opacity: bright,
            offset: 0.22,
          },
          {
            transform: `translate3d(${(dx * 0.92).toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(1)`,
            opacity: bright,
            offset: 0.5,
          },
          {
            transform: `translate3d(${(dx * 0.68).toFixed(1)}px, ${(dy * 1.2).toFixed(1)}px, 0) rotate(${(rot * 1.25).toFixed(1)}deg) scale(0.98)`,
            opacity: Math.min(0.8, baseOpacity + 0.18),
            offset: 0.78,
          },
          { transform: "translate3d(0, 0, 0) rotate(0deg) scale(1)", opacity: baseOpacity },
        ],
        {
          duration,
          delay,
          easing: "cubic-bezier(.16,.62,.22,1)",
        }
      );
    });
  }

  function flutterIntroLeaf(strength) {
    if (state.introGone || state.started) return;
    introLeafHit.getAnimations().forEach((animation) => animation.cancel());
    const dx = -(5 + strength * 10);
    const dy = -(3 + strength * 7);
    const rot = -(4 + strength * 12);

    introLeafHit.animate(
      [
        { transform: "translate3d(0, 0, 0) rotate(0deg)" },
        {
          transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`,
          offset: 0.28,
        },
        {
          transform: `translate3d(${(dx * 0.35).toFixed(1)}px, ${(dy * 0.15).toFixed(1)}px, 0) rotate(${(rot * 0.25).toFixed(1)}deg)`,
          offset: 0.62,
        },
        {
          transform: `translate3d(${(dx * 0.14).toFixed(1)}px, ${(dy * 0.06 - 1).toFixed(1)}px, 0) rotate(${(rot * 0.08).toFixed(1)}deg)`,
          offset: 0.82,
        },
        { transform: "translate3d(0, 0, 0) rotate(0deg)" },
      ],
      {
        duration: 1700 + strength * 500,
        easing: "cubic-bezier(.2,.6,.22,1)",
      }
    );
  }

  function triggerLeafBreeze(strength, source = "blow") {
    if (state.transitioning) return false;
    ensureAudioStarted();
    state.lastWindAt = performance.now();
    flutterPageLeaves(strength);
    if (!state.started && !state.introGone) flutterIntroLeaf(strength);
    playWindSound("forward", strength * 0.85);
    return true;
  }

  function buildPager() {
    if (!pager) return;
    pager.replaceChildren();
    pagerButtons.length = 0;
    PAGES.forEach((page, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "pager-dot";
      button.dataset.page = String(index);
      button.setAttribute("aria-label", `第${index + 1}页：${page.name} ${page.time}`);
      button.title = `${page.name} · ${page.time}`;
      pager.appendChild(button);
      pagerButtons.push(button);
    });

    pager.addEventListener("pointerdown", (event) => event.stopPropagation());
    pager.addEventListener("click", (event) => {
      const button =
        event.target instanceof Element ? event.target.closest(".pager-dot") : null;
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      goToPage(Number(button.dataset.page), "pager");
    });
  }

  function setPager(index) {
    pagerButtons.forEach((button, i) => {
      const active = i === index;
      button.classList.toggle("is-active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
  }

  function goToPage(index, source = "pager") {
    const target = Number(index);
    if (!Number.isInteger(target) || target < 0 || target >= PAGES.length) {
      return false;
    }

    ensureAudioStarted();
    // 页点切换永远以最后一次点击为准：先收尾当前转场，再切到新目标。
    if (state.transitioning) finishPageTurn(performance.now());

    if (target === state.current) {
      if (!state.introGone) {
        if (!state.started) dismissIntro("forward", 0.7, { quick: true });
        else expediteIntro();
      }
      if (pagerButtons.length) setPager(state.current);
      return false;
    }

    const wrapForward = state.current === FINAL_PAGE && target === 0;
    const direction = wrapForward || target > state.current ? "forward" : "backward";
    if (!state.introGone) {
      if (!state.started) dismissIntro(direction, 0.7, { quick: true });
      else expediteIntro();
    }

    const started = startPageTurn(target, direction, 0.62, source, {
      duration: PAGER_SWITCH_MS,
    });
    if (started) {
      if (pagerButtons.length) setPager(target);
      emitWind(direction, 0.62);
    }
    return started;
  }

  function triggerWind(direction, strength, source = "swipe") {
    if (state.transitioning) return false;
    ensureAudioStarted();

    if (!state.started) {
      direction = "forward";
      dismissIntro(direction, strength);
    }

    const target =
      direction === "forward"
        ? (state.current + 1) % PAGES.length
        : state.current - 1;

    if (target < 0) {
      emitWind(direction, strength);
      return false;
    }

    const started = startPageTurn(target, direction, strength, source);
    if (started) emitWind(direction, strength);
    return started;
  }

  function startPageTurn(target, direction, strength, source, options = {}) {
    if (state.transitioning) return false;
    if (target === state.current) return false;

    cancelPreload();
    const now = performance.now();
    const incoming = 1 - state.activeLayer;
    const outgoing = state.activeLayer;
    const inLayer = layers[incoming];
    const outLayer = layers[outgoing];

    preparePage(incoming, target, { preload: "auto" });
    inLayer.video.loop = target !== FINAL_PAGE;
    try {
      inLayer.video.currentTime = 0;
    } catch (_) {
      /* noop */
    }
    inLayer.video.classList.remove("is-playing");
    playVideo(inLayer.video);

    if (!outLayer.video.ended) {
      outLayer.video.loop = false;
      playVideo(outLayer.video);
    }

    setLayerOrder(outgoing, incoming);
    inLayer.el.style.clipPath = "none";
    outLayer.el.style.clipPath = "none";

    frame.dataset.tone = PAGES[target].tone;
    hideChapter();

    const requestedDuration = Number(options.duration);
    const duration = clamp(
      Number.isFinite(requestedDuration) ? requestedDuration : 1900 - strength * 600,
      280,
      2600
    );
    state.transitioning = true;
    const transition = {
      target,
      direction,
      strength,
      source,
      incoming,
      outgoing,
      startedAt: now,
      duration,
    };
    state.transition = transition;
    transition.timer = setTimeout(() => {
      if (state.transition === transition) finishPageTurn(performance.now());
    }, duration + TRANSITION_WATCHDOG_MS);

    frame.classList.add("is-turning");
    updatePaperEdge(0, direction, strength, now);
    return true;
  }

  function updateTransition(now) {
    const transition = state.transition;
    if (!transition) return;
    const raw = clamp(
      (now - transition.startedAt) / transition.duration,
      0,
      1
    );
    const eased = easeInOutCubic(raw);
    updatePaperEdge(eased, transition.direction, transition.strength, now);
    if (raw >= 1) finishPageTurn(now);
  }

  function edgePoints(eased, direction, strength, now) {
    const width = state.frameWidth;
    const height = state.frameHeight;
    const forward = direction === "forward";
    const base = forward
      ? width + 22 - (width + 44) * eased
      : -22 + (width + 44) * eased;
    const amp = (5 + strength * 15) * Math.sin(Math.PI * eased);
    const phase = now * 0.0042;
    const points = [];
    const steps = 30;

    for (let i = 0; i <= steps; i++) {
      const y = (height * i) / steps;
      const x =
        base +
        Math.sin(y * 0.018 + phase) * amp * 0.68 +
        Math.sin(y * 0.061 - phase * 0.7 + 1.2) * amp * 0.24 +
        Math.sin(y * 0.13 + phase * 1.3) * amp * 0.08;
      points.push({ x, y });
    }
    return points;
  }

  function updatePaperEdge(eased, direction, strength, now) {
    const transition = state.transition;
    if (!transition) return;
    const points = edgePoints(eased, direction, strength, now);
    const outgoing = layers[transition.outgoing];
    const width = state.frameWidth;
    const height = state.frameHeight;
    const forward = direction === "forward";

    const asPercent = (point) =>
      `${((point.x / width) * 100).toFixed(3)}% ${((point.y / height) * 100).toFixed(3)}%`;

    const parts = forward ? ["0% 0%"] : ["100% 0%"];
    points.forEach((point) => parts.push(asPercent(point)));
    parts.push(forward ? "0% 100%" : "100% 100%");
    outgoing.el.style.clipPath = `polygon(${parts.join(", ")})`;

    const d = smoothPath(points);
    edgeLine.setAttribute("d", d);
    edgeCurl.setAttribute("d", d);

    const offset = forward ? -3.2 : 3.2;
    const hairlinePoints = points.map((point) => ({
      x: point.x + offset,
      y: point.y,
    }));
    edgeHairline.setAttribute("d", smoothPath(hairlinePoints));

    const fade = Math.sin(Math.PI * clamp(eased, 0, 1));
    const edgeFade = smoothstep(0, 0.08, eased) * (1 - smoothstep(0.9, 1, eased));
    edgeLine.style.opacity = (0.9 * edgeFade).toFixed(3);
    edgeHairline.style.opacity = (0.34 * edgeFade).toFixed(3);
    edgeCurl.style.opacity = (0.065 * fade * strength).toFixed(3);
  }

  function finishPageTurn(now) {
    const transition = state.transition;
    if (!transition) return;
    if (transition.timer) {
      clearTimeout(transition.timer);
      transition.timer = null;
    }

    const inLayer = layers[transition.incoming];
    const outLayer = layers[transition.outgoing];

    inLayer.el.style.clipPath = "none";
    outLayer.el.style.clipPath = "none";
    inLayer.el.style.zIndex = "2";
    outLayer.el.style.zIndex = "1";
    outLayer.video.pause();

    state.activeLayer = transition.incoming;
    state.current = transition.target;
    state.transitioning = false;
    state.transition = null;
    frame.classList.remove("is-turning");

    edgeCurl.setAttribute("d", "");
    edgeHairline.setAttribute("d", "");
    edgeLine.setAttribute("d", "");
    edgeCurl.style.opacity = "0";
    edgeHairline.style.opacity = "0";
    edgeLine.style.opacity = "0";

    applyPageMeta(state.current);
    setChapter(state.current, true);
    state.finaleFading = false;
    state.finaleEnded = false;

    if (state.current === FINAL_PAGE) {
      inLayer.video.loop = false;
      chapter.classList.remove("is-fading");
    } else {
      inLayer.video.loop = true;
    }

    playVideo(inLayer.video);
    schedulePreload();
    liveRegion.textContent = `第${state.current + 1}页，${PAGES[state.current].name}，${PAGES[state.current].time}。`;
  }

  /* -----------------------------
     第五页结尾
     ----------------------------- */
  function checkFinale(now) {
    if (state.current !== FINAL_PAGE || state.transitioning) return;
    const video = activeVideo();
    if (!video || !Number.isFinite(video.duration) || !video.duration) return;

    if (!state.finaleFading && video.currentTime > video.duration - 1.35) {
      state.finaleFading = true;
      chapter.classList.add("is-fading");
    }
    if (video.ended) {
      state.finaleEnded = true;
      chapter.classList.add("is-fading");
    }
  }

  /* -----------------------------
     声音开关
     ----------------------------- */
  function handleSoundToggle(event) {
    event.preventDefault();
    event.stopPropagation();

    if (!state.audio.started) {
      state.audio.muted = false;
      ensureAudioStarted();
      updateSoundUI();
      return;
    }

    setMasterMuted(!state.audio.muted);
  }

  /* -----------------------------
     Pointer / 键盘
     ----------------------------- */
  function isSoundTarget(target) {
    return target instanceof Element && Boolean(target.closest("#soundToggle"));
  }

  function isLeafTarget(target) {
    return target instanceof Element && Boolean(target.closest("#introLeafHit"));
  }

  function onPointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.isPrimary === false) return;
    if (isSoundTarget(event.target)) return;

    ensureAudioStarted();
    playCurrentPage();

    // 覆盖可能残留的旧指针状态，避免一次丢失 pointerup 后整页划动失灵。
    state.pointer = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startAt: performance.now(),
      onLeaf: !state.started && isLeafTarget(event.target),
    };
  }

  function onPointerMove(event) {
    if (!state.pointer || event.pointerId !== state.pointer.id) return;
    if (Math.abs(event.clientX - state.pointer.startX) > 6) {
      event.preventDefault();
    }
  }

  function onPointerUp(event) {
    if (!state.pointer || event.pointerId !== state.pointer.id) return;
    const pointer = state.pointer;
    state.pointer = null;

    const dx = event.clientX - pointer.startX;
    const dy = event.clientY - pointer.startY;
    const dt = Math.max(40, performance.now() - pointer.startAt);
    const moved = Math.abs(dx) > 12 || Math.abs(dy) > 12;

    if (pointer.onLeaf && !moved) {
      requestMicrophone();
      return;
    }

    if (state.transitioning) return;

    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy) * 1.12) {
      return;
    }

    const direction = state.started
      ? dx < 0
        ? "forward"
        : "backward"
      : "forward";
    const velocity = Math.abs(dx) / dt;
    const strength = clamp(
      0.26 +
        (Math.abs(dx) / Math.max(1, state.frameWidth * 0.62)) * 0.48 +
        Math.min(0.22, velocity * 0.5),
      0.26,
      1
    );

    triggerWind(direction, strength, "swipe");
  }

  function onPointerCancel() {
    state.pointer = null;
  }

  function onIntroLeafKeydown(event) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    ensureAudioStarted();
    requestMicrophone();
  }

  function onKeyDown(event) {
    if (state.transitioning) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    ensureAudioStarted();

    const direction = !state.started
      ? "forward"
      : event.key === "ArrowLeft"
        ? "forward"
        : "backward";
    triggerWind(direction, 0.58, "keyboard");
  }

  /* -----------------------------
     初始化与循环
     ----------------------------- */
  function tick(now) {
    state.lastFrameAt = now;
    if (state.transition) updateTransition(now);
    if (state.audio.mic.active) sampleMicrophone(now);
    if (state.current === FINAL_PAGE && !state.transitioning) checkFinale(now);
    requestAnimationFrame(tick);
  }

  function init() {
    syncSizes();

    preparePage(0, 0, { preload: "auto" });
    layers[0].el.style.zIndex = "2";
    layers[1].el.style.zIndex = "1";
    playVideo(layers[0].video);

    hideChapter();
    updateSoundUI();
    buildPager();
    applyPageMeta(0);

    intro.classList.remove("is-blown", "is-gone", "is-visible", "is-quick");
    introLeafHit.disabled = false;
    requestAnimationFrame(() => intro.classList.add("is-visible"));

    window.addEventListener("resize", () => {
      syncSizes();
    });

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerCancel);
    window.addEventListener("contextmenu", (event) => event.preventDefault());
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("blur", onPointerCancel);

    soundToggle.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });
    soundToggle.addEventListener("click", handleSoundToggle);
    introLeafHit.addEventListener("keydown", onIntroLeafKeydown);

    layers.forEach((layer) => {
      layer.video.addEventListener("playing", () => {
        layer.video.classList.add("is-playing");
      });
      layer.video.addEventListener("error", () => {
        layer.video.classList.remove("is-playing");
      });
      layer.video.addEventListener("timeupdate", () => {
        if (layer.video === activeVideo()) checkFinale(performance.now());
      });
      layer.video.addEventListener("ended", () => {
        if (layer.video === activeVideo() && state.current === FINAL_PAGE) {
          state.finaleEnded = true;
          chapter.classList.add("is-fading");
        }
      });
    });

    bgm.addEventListener("ended", loopMusicFromOffset);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        state.pointer = null;
        return;
      }
      const ctx = state.audio.ctx;
      if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
      if (state.audio.started) {
        bgm.play().catch(() => {});
      }
      playCurrentPage();
    });

    requestAnimationFrame(tick);

    window.__WIND__ = {
      pages: PAGES,
      trigger: triggerWind,
      breeze: triggerLeafBreeze,
      goToPage,
      goTo(index, options = {}) {
        if (index < 0 || index >= PAGES.length) return false;
        if (state.transitioning) return false;
        if (!state.started) {
          dismissIntro(index >= state.current ? "forward" : "backward", 0.7);
        }
        hideChapter();
        const direction = options.direction || (index >= state.current ? "forward" : "backward");
        return startPageTurn(index, direction, options.strength || 0.7, "debug");
      },
      getState() {
        return {
          current: state.current,
          transitioning: state.transitioning,
          started: state.started,
          introGone: state.introGone,
          chapterVisible: chapter.classList.contains("is-visible"),
          chapterFading: chapter.classList.contains("is-fading"),
          micReady: state.micReady,
          micActive: state.audio.mic.active,
          micDebug: {
            rms: state.audio.mic.lastRms || 0,
            flatness: state.audio.mic.lastFlatness || 0,
            centroid: state.audio.mic.lastCentroid || 0,
            zcr: state.audio.mic.lastZcr || 0,
            threshold: state.audio.mic.lastThreshold || 0,
            armed: state.audio.mic.armed,
          },
          audioStarted: state.audio.started,
          audioMuted: state.audio.muted,
          audioContextState: state.audio.ctx ? state.audio.ctx.state : null,
          musicGain: state.audio.musicGain ? state.audio.musicGain.gain.value : null,
          masterGain: state.audio.masterGain ? state.audio.masterGain.gain.value : null,
          activeLayer: state.activeLayer,
          pageLeaves: activeLayer().leaves ? activeLayer().leaves.childElementCount : 0,
          leafAnimations: activeLayer().leaves
            ? [...activeLayer().leaves.children].filter((el) => el.getAnimations().length > 0).length
            : 0,
        };
      },
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
