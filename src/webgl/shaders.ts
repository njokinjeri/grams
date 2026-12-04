export const VERTEX_SHADER_SRC = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

export const FRAGMENT_SHADER_SRC = `
  precision highp float;
  varying vec2 v_uv;
  uniform vec2  u_resolution;
  uniform float u_time;
  uniform float u_surfaceMix;
  uniform float u_liquidStyleMix;
  uniform vec3  u_c1;
  uniform vec3  u_c2;
  uniform vec3  u_c3;
  uniform vec3  u_c4;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float val = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      val += amp * noise(p);
      p = rot * p * 1.92 + vec2(1.7, 9.2);
      amp *= 0.5;
    }
    return val;
  }

  float stageFbm(vec2 p) {
    float v = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      v += amp * noise(p);
      p *= 2.04;
      amp *= 0.5;
    }
    return v;
  }

  float fluidField(vec2 p, float t) {
    vec2 q = vec2(fbm(p + vec2(0.0, 0.0) + 0.13 * t), fbm(p + vec2(5.2, 1.3) - 0.10 * t));
    vec2 r = vec2(fbm(p + 2.3 * q + vec2(1.7, 9.2) + 0.15 * t), fbm(p + 2.3 * q + vec2(8.3, 2.8) - 0.12 * t));
    return fbm(p + 2.05 * r);
  }

  vec3 samplePalette(float x) {
    float t = fract(x);
    if (t < 0.25) return mix(u_c1, u_c2, t * 4.0);
    if (t < 0.50) return mix(u_c2, u_c3, (t - 0.25) * 4.0);
    if (t < 0.75) return mix(u_c3, u_c4, (t - 0.50) * 4.0);
    return mix(u_c4, u_c1, (t - 0.75) * 4.0);
  }

  void main() {
    vec2 aspect = vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0);
    vec2 uv = (v_uv - 0.5) * aspect;

    float t = u_time;
    float h = fluidField(uv * 1.6, t);
    float h2 = fluidField(uv * 1.35 + vec2(2.8, -1.9), -t * 0.7);
    vec3 baseObsidian = vec3(0.047, 0.047, 0.055);

    float flankOffset = (0.5 - abs(uv.x) * 0.75) * 0.42 + 0.22 * sin(uv.x * 2.8 + h2 * 3.2 + t * 0.2);
    float scatteredH = 0.58 * h + 0.42 * h2;
    float ribbonSignal = scatteredH * 1.35 + flankOffset * 0.45;

    float band1 = smoothstep(0.46, 0.56, ribbonSignal) * (1.0 - smoothstep(0.62, 0.76, ribbonSignal));
    float band2 = smoothstep(0.68, 0.78, ribbonSignal) * (1.0 - smoothstep(0.84, 0.96, ribbonSignal));
    float coreGlow = smoothstep(0.50, 0.95, ribbonSignal);

    const float ribbonIntensity = 0.78;
    vec3 thermalHue = samplePalette(scatteredH * 1.45 + t * 0.025 + u_liquidStyleMix * 0.09);
    vec3 thermalAccent = samplePalette(scatteredH * 1.45 + 0.35 + t * 0.025 + u_liquidStyleMix * 0.09);

    vec3 grainyCol = baseObsidian;
    grainyCol += thermalHue * (band1 * ribbonIntensity + coreGlow * mix(0.24, 0.34, u_liquidStyleMix) * ribbonIntensity);
    grainyCol += thermalAccent * (band2 * (ribbonIntensity * 1.08));
    grainyCol += vec3(0.95, 0.97, 1.0) * pow(max(band2, 0.0), 2.4) * mix(0.26, 0.14, u_liquidStyleMix) * ribbonIntensity;

    float eps = 0.008;
    float hx = fluidField((uv + vec2(eps, 0.0)) * 1.6, t);
    float hy = fluidField((uv + vec2(0.0, eps)) * 1.6, t);
    vec3 normal = normalize(vec3((h - hx) / eps * 0.24, (h - hy) / eps * 0.24, 1.0));
    vec3 viewDir = normalize(vec3(-uv * 0.45, 1.0));
    vec3 lightDir1 = normalize(vec3(0.65, 0.75, 0.85));
    vec3 lightDir2 = normalize(vec3(-0.7, -0.45, 0.65));

    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.6);
    float spec1 = pow(max(dot(normal, normalize(lightDir1 + viewDir)), 0.0), 28.0);
    float spec2 = pow(max(dot(normal, normalize(lightDir2 + viewDir)), 0.0), 14.0);

    vec3 envRefl = reflect(-viewDir, normal);
    float iridIndex = dot(normal.xy, vec2(1.4, 1.1)) * 0.65 + h * 1.2 + envRefl.x * 0.35;
    vec3 chromeTint = samplePalette(iridIndex + t * 0.022);

    vec3 metalBase = mix(vec3(0.06, 0.064, 0.072), vec3(0.22, 0.24, 0.28), smoothstep(0.25, 0.85, h));
    vec3 chromeCol = mix(metalBase, chromeTint * 0.88, fresnel * 0.85 + 0.18);
    chromeCol += chromeTint * spec2 * 0.55;
    chromeCol += mix(vec3(1.0), chromeTint, 0.35) * spec1 * 0.90;

    float st = t * 0.95;
    vec2 q = vec2(stageFbm(uv * 2.1 + vec2(0.0, st)), stageFbm(uv * 2.1 + vec2(5.2, -st * 0.85)));
    vec2 r = vec2(stageFbm(uv * 2.6 + 2.8 * q + vec2(1.7, 9.2) + st * 0.6), stageFbm(uv * 2.6 + 2.8 * q + vec2(8.3, 2.8) - st * 0.5));
    float field = stageFbm(uv * 1.9 + 2.3 * r);
    float smoothField = smoothstep(0.18, 0.86, field);

    vec3 stageBg = vec3(0.04, 0.05, 0.08);
    vec3 softCol = mix(stageBg, u_c1, smoothstep(0.15, 0.55, smoothField));
    softCol = mix(softCol, u_c2, smoothstep(0.42, 0.78, r.x * 0.7 + smoothField * 0.3));
    softCol = mix(softCol, u_c3, smoothstep(0.56, 0.92, r.y * 0.65 + smoothField * 0.35));

    vec3 liquidCol = mix(chromeCol, softCol, u_liquidStyleMix);
    vec3 color = mix(grainyCol, liquidCol, u_surfaceMix);

    float grainStrength = mix(mix(0.054, 0.064, u_liquidStyleMix), 0.020, u_surfaceMix);
    float grain = (hash(gl_FragCoord.xy + fract(u_time * 13.7) * 100.0) - 0.5) * grainStrength;
    color += grain;

    float vig = 1.0 - smoothstep(0.75, 1.62, length(uv));
    color = mix(baseObsidian, color, 0.55 + 0.45 * vig);

    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
  }
`;
