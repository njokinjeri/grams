import {
  syncSpinVisuals,
  syncVisualReadout,
} from "../gramophone/gramophoneController";
import { emitFromHornMouth } from "../particles/particleSystem";
import { refreshCachedAnchors, stageState } from "../state/stageState";
import type { DrawerType, SourceTab } from "../types";

export function setActiveDrawer(drawerName: DrawerType): void {
  stageState.activeDrawer = drawerName;
  const sourceDrawer = document.getElementById("dock-source-drawer");
  const playerDrawer = document.getElementById("dock-player-drawer");
  const sourceBtn = document.getElementById("dock-source-btn");
  const playerBtn = document.getElementById("dock-player-btn");

  if (sourceDrawer)
    sourceDrawer.classList.toggle(
      "is-open",
      stageState.activeDrawer === "source",
    );
  if (playerDrawer)
    playerDrawer.classList.toggle(
      "is-open",
      stageState.activeDrawer === "player",
    );
  if (sourceBtn)
    sourceBtn.classList.toggle(
      "is-active",
      stageState.activeDrawer === "source",
    );
  if (playerBtn)
    playerBtn.classList.toggle(
      "is-active",
      stageState.activeDrawer === "player",
    );

  setTimeout(refreshCachedAnchors, 250);
}

export function toggleSourceDrawer(): void {
  if (stageState.activeDrawer === "source") {
    setActiveDrawer(stageState.isTrackLoaded ? "player" : null);
  } else {
    setActiveDrawer("source");
    if (stageState.activeSourceTab === "link") {
      setTimeout(() => {
        const inp = document.getElementById(
          "music-url-input",
        ) as HTMLInputElement | null;
        if (inp) inp.focus();
      }, 80);
    }
  }
}

export function togglePlayerDrawer(): void {
  if (!stageState.isTrackLoaded) return;
  setActiveDrawer(stageState.activeDrawer === "player" ? null : "player");
}

export function switchSourceTab(tab: SourceTab): void {
  stageState.activeSourceTab = tab === "file" ? "file" : "link";
  document
    .getElementById("tab-link")
    ?.classList.toggle("is-selected", stageState.activeSourceTab === "link");
  document
    .getElementById("tab-file")
    ?.classList.toggle("is-selected", stageState.activeSourceTab === "file");
  document
    .getElementById("panel-link")
    ?.classList.toggle("is-selected", stageState.activeSourceTab === "link");
  document
    .getElementById("panel-file")
    ?.classList.toggle("is-selected", stageState.activeSourceTab === "file");

  if (stageState.activeSourceTab === "link") {
    setTimeout(() => {
      const inp = document.getElementById(
        "music-url-input",
      ) as HTMLInputElement | null;
      if (inp) inp.focus();
    }, 60);
  }
}

function ensureYouTubeApi(callback: () => void): void {
  if (window.YT && window.YT.Player) {
    callback();
    return;
  }
  const prevReady = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = function () {
    if (typeof prevReady === "function") prevReady();
    callback();
  };
  if (!document.getElementById("yt-iframe-api-script")) {
    const tag = document.createElement("script");
    tag.id = "yt-iframe-api-script";
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  }
}

export function destroyActivePlayers(): void {
  if (stageState.currentAudioElement) {
    stageState.currentAudioElement.pause();
    stageState.currentAudioElement = null;
  }
  if (stageState.currentObjectUrl) {
    URL.revokeObjectURL(stageState.currentObjectUrl);
    stageState.currentObjectUrl = null;
  }
  if (stageState.ytPlayer) {
    try {
      stageState.ytPlayer.destroy();
    } catch (_e) {}
    stageState.ytPlayer = null;
  }
}

export function applyPlaybackState(playing: boolean): void {
  stageState.isPlaying = Boolean(playing);
  if (stageState.isSpinning !== stageState.isPlaying) {
    stageState.isSpinning = stageState.isPlaying;
    syncSpinVisuals();
  }
  syncVisualReadout();
}

export function togglePlaybackState(): void {
  if (!stageState.isTrackLoaded) return;

  if (stageState.currentAudioElement) {
    if (stageState.currentAudioElement.paused) {
      stageState.currentAudioElement
        .play()
        .catch((e) => console.log("Playback prevented", e));
    } else {
      stageState.currentAudioElement.pause();
    }
    return;
  }

  if (
    stageState.ytPlayer &&
    typeof stageState.ytPlayer.getPlayerState === "function"
  ) {
    const state = stageState.ytPlayer.getPlayerState();
    if (state === 1 || state === 3) {
      stageState.ytPlayer.pauseVideo();
    } else {
      stageState.ytPlayer.playVideo();
    }
    return;
  }

  applyPlaybackState(!stageState.isPlaying);
}

