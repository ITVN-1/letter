const CORRECT_PASS = "1412";
const SONG_TITLE = "time machine - mj apanay (ft. aren park)";
const INTRO_DURATION_MS = 10000;
const TARGET_VOLUME = 0.55;
const FADE_IN_DURATION_MS = 2200;

const introGarden = document.getElementById("intro-garden");
const gardenCanvas = document.getElementById("garden-canvas");
const skipIntroBtn = document.getElementById("skip-intro");
const envelopeStage = document.getElementById("envelope-stage");
const envelopeWrapper = document.getElementById("envelope-wrapper");
const letterStage = document.getElementById("letter-stage");

const passForm = document.getElementById("pass-form");
const passInput = document.getElementById("pass-input");
const errorMsg = document.getElementById("error-msg");

const bgMusic = document.getElementById("bg-music");
const musicToast = document.getElementById("music-toast");
const musicTitleEl = document.getElementById("music-title");
const musicToggle = document.getElementById("music-toggle");

musicTitleEl.textContent = SONG_TITLE;

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function drawHydrangeaLeaf(ctx, length, width, angle, toneShift) {
  ctx.save();
  ctx.rotate(angle);

  const leafGrad = ctx.createLinearGradient(0, 0, length, 0);
  if (toneShift > 0) {
    leafGrad.addColorStop(0, "#245435");
    leafGrad.addColorStop(0.45, "#427d4a");
    leafGrad.addColorStop(1, "#7ab068");
  } else {
    leafGrad.addColorStop(0, "#193e2b");
    leafGrad.addColorStop(0.55, "#2f6440");
    leafGrad.addColorStop(1, "#558c56");
  }

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(length * 0.25, -width * 0.9, length * 0.72, -width * 0.65, length, 0);
  ctx.bezierCurveTo(length * 0.72, width * 0.65, length * 0.25, width * 0.9, 0, 0);
  ctx.fillStyle = leafGrad;
  ctx.fill();

  ctx.strokeStyle = "rgba(210, 240, 200, 0.28)";
  ctx.lineWidth = Math.max(0.8, length * 0.018);
  ctx.beginPath();
  ctx.moveTo(length * 0.05, 0);
  ctx.lineTo(length * 0.94, 0);
  ctx.stroke();

  ctx.strokeStyle = "rgba(210, 240, 200, 0.16)";
  ctx.lineWidth = Math.max(0.6, length * 0.012);
  for (let i = 1; i <= 4; i++) {
    const t = i * 0.18;
    const x = length * t;
    const span = width * Math.sin(t * Math.PI) * 0.68;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + length * 0.06, -span * 0.55, x + length * 0.13, -span);
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + length * 0.06, span * 0.55, x + length * 0.13, span);
    ctx.stroke();
  }

  ctx.restore();
}

