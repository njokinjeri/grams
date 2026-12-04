import { lerp } from '../config/themes';
import { emitFromBottomBar, emitFromHornMouth, updateParticles } from '../particles/particleSystem';
import { refreshCachedAnchors, scheduleAnchorRefresh, stageState } from '../state/stageState';
import { FRAGMENT_SHADER_SRC, VERTEX_SHADER_SRC } from './shaders';

interface ShaderUniforms {
  u_resolution: WebGLUniformLocation | null;
  u_time: WebGLUniformLocation | null;
  u_surfaceMix: WebGLUniformLocation | null;
  u_liquidStyleMix: WebGLUniformLocation | null;
  u_c1: WebGLUniformLocation | null;
  u_c2: WebGLUniformLocation | null;
  u_c3: WebGLUniformLocation | null;
  u_c4: WebGLUniformLocation | null;
}

let canvas: HTMLCanvasElement | null = null;
let gl: WebGLRenderingContext | null = null;
let program: WebGLProgram | null = null;
let uniforms: Partial<ShaderUniforms> = {};
let webglReady = false;
let dynamicScale = 1.0;

let simTime = 0;
let hornEmitAccum = 0;
let bottomEmitAccum = 0;
let prevTimestamp = performance.now();

function compileShader(glCtx: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  try {
    const shader = glCtx.createShader(type);
    if (!shader) return null;
    glCtx.shaderSource(shader, source);
    glCtx.compileShader(shader);
    if (!glCtx.getShaderParameter(shader, glCtx.COMPILE_STATUS)) {
      glCtx.deleteShader(shader);
      return null;
    }
    return shader;
  } catch (_err) {
    return null;
  }
}

export function initWebGL(): void {
  webglReady = false;
  program = null;
  uniforms = {};
  if (!gl) return;

  try {
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return;
    }

    const posBuffer = gl.createBuffer();
    if (!posBuffer) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    gl.useProgram(prog);
    const posLoc = gl.getAttribLocation(prog, 'a_position');
    if (posLoc >= 0) {
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
    }

    program = prog;
    uniforms = {
      u_resolution: gl.getUniformLocation(prog, 'u_resolution'),
      u_time: gl.getUniformLocation(prog, 'u_time'),
      u_surfaceMix: gl.getUniformLocation(prog, 'u_surfaceMix'),
      u_liquidStyleMix: gl.getUniformLocation(prog, 'u_liquidStyleMix'),
      u_c1: gl.getUniformLocation(prog, 'u_c1'),
      u_c2: gl.getUniformLocation(prog, 'u_c2'),
      u_c3: gl.getUniformLocation(prog, 'u_c3'),
      u_c4: gl.getUniformLocation(prog, 'u_c4')
    };
    webglReady = true;
  } catch (_err) {
    webglReady = false;
    program = null;
  }
}

export function resizeGL(): void {
  refreshCachedAnchors();
  if (!gl || !canvas) return;
  try {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.0) * dynamicScale;
    const width = Math.max(1, Math.floor((window.innerWidth || 1) * dpr));
    const height = Math.max(1, Math.floor((window.innerHeight || 1) * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
  } catch (_err) {}
}

function renderLoop(now: number): void {
  try {
    const currentNow = typeof now === 'number' ? now : performance.now();
    const rawDeltaMs = Math.max(currentNow - prevTimestamp, 0);
    const dt = Math.min(rawDeltaMs / 1000, 0.1);
    prevTimestamp = currentNow;

    if (document.hidden) {
      requestAnimationFrame(renderLoop);
      return;
    }

    if (rawDeltaMs > 28 && dynamicScale > 0.5) {
      dynamicScale = Math.max(0.5, +(dynamicScale - 0.15).toFixed(2));
      resizeGL();
    } else if (rawDeltaMs < 18 && dynamicScale < 1.0) {
      dynamicScale = Math.min(1.0, +(dynamicScale + 0.05).toFixed(2));
      resizeGL();
    }

    const colorDamp = 1 - Math.exp(-dt * 2.4);
    const modeDamp = 1 - Math.exp(-dt * 3.2);

    for (let i = 0; i < 4; i++) {
      stageState.currentColors[i][0] = lerp(stageState.currentColors[i][0], stageState.targetColors[i][0], colorDamp);
      stageState.currentColors[i][1] = lerp(stageState.currentColors[i][1], stageState.targetColors[i][1], colorDamp);
      stageState.currentColors[i][2] = lerp(stageState.currentColors[i][2], stageState.targetColors[i][2], colorDamp);
    }

    stageState.currentSurfaceMix = lerp(stageState.currentSurfaceMix, stageState.targetSurfaceMix, modeDamp);
    stageState.currentLiquidStyleMix = lerp(stageState.currentLiquidStyleMix, stageState.targetLiquidStyleMix, modeDamp);
    simTime += dt * 0.36;

    if (webglReady && gl && program && canvas) {
      gl.useProgram(program);
      if (uniforms.u_resolution) gl.uniform2f(uniforms.u_resolution, canvas.width, canvas.height);
      if (uniforms.u_time) gl.uniform1f(uniforms.u_time, simTime);
      if (uniforms.u_surfaceMix) gl.uniform1f(uniforms.u_surfaceMix, stageState.currentSurfaceMix);
      if (uniforms.u_liquidStyleMix) gl.uniform1f(uniforms.u_liquidStyleMix, stageState.currentLiquidStyleMix);
      if (uniforms.u_c1) gl.uniform3fv(uniforms.u_c1, stageState.currentColors[0]);
      if (uniforms.u_c2) gl.uniform3fv(uniforms.u_c2, stageState.currentColors[1]);
      if (uniforms.u_c3) gl.uniform3fv(uniforms.u_c3, stageState.currentColors[2]);
      if (uniforms.u_c4) gl.uniform3fv(uniforms.u_c4, stageState.currentColors[3]);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    hornEmitAccum += dt;
    bottomEmitAccum += dt;

    if (hornEmitAccum >= (stageState.isPlaying ? 0.6 : 0.95)) {
      hornEmitAccum = 0;
      emitFromHornMouth(stageState.isPlaying ? 2 : 1);
    }
    if (bottomEmitAccum >= 1.6) {
      bottomEmitAccum = 0;
      emitFromBottomBar(1);
    }

    updateParticles(dt);
  } catch (_err) {}
  requestAnimationFrame(renderLoop);
}

export function startRenderer(): void {
  canvas = document.getElementById('glCanvas') as HTMLCanvasElement | null;
  try {
    if (canvas) {
      gl = (canvas.getContext('webgl', { antialias: true, alpha: false }) ||
        canvas.getContext('experimental-webgl', { antialias: true, alpha: false })) as WebGLRenderingContext | null;
    }
  } catch (_err) {
    gl = null;
  }

  if (canvas) {
    canvas.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
        webglReady = false;
      },
      false
    );
    canvas.addEventListener(
      'webglcontextrestored',
      () => {
        initWebGL();
        resizeGL();
      },
      false
    );
  }

  let resizeTimer: number | undefined;
  window.addEventListener(
    'resize',
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resizeGL, 100);
    },
    { passive: true }
  );

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      hornEmitAccum = 0;
      bottomEmitAccum = 0;
    } else {
      prevTimestamp = performance.now();
      scheduleAnchorRefresh();
    }
  });

  initWebGL();
  resizeGL();
  prevTimestamp = performance.now();
  requestAnimationFrame(renderLoop);
}
