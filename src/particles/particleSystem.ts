import { GRAMS_THEMES, hexToRgba } from "../config/themes";
import { refreshCachedAnchors, stageState } from "../state/stageState";
import type { Particle, ParticleSpawnOptions } from "../types";

const NOTE_GLYPHS = ["♪", "♫", "♬"];
const activeParticles: Particle[] = [];
const MAX_ACTIVE_PARTICLES = 50;

export function spawnParticle(
  originX: number,
  originY: number,
  options: ParticleSpawnOptions = {},
): void {
  const particleLayer = document.getElementById("particle-layer");
  if (!particleLayer) return;

  while (activeParticles.length >= MAX_ACTIVE_PARTICLES) {
    const oldest = activeParticles.shift();
    if (oldest && oldest.el && oldest.el.parentNode) {
      oldest.el.parentNode.removeChild(oldest.el);
    }
  }

  const isBubble =
    options.forceBubble !== undefined
      ? options.forceBubble
      : Math.random() < 0.48;
  const el = document.createElement("div");
  el.className = "grams-particle " + (isBubble ? "grams-bubble" : "grams-note");

  const palette =
    GRAMS_THEMES[stageState.currentThemeKey] || GRAMS_THEMES.thermal;
  const size = isBubble ? 16 + Math.random() * 18 : 20 + Math.random() * 12;

  if (isBubble) {
    const c4Rgba = hexToRgba(palette[3], 0.5);
    const c3Rgba = hexToRgba(palette[2], 0.35);
    el.style.width = `${size.toFixed(1)}px`;
    el.style.height = `${size.toFixed(1)}px`;
    el.style.background = `radial-gradient(circle at 30% 28%, rgba(255, 255, 255, 0.9) 0%, ${c4Rgba} 38%, ${c3Rgba} 72%, rgba(255, 255, 255, 0.05) 100%)`;
  } else {
    const noteColor = palette[Math.floor(Math.random() * palette.length)];
    const glowRgba = hexToRgba(palette[0], 0.6);
    el.textContent =
      NOTE_GLYPHS[Math.floor(Math.random() * NOTE_GLYPHS.length)];
    el.style.fontSize = `${size.toFixed(1)}px`;
    el.style.color = noteColor;
    el.style.textShadow = `0 2px 12px rgba(0, 0, 0, 0.7), 0 0 20px ${glowRgba}`;
  }

  const startX = originX + (Math.random() - 0.5) * (options.spreadX || 30);
  const startY = originY + (Math.random() - 0.5) * (options.spreadY || 16);
  el.style.opacity = "0";
  el.style.transform = `translate3d(${startX.toFixed(1)}px, ${startY.toFixed(1)}px, 0)`;
  particleLayer.appendChild(el);

  activeParticles.push({
    el,
    x: startX,
    y: startY,
    vx: (Math.random() - 0.5) * 18,
    vy: -(40 + Math.random() * 30),
    swayAmp: 15 + Math.random() * 20,
    swayFreq: 1.35 + Math.random() * 1.1,
    phase: Math.random() * Math.PI * 2,
    age: 0,
    maxAge: 3.0 + Math.random() * 1.5,
  });
}

export function emitFromHornMouth(count = 1): void {
  if (!stageState.gramophoneVisible || !stageState.isSpinning) return;
  if (!stageState.cachedAnchors.horn.valid) refreshCachedAnchors();
  if (!stageState.cachedAnchors.horn.valid) return;
  for (let i = 0; i < count; i++) {
    spawnParticle(
      stageState.cachedAnchors.horn.x,
      stageState.cachedAnchors.horn.y,
      {
        spreadX: 24,
        spreadY: 20,
      },
    );
  }
}

export function emitFromBottomBar(count = 1): void {
  if (!stageState.cachedAnchors.bottom.valid) refreshCachedAnchors();
  if (!stageState.cachedAnchors.bottom.valid) return;
  for (let i = 0; i < count; i++) {
    spawnParticle(
      stageState.cachedAnchors.bottom.x,
      stageState.cachedAnchors.bottom.y,
      {
        spreadX: 30,
        spreadY: 12,
      },
    );
  }
}

export function updateParticles(dt: number): void {
  for (let i = activeParticles.length - 1; i >= 0; i--) {
    const p = activeParticles[i];
    p.age += dt;
    if (p.age >= p.maxAge) {
      if (p.el && p.el.parentNode) p.el.parentNode.removeChild(p.el);
      activeParticles.splice(i, 1);
      continue;
    }
    const progress = p.age / p.maxAge;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const swayX = Math.sin(p.age * p.swayFreq + p.phase) * p.swayAmp;
    const fadeIn = Math.min(1, progress / 0.18);
    const fadeOut = Math.max(0, 1 - Math.max(0, (progress - 0.65) / 0.35));
    const alpha = fadeIn * fadeOut * 0.92;
    p.el.style.opacity = alpha.toFixed(3);
    p.el.style.transform = `translate3d(${(p.x + swayX).toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
  }
}