function drawFloret(ctx, size, rotation, palette, lightAmount) {
  ctx.save();
  ctx.rotate(rotation);

  // Soft shadow underneath floret so layered petals pop with 3D fullness
  ctx.save();
  ctx.fillStyle = `rgba(22, 50, 92, ${0.22 - lightAmount * 0.08})`;
  for (let p = 0; p < 4; p++) {
    ctx.save();
    ctx.rotate((p * Math.PI) / 2);
    ctx.beginPath();
    ctx.ellipse(size * 0.44, size * 0.06, size * 0.42, size * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  const [baseDark, baseMid, baseLight, edgeGlow] = palette;

  for (let p = 0; p < 4; p++) {
    ctx.save();
    ctx.rotate((p * Math.PI) / 2 + (p % 2 === 0 ? 0.03 : -0.03));

    const petalGrad = ctx.createRadialGradient(
      size * 0.12, 0, size * 0.03,
      size * 0.44, 0, size * 0.56
    );
    if (lightAmount > 0.62) {
      petalGrad.addColorStop(0, baseMid);
      petalGrad.addColorStop(0.55, baseLight);
      petalGrad.addColorStop(1, edgeGlow);
    } else if (lightAmount > 0.32) {
      petalGrad.addColorStop(0, baseDark);
      petalGrad.addColorStop(0.58, baseMid);
      petalGrad.addColorStop(1, baseLight);
    } else {
      petalGrad.addColorStop(0, "#234c80");
      petalGrad.addColorStop(0.65, baseDark);
      petalGrad.addColorStop(1, baseMid);
    }

    const r = size * 0.92;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(r * 0.18, -r * 0.38, r * 0.72, -r * 0.48, r * 0.9, -r * 0.08);
    ctx.quadraticCurveTo(r * 0.96, 0, r * 0.9, r * 0.08);
    ctx.bezierCurveTo(r * 0.72, r * 0.48, r * 0.18, r * 0.38, 0, 0);
    ctx.closePath();
    ctx.fillStyle = petalGrad;
    ctx.fill();

    // Delicate sunlit petal rim
    ctx.strokeStyle = `rgba(242, 249, 255, ${0.22 + lightAmount * 0.34})`;
    ctx.lineWidth = Math.max(0.5, size * 0.026);
    ctx.stroke();

    // Subtle central vein
    ctx.strokeStyle = `rgba(38, 78, 128, ${0.14})`;
    ctx.lineWidth = Math.max(0.4, size * 0.018);
    ctx.beginPath();
    ctx.moveTo(r * 0.08, 0);
    ctx.quadraticCurveTo(r * 0.42, r * 0.02, r * 0.72, 0);
    ctx.stroke();

    ctx.restore();
  }

  // Tiny pearly hydrangea stamen bud at the center
  const centerGrad = ctx.createRadialGradient(-size * 0.03, -size * 0.03, 0, 0, 0, size * 0.13);
  centerGrad.addColorStop(0, "#fffdf0");
  centerGrad.addColorStop(0.55, lightAmount > 0.45 ? "#d9ecff" : "#8fbde8");
  centerGrad.addColorStop(1, "rgba(42, 82, 134, 0.7)");
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.2, size * 0.115), 0, Math.PI * 2);
  ctx.fillStyle = centerGrad;
  ctx.fill();

  ctx.restore();
}

const HYDRANGEA_PALETTES = [
  ["#3b73b0", "#69a6e0", "#a6d2f5", "#f2f9ff"], // sky cerulean
  ["#456fb3", "#77a5e3", "#b8d7f7", "#f5faff"], // classic blue
  ["#356aa3", "#5c99d6", "#9ac9f2", "#e8f5ff"], // deep azure
  ["#4e6eb5", "#86a3e3", "#c3d1f7", "#f3f6ff"], // soft periwinkle
  ["#3d78ad", "#70b0e0", "#b3dcf5", "#f4fbff"], // icy sky
];

