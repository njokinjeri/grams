import { GRAMS_THEMES, hexToRgbNorm } from "../config/themes";
import { emitFromHornMouth } from "../particles/particleSystem";
import { refreshCachedAnchors, stageState } from "../state/stageState";
import type {
  LiquidStyle,
  SurfaceMode,
  ThemeKey,
  ThemePalette,
} from "../types";

export function syncVisualReadout(): void {
  try {
    document
      .getElementById("btnLiquid")
      ?.classList.toggle("is-active", stageState.surfaceMode === "liquid");
    document
      .getElementById("btnGrainy")
      ?.classList.toggle("is-active", stageState.surfaceMode === "grainy");
    document
      .getElementById("btnSoft")
      ?.classList.toggle("is-active", stageState.liquidStyle === "soft");
    document
      .getElementById("btnChrome")
      ?.classList.toggle("is-active", stageState.liquidStyle === "chrome");

    const dockTitle = document.getElementById("dock-title");
    const dockSubtitle = document.getElementById("dock-subtitle");
    const sourceBtn = document.getElementById("dock-source-btn");
    const playerBtn = document.getElementById("dock-player-btn");
    const closeBtn = document.getElementById("dock-close-btn");
    const playerSection = document.getElementById("dock-player-section");
    const marqueeContainer = document.getElementById("dock-marquee-container");
    const iconSvg = document.getElementById("dock-icon-svg");

    if (
      !dockTitle ||
      !dockSubtitle ||
      !sourceBtn ||
      !playerBtn ||
      !closeBtn ||
      !playerSection ||
      !marqueeContainer ||
      !iconSvg
    ) {
      return;
    }

    if (stageState.isTrackLoaded) {
      sourceBtn.textContent = "Change";
      sourceBtn.className =
        "grams-dock-btn grams-dock-btn-ghost" +
        (stageState.activeDrawer === "source" ? " is-active" : "");
      playerBtn.style.display = "inline-block";
      closeBtn.style.display = "inline-block";
      playerSection.classList.add("is-visible");

      if (stageState.isPlaying) {
        iconSvg.innerHTML = `<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>`;
      } else {
        iconSvg.innerHTML = `<path d="M8 5v14l11-7z"/>`;
      }

      dockSubtitle.textContent = `${stageState.isPlaying ? "Playing" : "Paused"} · ${stageState.surfaceMode.toUpperCase()}`;

      if ((dockTitle.textContent ?? "").length > 24) {
        marqueeContainer.classList.add("is-scrolling");
      } else {
        marqueeContainer.classList.remove("is-scrolling");
      }
    } else {
      sourceBtn.textContent = "Load";
      sourceBtn.className =
        "grams-dock-btn" +
        (stageState.activeDrawer === "source" ? " is-active" : "");
      playerBtn.style.display = "none";
      closeBtn.style.display = "none";
      playerSection.classList.remove("is-visible");
      iconSvg.innerHTML = `<path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />`;
      dockTitle.textContent = "Ready to Play";
      dockSubtitle.textContent = "Tap Load to pick a track";
      marqueeContainer.classList.remove("is-scrolling");
    }
  } catch (_err) {}
}

export function setSurfaceMode(mode: SurfaceMode): void {
  stageState.surfaceMode = mode === "liquid" ? "liquid" : "grainy";
  stageState.targetSurfaceMix = stageState.surfaceMode === "liquid" ? 1.0 : 0.0;
  syncVisualReadout();
}

export function setLiquidStyle(style: LiquidStyle): void {
  stageState.liquidStyle = style === "soft" ? "soft" : "chrome";
  stageState.targetLiquidStyleMix =
    stageState.liquidStyle === "soft" ? 1.0 : 0.0;
  syncVisualReadout();
}

function setStopColor(id: string, color: string): void {
  const el = document.getElementById(id);
  if (el) el.setAttribute("stop-color", color);
}

export function syncGramophoneThemeSvg(palette: ThemePalette): void {
  setStopColor("auraStop1", palette[0]);
  setStopColor("auraStop2", palette[2]);
  setStopColor("hornGrad1", palette[3]);
  setStopColor("hornGrad2", palette[0]);
  setStopColor("hornGrad3", palette[1]);
  setStopColor("hornGrad4", palette[2]);
  setStopColor("hornMouthTint", palette[1]);
  setStopColor("labelGrad1", palette[0]);
  setStopColor("labelGrad2", palette[1]);
  setStopColor("labelGrad3", palette[2]);
}

export function selectTheme(key: string): void {
  const validKey = (key in GRAMS_THEMES ? key : "thermal") as ThemeKey;
  const palette = GRAMS_THEMES[validKey];
  stageState.currentThemeKey = validKey;
  stageState.targetColors = palette.map(hexToRgbNorm);

  const rootStyle = document.documentElement.style;
  rootStyle.setProperty("--theme-c1", palette[0]);
  rootStyle.setProperty("--theme-c2", palette[1]);
  rootStyle.setProperty("--theme-c3", palette[2]);
  rootStyle.setProperty("--theme-c4", palette[3]);

  syncGramophoneThemeSvg(palette);
  syncVisualReadout();
}

export function syncSpinVisuals(): void {
  const rotor = document.getElementById("record-rotor");
  const tonearm = document.getElementById("tonearm-assembly");
  const statusLabel = document.getElementById("gramophone-status-label");
  const subcaption = document.getElementById("gramophone-subcaption");

  if (rotor) {
    rotor.classList.toggle("rotor-spinning", stageState.isSpinning);
    rotor.classList.toggle("rotor-paused", !stageState.isSpinning);
  }
  if (tonearm) {
    tonearm.classList.toggle("tonearm-engaged", stageState.isSpinning);
    tonearm.classList.toggle("tonearm-parked", !stageState.isSpinning);
  }
  if (statusLabel) {
    statusLabel.textContent = stageState.isSpinning
      ? "GRAMOPHONE ♪ SPINNING"
      : "GRAMOPHONE ♪ PAUSED";
  }
  if (subcaption) {
    subcaption.textContent = stageState.isSpinning
      ? "Spinning ♪ Click gramophone to pause"
      : "Paused ♪ Click gramophone to spin";
  }
}

export function setGramophoneVisibility(visible: boolean): void {
  stageState.gramophoneVisible = Boolean(visible);
  const card = document.getElementById("gramophone-card");
  const toggleBtn = document.getElementById("gramophone-toggle-btn");
  if (card) card.classList.toggle("is-hidden", !stageState.gramophoneVisible);
  if (toggleBtn) {
    toggleBtn.setAttribute(
      "aria-pressed",
      String(stageState.gramophoneVisible),
    );
    toggleBtn.classList.toggle("is-active", stageState.gramophoneVisible);
  }
  refreshCachedAnchors();
}

export function toggleGramophoneVisibility(): void {
  setGramophoneVisibility(!stageState.gramophoneVisible);
}

export function toggleGramophoneSpin(onToggleTrackPlayback: () => void): void {
  if (stageState.isTrackLoaded) {
    onToggleTrackPlayback();
  } else {
    stageState.isSpinning = !stageState.isSpinning;
    stageState.isPlaying = stageState.isSpinning;
    syncSpinVisuals();
    syncVisualReadout();
  }

  if (stageState.isSpinning) {
    for (let i = 0; i < 3; i++) emitFromHornMouth(1);
  }
}
