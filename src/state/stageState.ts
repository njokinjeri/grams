import { GRAMS_THEMES, hexToRgbNorm } from "../config/themes";
import type {
  CachedAnchors,
  DrawerType,
  LiquidStyle,
  RgbNorm,
  SourceTab,
  SurfaceMode,
  ThemeKey,
  YouTubePlayerInstance,
} from "../types";

export interface StageState {
  currentColors: RgbNorm[];
  targetColors: RgbNorm[];
  surfaceMode: SurfaceMode;
  liquidStyle: LiquidStyle;
  currentThemeKey: ThemeKey;
  gramophoneVisible: boolean;
  isSpinning: boolean;
  isTrackLoaded: boolean;
  targetSurfaceMix: number;
  currentSurfaceMix: number;
  targetLiquidStyleMix: number;
  currentLiquidStyleMix: number;
  currentAudioElement: HTMLAudioElement | null;
  currentObjectUrl: string | null;
  ytPlayer: YouTubePlayerInstance | null;
  activeDrawer: DrawerType;
  activeSourceTab: SourceTab;
  isPlaying: boolean;
  cachedAnchors: CachedAnchors;
}

export const stageState: StageState = {
  currentColors: GRAMS_THEMES.thermal.map(hexToRgbNorm),
  targetColors: GRAMS_THEMES.thermal.map(hexToRgbNorm),
  surfaceMode: "grainy",
  liquidStyle: "chrome",
  currentThemeKey: "thermal",
  gramophoneVisible: true,
  isSpinning: true,
  isTrackLoaded: false,
  targetSurfaceMix: 0.0,
  currentSurfaceMix: 0.0,
  targetLiquidStyleMix: 0.0,
  currentLiquidStyleMix: 0.0,
  currentAudioElement: null,
  currentObjectUrl: null,
  ytPlayer: null,
  activeDrawer: null,
  activeSourceTab: "link",
  isPlaying: false,
  cachedAnchors: {
    horn: { x: 0, y: 0, valid: false },
    bottom: { x: 0, y: 0, valid: false },
  },
};

export function refreshCachedAnchors(): void {
  try {
    const svg = document.getElementById("gramophone-svg");
    if (svg && stageState.gramophoneVisible) {
      const rect = svg.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        stageState.cachedAnchors.horn.x = rect.left + rect.width * (130 / 340);
        stageState.cachedAnchors.horn.y = rect.top + rect.height * (62 / 245);
        stageState.cachedAnchors.horn.valid = true;
      } else {
        stageState.cachedAnchors.horn.valid = false;
      }
    } else {
      stageState.cachedAnchors.horn.valid = false;
    }

    const dockIcon = document.getElementById("dock-icon");
    if (dockIcon) {
      const bRect = dockIcon.getBoundingClientRect();
      if (bRect.width > 0 && bRect.height > 0) {
        stageState.cachedAnchors.bottom.x = bRect.left + bRect.width * 0.5;
        stageState.cachedAnchors.bottom.y = bRect.top + bRect.height * 0.5;
        stageState.cachedAnchors.bottom.valid = true;
      } else {
        stageState.cachedAnchors.bottom.valid = false;
      }
    }
  } catch (_err) {}
}

export function scheduleAnchorRefresh(): void {
  setTimeout(refreshCachedAnchors, 50);
}