function createHydrangeaSprite(seed, sizePx, blurPx = 0) {
  const rand = seededRandom(seed);
  const pad = Math.ceil(sizePx * 0.36);
  const total = sizePx + pad * 2;
  const sprite = document.createElement("canvas");
  sprite.width = total;
  sprite.height = total;
  const ctx = sprite.getContext("2d");

  const cx = total / 2;
  const cy = total / 2;
  const radius = sizePx * 0.42;
  const palette = HYDRANGEA_PALETTES[Math.floor(rand() * HYDRANGEA_PALETTES.length)];

  if (blurPx > 0) {
    ctx.filter = `blur(${blurPx}px)`;
  }

  // Lush serrated leaves tucked around the lower/back side of the bloom
  ctx.save();
  ctx.translate(cx, cy);
  const leafCount = 4 + Math.floor(rand() * 2);
  for (let i = 0; i < leafCount; i++) {
    const baseAngle = Math.PI * 0.15 + (i / (leafCount - 1)) * Math.PI * 0.95 + (rand() - 0.5) * 0.28;
    const leafLen = radius * (1.02 + rand() * 0.34);
    const leafWid = leafLen * (0.34 + rand() * 0.1);
    ctx.save();
    ctx.translate(Math.cos(baseAngle) * radius * 0.28, Math.sin(baseAngle) * radius * 0.22);
    drawHydrangeaLeaf(ctx, leafLen, leafWid, baseAngle, rand() > 0.4 ? 1 : -1);
    ctx.restore();
  }
  ctx.restore();

  // Deep ambient-occlusion dome so no awkward gaps show between florets
  const domeGrad = ctx.createRadialGradient(
    cx - radius * 0.26, cy - radius * 0.28, radius * 0.1,
    cx, cy, radius * 1.02
  );
  domeGrad.addColorStop(0, palette[2]);
  domeGrad.addColorStop(0.55, palette[0]);
  domeGrad.addColorStop(1, "#1e4573");
  ctx.beginPath();
  ctx.ellipse(cx, cy, radius * 0.98, radius * 0.92, 0, 0, Math.PI * 2);
  ctx.fillStyle = domeGrad;
  ctx.fill();

  // Golden-angle spiral distribution of 4-petaled florets across the dome
  const floretCount = 34 + Math.floor(rand() * 8);
  const florets = [];
  const goldenAngle = 2.3999632297;

  for (let i = 0; i < floretCount; i++) {
    const t = (i + 0.4) / floretCount;
    const rNorm = Math.sqrt(t);
    const theta = i * goldenAngle + rand() * 0.22;
    const fx = Math.cos(theta) * rNorm * radius * 0.92;
    const fy = Math.sin(theta) * rNorm * radius * 0.86;
    const z = Math.sqrt(Math.max(0.05, 1 - rNorm * rNorm * 0.88));

    // Sun comes from top-left (-0.65, -0.75)
    const dotLight = (-fx / radius) * 0.55 + (-fy / radius) * 0.62 + z * 0.45;
    const lightAmount = Math.max(0, Math.min(1, 0.45 + dotLight * 0.52 + (rand() - 0.5) * 0.12));

    florets.push({
      x: cx + fx,
      y: cy + fy,
      z,
      size: radius * (0.24 + 0.08 * z + rand() * 0.06),
      rot: rand() * Math.PI * 2,
      lightAmount,
      squash: 0.72 + 0.28 * z,
      squashAngle: theta,
    });
  }

  // Draw bottom/outer florets first so sunlit crown florets overlap naturally
  florets.sort((a, b) => (a.z * 0.7 + (a.y - cy) / radius * 0.3) - (b.z * 0.7 + (b.y - cy) / radius * 0.3));

  for (const f of florets) {
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.rotate(f.squashAngle);
    ctx.scale(f.squash, 1);
    ctx.rotate(-f.squashAngle);
    drawFloret(ctx, f.size, f.rot, palette, f.lightAmount);
    ctx.restore();
  }

  // Soft sunlit rim halo on upper-left crown
  const highlight = ctx.createRadialGradient(
    cx - radius * 0.32, cy - radius * 0.36, 0,
    cx - radius * 0.25, cy - radius * 0.28, radius * 0.8
  );
  highlight.addColorStop(0, "rgba(255, 255, 255, 0.26)");
  highlight.addColorStop(0.6, "rgba(220, 240, 255, 0.08)");
  highlight.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 1.02, 0, Math.PI * 2);
  ctx.fillStyle = highlight;
  ctx.fill();

  return sprite;
}

let introFrameId = null;
let introTimerId = null;
let introEnded = false;

