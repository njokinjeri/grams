export type ThemeKey = "thermal" | "chrome" | "acidLime" | "coral" | "aura";
export type SurfaceMode = "grainy" | "liquid";
export type LiquidStyle = "chrome" | "soft";
export type DrawerType = "source" | "player" | null;
export type SourceTab = "link" | "file";

export type RgbNorm = [number, number, number];
export type ThemePalette = [string, string, string, string];

export interface AnchorPoint {
  x: number;
  y: number;
  valid: boolean;
}

export interface CachedAnchors {
  horn: AnchorPoint;
  bottom: AnchorPoint;
}

export interface Particle {
  el: HTMLDivElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  age: number;
  maxAge: number;
}

export interface ParticleSpawnOptions {
  forceBubble?: boolean;
  spreadX?: number;
  spreadY?: number;
}

export interface YouTubePlayerInstance {
  destroy(): void;
  getPlayerState(): number;
  playVideo(): void;
  pauseVideo(): void;
  getVideoData(): { title?: string };
}

export interface YouTubePlayerEvent {
  target: YouTubePlayerInstance;
  data: number;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        elementId: string,
        options: {
          host?: string;
          videoId: string;
          width?: string;
          height?: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (event: YouTubePlayerEvent) => void;
            onStateChange?: (event: YouTubePlayerEvent) => void;
            onError?: () => void;
          };
        },
      ) => YouTubePlayerInstance;
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}