function bindAudioEvents(audio: HTMLAudioElement): void {
  audio.addEventListener("play", () => applyPlaybackState(true));
  audio.addEventListener("pause", () => applyPlaybackState(false));
  audio.addEventListener("ended", () => applyPlaybackState(false));
}

export function closeMediaPlayer(): void {
  const playerSection = document.getElementById("dock-player-section");
  const content = document.getElementById("media-player-content");
  const gramophoneTitle = document.getElementById("gramophone-title");

  playerSection?.classList.remove("is-visible");
  destroyActivePlayers();
  if (content) content.innerHTML = "";

  stageState.isTrackLoaded = false;
  stageState.isPlaying = false;
  setActiveDrawer(null);

  if (gramophoneTitle) gramophoneTitle.textContent = "Grams Acoustic Stage";
  if (!stageState.isSpinning) {
    stageState.isSpinning = true;
    syncSpinVisuals();
  }
  syncVisualReadout();
}

function getYouTubeVideoId(url: string): string | null {
  const regExp =
    /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

function getSpotifyEmbedUrl(url: string): string | null {
  const spotifyRegex =
    /^(https?:\/\/)?(open\.spotify\.com)\/(track|album|playlist|artist)\/([a-zA-Z0-9]+)(.*)$/;
  const match = url.match(spotifyRegex);
  if (match)
    return `https://open.spotify.com/embed/${match[3]}/${match[4]}?utm_source=generator&theme=0`;
  return null;
}

function getSoundCloudEmbedUrl(url: string): string | null {
  if (url.includes("soundcloud.com")) {
    return `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%23c8f560&auto_play=true&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`;
  }
  return null;
}

function isDirectAudioUrl(url: string): boolean {
  return /\.(mp3|wav|ogg|oga|m4a|aac|flac|webm)(\?.*)?$/i.test(url);
}

function updateTrackTitles(title: string): void {
  const cleanTitle = title && title.trim() ? title.trim() : "External Track";
  const dockTitle = document.getElementById("dock-title");
  const gramophoneTitle = document.getElementById("gramophone-title");
  if (dockTitle) dockTitle.textContent = cleanTitle;
  if (gramophoneTitle) gramophoneTitle.textContent = cleanTitle;
  syncVisualReadout();
}

function finalizeMediaLoad(title: string, openPlayerDrawer = false): void {
  document.getElementById("dock-player-section")?.classList.add("is-visible");
  stageState.isTrackLoaded = true;
  updateTrackTitles(title);

  if (!stageState.currentAudioElement) {
    applyPlaybackState(true);
  }

  setActiveDrawer(openPlayerDrawer ? "player" : null);
  const urlInput = document.getElementById(
    "music-url-input",
  ) as HTMLInputElement | null;
  if (urlInput) urlInput.value = "";
}

export function loadMusicLink(): void {
  const urlInput = document.getElementById(
    "music-url-input",
  ) as HTMLInputElement | null;
  if (!urlInput) return;
  const url = urlInput.value.trim();
  if (!url) return;

  destroyActivePlayers();

  const content = document.getElementById("media-player-content");
  if (!content) return;

  let title = "External Media";
  let handled = false;
  const openPlayerDrawer = true;

  // 1. YouTube
  const ytId = getYouTubeVideoId(url);
  if (ytId) {
    title = "YouTube Track";
    content.innerHTML = `
      <div class="grams-embed-wrapper" id="yt-embed-wrapper">
        <div id="yt-player-target"></div>
      </div>
      <div id="yt-fallback" class="grams-fallback-msg" style="display: none;">
        <p>This video cannot play inside an embedded frame. Open it directly:</p>
        <a href="${url}" target="_blank" rel="noopener noreferrer">Open on YouTube</a>
      </div>
    `;
    handled = true;

    const playerVars: Record<string, string | number> = {
      autoplay: 1,
      rel: 0,
      modestbranding: 1,
      playsinline: 1,
    };
    if (
      window.location.protocol === "http:" ||
      window.location.protocol === "https:"
    ) {
      playerVars.origin = window.location.origin;
    }

    ensureYouTubeApi(() => {
      if (!window.YT) return;
      stageState.ytPlayer = new window.YT.Player("yt-player-target", {
        host: "https://www.youtube-nocookie.com",
        videoId: ytId,
        width: "100%",
        height: "100%",
        playerVars,
        events: {
          onReady: (event) => {
            try {
              const data = event.target.getVideoData();
              if (data && data.title) updateTrackTitles(data.title);
            } catch (_e) {}
            event.target.playVideo();
          },
          onStateChange: (event) => {
            if (event.data === 1) {
              applyPlaybackState(true);
              try {
                const data = event.target.getVideoData();
                if (data && data.title) updateTrackTitles(data.title);
              } catch (_e) {}
            } else if (event.data === 2 || event.data === 0) {
              applyPlaybackState(false);
            }
          },
          onError: () => {
            const fb = document.getElementById("yt-fallback");
            const wrap = document.getElementById("yt-embed-wrapper");
            if (fb) fb.style.display = "flex";
            if (wrap) wrap.style.display = "none";
            applyPlaybackState(false);
          },
        },
      });
    });
  }

  // 2. Direct Audio Link (.mp3, .wav, .ogg, .m4a, etc.)
  if (!handled && isDirectAudioUrl(url)) {
    try {
      const parsed = new URL(url);
      title = decodeURIComponent(
        parsed.pathname.split("/").pop() || "Audio Stream",
      );
    } catch (_e) {
      title = "Audio Stream";
    }
    content.innerHTML = `
      <div class="grams-audio-wrapper">
        <audio id="remote-audio-player" class="grams-audio-player" controls autoplay src="${url}"></audio>
      </div>
    `;
    stageState.currentAudioElement = document.getElementById(
      "remote-audio-player",
    ) as HTMLAudioElement | null;
    if (stageState.currentAudioElement) {
      bindAudioEvents(stageState.currentAudioElement);
    }
    handled = true;
  }

  // 3. Spotify
  const spotifyEmbedUrl = getSpotifyEmbedUrl(url);
  if (!handled && spotifyEmbedUrl) {
    title = "Spotify Track";
    content.innerHTML = `
      <div id="spotify-fallback" class="grams-fallback-msg" style="display: none;">
        <p>Spotify embeds require an http/https host. Open directly:</p>
        <a href="${url}" target="_blank" rel="noopener noreferrer">Open on Spotify</a>
      </div>
      <iframe 
        id="spotify-iframe"
        style="border-radius:12px; width:100%; height:152px; display:block;" 
        src="${spotifyEmbedUrl}" 
        frameBorder="0" 
        allowfullscreen="" 
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" 
        loading="lazy">
      </iframe>
    `;
    handled = true;

    if (window.location.protocol === "file:") {
      const fb = document.getElementById("spotify-fallback");
      const iframe = document.getElementById("spotify-iframe");
      if (fb) fb.style.display = "flex";
      if (iframe) iframe.style.display = "none";
    }
  }

  // 4. SoundCloud
  const soundcloudEmbedUrl = getSoundCloudEmbedUrl(url);
  if (!handled && soundcloudEmbedUrl) {
    title = "SoundCloud Track";
    content.innerHTML = `
      <div class="grams-embed-wrapper" style="height: 152px;">
        <iframe 
          width="100%" 
          height="152" 
          scrolling="no" 
          frameborder="no" 
          allow="autoplay" 
          src="${soundcloudEmbedUrl}">
        </iframe>
      </div>
    `;
    handled = true;
  }

  // 5. Fallback for other links
  if (!handled) {
    title = "External Link";
    content.innerHTML = `
      <div class="grams-fallback-msg">
        <p>Direct playback isn't available for this link format, but you can open it in a new tab.</p>
        <a href="${url}" target="_blank" rel="noopener noreferrer">Open External Link</a>
      </div>
    `;
  }

  finalizeMediaLoad(title, openPlayerDrawer);
  for (let i = 0; i < 5; i++) emitFromHornMouth(1);
}

export function loadMusicFile(event: Event): void {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  destroyActivePlayers();

  const content = document.getElementById("media-player-content");
  if (!content) return;

  stageState.currentObjectUrl = URL.createObjectURL(file);

  content.innerHTML = `
    <div class="grams-audio-wrapper">
      <audio id="local-audio-player" class="grams-audio-player" controls autoplay>
        <source src="${stageState.currentObjectUrl}" type="${file.type}">
      </audio>
    </div>
  `;

  stageState.currentAudioElement = document.getElementById(
    "local-audio-player",
  ) as HTMLAudioElement | null;
  if (stageState.currentAudioElement) {
    bindAudioEvents(stageState.currentAudioElement);
  }

  applyPlaybackState(true);
  finalizeMediaLoad(file.name, false);

  for (let i = 0; i < 8; i++) emitFromHornMouth(1);
  input.value = "";
}
