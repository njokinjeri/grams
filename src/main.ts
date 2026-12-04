import "./styles/grams.css";
import {
  selectTheme,
  setGramophoneVisibility,
  setLiquidStyle,
  setSurfaceMode,
  syncSpinVisuals,
  syncVisualReadout,
  toggleGramophoneSpin,
  toggleGramophoneVisibility,
} from "./gramophone/gramophoneController";
import {
  closeMediaPlayer,
  loadMusicFile,
  loadMusicLink,
  switchSourceTab,
  togglePlaybackState,
  togglePlayerDrawer,
  toggleSourceDrawer,
} from "./media/mediaController";
import { emitFromBottomBar } from "./particles/particleSystem";
import { startRenderer } from "./webgl/webglRenderer";

function bindUiEvents(): void {
  document
    .getElementById("gramophone-toggle-btn")
    ?.addEventListener("click", toggleGramophoneVisibility);
  document
    .getElementById("btnGrainy")
    ?.addEventListener("click", () => setSurfaceMode("grainy"));
  document
    .getElementById("btnLiquid")
    ?.addEventListener("click", () => setSurfaceMode("liquid"));
  document
    .getElementById("btnChrome")
    ?.addEventListener("click", () => setLiquidStyle("chrome"));
  document
    .getElementById("btnSoft")
    ?.addEventListener("click", () => setLiquidStyle("soft"));

  document.getElementById("themeSelect")?.addEventListener("change", (e) => {
    selectTheme((e.target as HTMLSelectElement).value);
  });

  document
    .getElementById("close-gramophone-btn")
    ?.addEventListener("click", () => {
      setGramophoneVisibility(false);
    });

  document
    .getElementById("gramophone-stage-btn")
    ?.addEventListener("click", () => {
      toggleGramophoneSpin(togglePlaybackState);
    });

  document
    .getElementById("dock-icon")
    ?.addEventListener("click", togglePlaybackState);
  document
    .getElementById("dock-source-btn")
    ?.addEventListener("click", toggleSourceDrawer);
  document
    .getElementById("dock-player-btn")
    ?.addEventListener("click", togglePlayerDrawer);
  document
    .getElementById("dock-close-btn")
    ?.addEventListener("click", closeMediaPlayer);

  document
    .getElementById("tab-link")
    ?.addEventListener("click", () => switchSourceTab("link"));
  document
    .getElementById("tab-file")
    ?.addEventListener("click", () => switchSourceTab("file"));

  document
    .getElementById("music-url-input")
    ?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") loadMusicLink();
    });
  document
    .getElementById("load-link-btn")
    ?.addEventListener("click", loadMusicLink);

  document
    .getElementById("upload-dropzone-btn")
    ?.addEventListener("click", () => {
      document.getElementById("music-file-input")?.click();
    });
  document
    .getElementById("music-file-input")
    ?.addEventListener("change", loadMusicFile);
}

function startGramsStage(): void {
  try {
    bindUiEvents();
    selectTheme("thermal");
    syncSpinVisuals();
    syncVisualReadout();
    startRenderer();
    emitFromBottomBar(2);
  } catch (_err) {}
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startGramsStage, {
    once: true,
  });
} else {
  startGramsStage();
}
