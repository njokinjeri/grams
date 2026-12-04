# GRAMS ~ Visual & Acoustic Stage

<p align="center">
  <img src="./public/grams-cover.webp" alt="Grams Visual & Acoustic Stage" width="100%" />
</p>

**Grams** is an interactive WebGL visual synthesizer and acoustic stage built with TypeScript and Vite. Inspired by **Spotify's 2026 visual language**, it pairs real-time domain-warped fluid shaders and iridescent chrome aesthetics with a tactile vector gramophone and a multi-source audio dock.

---

<div align="center">

## Visual & Acoustic Showcase

<table>
  <thead>
    <tr>
      <th align="center">Shader Modes & Color Themes</th>
      <th align="center">Multi-Source Audio Dock</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="center">
        <img src="./public/grams-feature.gif" alt="Grams shader surface modes and themes" width="100%" />
      </td>
      <td align="center">
        <img src="./public/grams-music.gif" alt="Grams audio dock and gramophone sync" width="100%" />
      </td>
    </tr>
  </tbody>
</table>

</div>

---

## Capabilities

* **Real-Time WebGL Surface Engine:** Custom GLSL fragment shaders rendering domain-warped fluid fields (`Grainy` obsidian ribbons vs. `Liquid` surfaces) with smooth `Chrome` specular reflection and `Soft` stage blending.
* **Dynamic Theme Palettes:** Five curated 4-stop color palettes (`Thermal`, `Chrome`, `Acid Lime`, `Coral`, `Aura`) that smoothly interpolate across the WebGL canvas, SVG gramophone horn gradients, and floating particles.
* **Adaptive Frame Scaling:** Automatic device-pixel-ratio (`DPR`) throttling during frame drops and graceful WebGL context loss/recovery handling.
* **Interactive Vector Gramophone:** Click the turntable to engage or park the tonearm, toggle vinyl rotation, and sync spin state directly with active audio playback.
* **Horn & Dock Particle System:** Physics-driven musical glyphs (`♪`, `♫`, `♬`) and iridescent bubbles emitted from the gramophone horn mouth and bottom dock, scaling emission rate when tracks are playing.
* **Multi-Source Media Dock:**
  * **YouTube:** Embedded playback via the YouTube IFrame API (`youtube-nocookie.com`) with automatic title detection and state sync.
  * **Spotify & SoundCloud:** Responsive inline embeds for tracks, albums, and playlists.
  * **Direct Streams & Local Files:** Native HTML5 audio playback for `.mp3`, `.wav`, `.ogg`, `.m4a`, `.aac`, `.flac`, and local device uploads.

---

## Current Limitations

* **No Web Audio FFT Frequency Analysis:** Particle emission rate and shader motion respond to playback state (playing vs. paused) rather than live microphone/audio frequency bands, because cross-origin iframe embeds (YouTube, Spotify, SoundCloud) restrict direct `AudioContext` signal access.
* **Third-Party Embed Restrictions:**
  * YouTube videos with embedding disabled by the uploader fall back to an external link prompt.
  * Spotify embeds require serving over `http://` or `https://` (they will not render if opened directly via `file://`).
  * Spotify and SoundCloud iframes manage their own internal play/pause state independently of the dock's play/pause icon.
* **Single-Track Session State:** Tracks are loaded one at a time without a persistent queue, playlist storage, or scrubbing bar for external embeds.

---

## Project Structure

```text
grams/
├── public/
│   ├── favicon_io/                         # App favicons and web manifest
│   ├── grams-cover.webp                    # Cover image
│   ├── grams-feature.gif                   # Shader and theme demo
│   └── grams-music.gif                     # Audio dock demo
├── src/
│   ├── config/themes.ts                    # Color palettes and hex/RGB helpers
│   ├── gramophone/gramophoneController.ts  # Turntable spin, tonearm, and SVG theme sync
│   ├── media/mediaController.ts              # YouTube, Spotify, SoundCloud, audio, and file loading
│   ├── particles/particleSystem.ts           # Horn and dock note/bubble particles
│   ├── state/stageState.ts                 # Shared app state and anchor positions
│   ├── styles/grams.css                    # Layout, glassmorphism, and animations
│   ├── webgl/shaders.ts                    # GLSL vertex and fragment shaders
│   ├── webgl/webglRenderer.ts              # WebGL canvas loop and DPR scaling
│   ├── types.ts                            # TypeScript types and interfaces
│   └── main.ts                             # App startup and UI event bindings
├── index.html                              # DOM shell and inline gramophone SVG
├── package.json
└── tsconfig.json

```

## Install & Build
- npm install
- npm run dev
- npm run build

# Contributing & Iterations

Iterations and visual experiments are always welcome, feel free to fork, remix the shaders or palettes, and build on top of it however you like.

~`KEEP BUILDING`