function startHydrangeaIntro() {
  if (!gardenCanvas) return;
  const ctx = gardenCanvas.getContext("2d");

  let width = 0;
  let height = 0;
  let dpr = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    gardenCanvas.width = Math.floor(width * dpr);
    gardenCanvas.height = Math.floor(height * dpr);
    gardenCanvas.style.width = `${width}px`;
    gardenCanvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  // Build crisp & softly blurred offscreen hydrangea sprites once
  const sharpSprites = [101, 207, 319, 433, 547].map((s) => createHydrangeaSprite(s, 230, 0));
  const softSprites = [101, 319, 547].map((s) => createHydrangeaSprite(s, 210, 3.2));
  const bgSprites = [207, 433, 613].map((s) => createHydrangeaSprite(s, 170, 5.5));

  // Curated organic garden framing: leaves a luminous breathing pocket for "For Thanh Tú..."
  const layoutSpecs = [
    // Far hazy hillside layer (depth 0)
    { rx: 0.08, ry: 0.68, scale: 0.95, layer: 0, spriteIdx: 0, delay: 0.0 },
    { rx: 0.28, ry: 0.78, scale: 1.05, layer: 0, spriteIdx: 1, delay: 0.1 },
    { rx: 0.50, ry: 0.84, scale: 1.00, layer: 0, spriteIdx: 2, delay: 0.15 },
    { rx: 0.72, ry: 0.77, scale: 1.12, layer: 0, spriteIdx: 0, delay: 0.1 },
    { rx: 0.92, ry: 0.66, scale: 0.98, layer: 0, spriteIdx: 1, delay: 0.05 },
    { rx: 0.18, ry: 0.14, scale: 0.78, layer: 0, spriteIdx: 2, delay: 0.2 },
    { rx: 0.84, ry: 0.16, scale: 0.84, layer: 0, spriteIdx: 0, delay: 0.22 },

    // Midground crisp blooms (depth 1)
    { rx: 0.07, ry: 0.34, scale: 0.88, layer: 1, spriteIdx: 0, delay: 0.25 },
    { rx: 0.19, ry: 0.82, scale: 1.15, layer: 1, spriteIdx: 1, delay: 0.32 },
    { rx: 0.40, ry: 0.93, scale: 1.08, layer: 1, spriteIdx: 2, delay: 0.38 },
    { rx: 0.62, ry: 0.91, scale: 1.12, layer: 1, spriteIdx: 3, delay: 0.36 },
    { rx: 0.83, ry: 0.80, scale: 1.18, layer: 1, spriteIdx: 4, delay: 0.28 },
    { rx: 0.93, ry: 0.36, scale: 0.92, layer: 1, spriteIdx: 2, delay: 0.3 },
    { rx: 0.04, ry: 0.10, scale: 0.76, layer: 1, spriteIdx: 3, delay: 0.4 },
    { rx: 0.95, ry: 0.10, scale: 0.78, layer: 1, spriteIdx: 1, delay: 0.42 },
    { rx: 0.33, ry: 0.06, scale: 0.66, layer: 1, spriteIdx: 4, delay: 0.5 },
    { rx: 0.69, ry: 0.07, scale: 0.70, layer: 1, spriteIdx: 0, delay: 0.48 },

    // Foreground softly-blurred corner accents for rich parallax depth (depth 2)
    { rx: -0.02, ry: 0.90, scale: 1.65, layer: 2, spriteIdx: 0, delay: 0.18 },
    { rx: 1.02, ry: 0.92, scale: 1.72, layer: 2, spriteIdx: 1, delay: 0.2 },
    { rx: -0.03, ry: 0.54, scale: 1.25, layer: 2, spriteIdx: 2, delay: 0.28 },
    { rx: 1.03, ry: 0.56, scale: 1.28, layer: 2, spriteIdx: 0, delay: 0.32 },
  ];

  const clusters = layoutSpecs.map((spec, idx) => ({
    ...spec,
    swaySpeed: 0.45 + (idx % 5) * 0.09,
    swayAmp: spec.layer === 2 ? 10 : spec.layer === 1 ? 6 : 3.5,
    swayPhase: idx * 1.17,
    rotOffset: ((idx % 7) - 3) * 0.06,
  }));

  // Floating loose 4-petal hydrangea blossoms
  const rand = seededRandom(8842);
  const petals = Array.from({ length: 24 }, () => ({
    x: rand(),
    y: rand(),
    vx: 0.012 + rand() * 0.022,
    vy: 0.018 + rand() * 0.03,
    size: 9 + rand() * 14,
    rot: rand() * Math.PI * 2,
    rotSpeed: (rand() - 0.5) * 1.3,
    swayPhase: rand() * Math.PI * 2,
    palette: HYDRANGEA_PALETTES[Math.floor(rand() * HYDRANGEA_PALETTES.length)],
    alpha: 0.55 + rand() * 0.38,
  }));

  // Luminous sunlit bokeh orbs & pollen motes
  const bokeh = Array.from({ length: 20 }, () => ({
    x: rand(),
    y: rand(),
    r: 18 + rand() * 58,
    alpha: 0.08 + rand() * 0.14,
    drift: 0.004 + rand() * 0.008,
    phase: rand() * Math.PI * 2,
  }));

  const startTime = performance.now();

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function drawSkyAndHorizon(tSec) {
    const sky = ctx.createLinearGradient(0, 0, width * 0.55, height);
    sky.addColorStop(0, "#f5faff");
    sky.addColorStop(0.28, "#d4ebfc");
    sky.addColorStop(0.62, "#9bc6ea");
    sky.addColorStop(1, "#5c8db3");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Misty distant garden horizon wash
    const meadow = ctx.createLinearGradient(0, height * 0.54, 0, height);
    meadow.addColorStop(0, "rgba(105, 152, 175, 0)");
    meadow.addColorStop(0.45, "rgba(74, 124, 146, 0.24)");
    meadow.addColorStop(1, "rgba(38, 79, 98, 0.45)");
    ctx.fillStyle = meadow;
    ctx.fillRect(0, height * 0.54, width, height * 0.46);

    // Soft floating sunlight bokeh
    for (const b of bokeh) {
      const bx = ((b.x + tSec * b.drift * 0.4) % 1.15 - 0.075) * width;
      const by = (b.y + Math.sin(tSec * 0.5 + b.phase) * 0.025) * height;
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, b.r);
      g.addColorStop(0, `rgba(255, 255, 255, ${b.alpha})`);
      g.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function frame(now) {
    if (introEnded) return;
    const elapsed = (now - startTime) / 1000;
    const totalSec = INTRO_DURATION_MS / 1000;
    const progress = Math.min(elapsed / totalSec, 1);

    drawSkyAndHorizon(elapsed);

    // Gentle camera dolly-out for depth (scaled to account for sprite leaf padding)
    const baseUnit = Math.min(Math.max(Math.min(width, height) * 0.48, 220), 430);
    const cameraEase = easeOutCubic(progress);

    for (const c of clusters) {
      const appearT = Math.max(0, Math.min(1, (elapsed - c.delay) / 1.9));
      if (appearT <= 0) continue;
      const bloomEase = easeOutCubic(appearT);

      const sprite = c.layer === 0
        ? bgSprites[c.spriteIdx]
        : c.layer === 1
          ? sharpSprites[c.spriteIdx]
          : softSprites[c.spriteIdx];

      const parallaxDrift = c.layer === 2 ? 0.065 : c.layer === 1 ? 0.032 : 0.012;
      const cx = width * (0.5 + (c.rx - 0.5) * (1 + (1 - cameraEase) * parallaxDrift * 4));
      const cy = height * (0.5 + (c.ry - 0.5) * (1 + (1 - cameraEase) * parallaxDrift * 4));

      const swayX = Math.sin(elapsed * c.swaySpeed + c.swayPhase) * c.swayAmp;
      const swayY = Math.cos(elapsed * c.swaySpeed * 0.8 + c.swayPhase) * (c.swayAmp * 0.45);
      const swayRot = Math.sin(elapsed * c.swaySpeed * 0.7 + c.swayPhase) * 0.032;

      const drawSize = baseUnit * c.scale * (0.72 + 0.28 * bloomEase) * (1 + (1 - cameraEase) * (c.layer === 2 ? 0.14 : 0.05));

      ctx.save();
      ctx.globalAlpha = bloomEase * (c.layer === 0 ? 0.76 : c.layer === 1 ? 0.96 : 0.9);
      ctx.translate(cx + swayX, cy + swayY);
      ctx.rotate(c.rotOffset + swayRot);
      ctx.drawImage(sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
      ctx.restore();
    }

    // Drifting loose hydrangea florets crossing the breeze
    for (const p of petals) {
      const px = ((p.x + elapsed * p.vx + Math.sin(elapsed * 0.9 + p.swayPhase) * 0.035) % 1.16 - 0.08) * width;
      const py = ((p.y + elapsed * p.vy) % 1.16 - 0.08) * height;
      const fadeIn = Math.min(1, elapsed / 1.2);
      ctx.save();
      ctx.globalAlpha = p.alpha * fadeIn;
      ctx.translate(px, py);
      drawFloret(ctx, p.size, p.rot + elapsed * p.rotSpeed, p.palette, 0.76);
      ctx.restore();
    }

    introFrameId = requestAnimationFrame(frame);
  }

  introFrameId = requestAnimationFrame(frame);

  return function cleanup() {
    window.removeEventListener("resize", resize);
    if (introFrameId) {
      cancelAnimationFrame(introFrameId);
      introFrameId = null;
    }
  };
}

let cleanupIntro = null;

function finishIntro() {
  if (introEnded) return;
  introEnded = true;
  if (introTimerId) {
    clearTimeout(introTimerId);
    introTimerId = null;
  }
  introGarden.classList.add("fade-out");
  envelopeStage.classList.remove("hidden");
  passInput.focus();

  setTimeout(() => {
    introGarden.classList.add("hidden");
    if (cleanupIntro) {
      cleanupIntro();
      cleanupIntro = null;
    }
  }, 1200);
}

let toastTimer;
function showMusicToast() {
  musicToast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    musicToast.classList.remove("show");
  }, 4000);
}

let fadeFrameId = null;
function fadeVolumeTo(target, durationMs) {
  if (fadeFrameId) cancelAnimationFrame(fadeFrameId);

  const startVolume = bgMusic.volume;
  const delta = target - startVolume;
  const startTime = performance.now();

  function step(now) {
    const progress = Math.min((now - startTime) / durationMs, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    bgMusic.volume = Math.max(0, Math.min(1, startVolume + delta * eased));

    if (progress < 1) {
      fadeFrameId = requestAnimationFrame(step);
    } else if (target === 0) {
      bgMusic.pause();
    }
  }

  fadeFrameId = requestAnimationFrame(step);
}

function playMusicWithToast() {
  bgMusic.volume = 0;
  bgMusic.play()
    .then(() => {
      musicToggle.textContent = "♫";
      showMusicToast();
      fadeVolumeTo(TARGET_VOLUME, FADE_IN_DURATION_MS);
    })
    .catch(() => {
      musicToggle.textContent = "♪";
    });
}

cleanupIntro = startHydrangeaIntro();

introTimerId = setTimeout(finishIntro, INTRO_DURATION_MS);

if (skipIntroBtn) {
  skipIntroBtn.addEventListener("click", finishIntro);
}

passForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const value = passInput.value.trim();

  if (value === CORRECT_PASS) {
    errorMsg.textContent = "";
    envelopeWrapper.classList.add("opening");
    playMusicWithToast();

    setTimeout(() => {
      envelopeStage.classList.add("hidden");
      letterStage.classList.remove("hidden");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 650);
  } else {
    errorMsg.textContent = "Mật khẩu chưa đúng, thử lại nhé.";
    passForm.classList.remove("shake");
    void passForm.offsetWidth;
    passForm.classList.add("shake");
    passInput.value = "";
    passInput.focus();
  }
});

musicToggle.addEventListener("click", () => {
  if (bgMusic.paused) {
    playMusicWithToast();
  } else {
    musicToggle.textContent = "✕";
    fadeVolumeTo(0, 600);
  }
});
