export const MAX_RIPPLES_PER_SURFACE = 6

export const QUAD_VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`

export const WALLPAPER_FRAGMENT_SHADER = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uImage;
uniform vec2 uViewport;
uniform vec2 uImageSize;
uniform vec4 uCover;
uniform vec4 uMaskStart;
uniform vec4 uMaskMiddle;
uniform vec4 uMaskEnd;
uniform vec4 uFilter;

vec3 applyFilter(vec3 color) {
  float saturation = uFilter.x;
  float brightness = uFilter.y;
  float contrast = uFilter.z;
  float sepia = uFilter.w;
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = mix(vec3(luma), color, saturation);
  vec3 sepiaColor = vec3(
    dot(color, vec3(0.393, 0.769, 0.189)),
    dot(color, vec3(0.349, 0.686, 0.168)),
    dot(color, vec3(0.272, 0.534, 0.131))
  );
  color = mix(color, sepiaColor, sepia);
  color *= brightness;
  color = (color - 0.5) * contrast + 0.5;
  return clamp(color, 0.0, 1.0);
}

void main() {
  vec2 pixel = vec2(vUv.x * uViewport.x, (1.0 - vUv.y) * uViewport.y);
  vec2 uv = (pixel - uCover.xy) / max(uCover.zw, vec2(1.0));
  uv = clamp(uv, vec2(0.002), vec2(0.998));
  vec3 color = texture2D(uImage, uv).rgb;
  float x = clamp(pixel.x / max(uViewport.x, 1.0), 0.0, 1.0);
  vec4 mask = x < 0.44 ? mix(uMaskStart, uMaskMiddle, x / 0.44)
    : x < 0.72 ? mix(uMaskMiddle, uMaskEnd, (x - 0.44) / 0.28)
    : mix(uMaskEnd, vec4(0.0), (x - 0.72) / 0.28);
  color = mix(color, mask.rgb, mask.a);
  color = applyFilter(color);
  gl_FragColor = vec4(color, 1.0);
}`

export const BLUR_FRAGMENT_SHADER = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uTexture;
uniform vec2 uTexel;
uniform vec2 uDirection;
uniform float uSpread;
void main() {
  vec2 stepv = uTexel * uDirection * uSpread;
  vec4 color = texture2D(uTexture, vUv) * 0.204164;
  color += texture2D(uTexture, clamp(vUv + stepv * 1.407333, 0.001, 0.999)) * 0.304005;
  color += texture2D(uTexture, clamp(vUv - stepv * 1.407333, 0.001, 0.999)) * 0.304005;
  color += texture2D(uTexture, clamp(vUv + stepv * 3.294215, 0.001, 0.999)) * 0.093913;
  color += texture2D(uTexture, clamp(vUv - stepv * 3.294215, 0.001, 0.999)) * 0.093913;
  gl_FragColor = color;
}`

export const GLASS_FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uCurrent;
uniform sampler2D uPrevious;
uniform vec2 uViewport;
uniform vec4 uRect;
uniform float uRadius;
uniform float uBevel;
uniform vec4 uTint;
uniform vec3 uBaseColor;
uniform float uWallpaperOpacity;
uniform float uCrossfade;
uniform vec2 uLight;
uniform float uLightActive;
uniform vec4 uRipples[${MAX_RIPPLES_PER_SURFACE}];
uniform float uInnerEdge;
uniform float uSurfaceOpacity;
uniform float uLiveBackdrop;
uniform float uDetailSpecScale;
uniform float uDetailFilmScale;

float shape(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec3 sampleBg(vec2 p) {
  vec2 uv = vec2(clamp(p.x / max(uViewport.x, 1.0), 0.002, 0.998), clamp(1.0 - p.y / max(uViewport.y, 1.0), 0.002, 0.998));
  vec3 previous = texture2D(uPrevious, uv).rgb;
  vec3 current = texture2D(uCurrent, uv).rgb;
  vec3 wallpaper = mix(previous, current, uCrossfade);
  return mix(uBaseColor, wallpaper, uWallpaperOpacity);
}

void main() {
  vec2 viewportP = vec2(vUv.x * uViewport.x, (1.0 - vUv.y) * uViewport.y);
  vec2 center = uRect.xy + uRect.zw * 0.5;
  vec2 local = viewportP - center;
  vec2 halfSize = max(vec2(1.0), uRect.zw * 0.5);
  float r = min(uRadius, min(halfSize.x, halfSize.y));
  float d = shape(local, halfSize, r);
  if (d > 20.0) discard;

  float shadow = exp(-max(shape(local - vec2(0.0, 6.0), halfSize, r), 0.0) / 9.0) * 0.22;
  vec4 shadowLayer = vec4(0.0, 0.0, 0.0, shadow);
  float edge = 1.0 - smoothstep(-0.65, 0.65, d);
  if (edge <= 0.001) {
    gl_FragColor = shadowLayer * uSurfaceOpacity;
    return;
  }

  vec2 grad = vec2(
    shape(local + vec2(0.5, 0.0), halfSize, r) - shape(local - vec2(0.5, 0.0), halfSize, r),
    shape(local + vec2(0.0, 0.5), halfSize, r) - shape(local - vec2(0.0, 0.5), halfSize, r)
  );
  float gradLen = length(grad);
  vec2 n = gradLen > 0.0001 ? grad / gradLen : vec2(0.0, -1.0);

  float depth = max(-d, 0.0);
  float bevel = max(uBevel, 1.0);
  float t = clamp(depth / bevel, 0.0, 1.0);
  // Circular bevel cross-section: flat reading center with a grazing convex rim.
  float slope = 1.0 - t;
  float nz = sqrt(max(0.0, 1.0 - slope * slope));
  vec3 normal = normalize(vec3(n * slope, nz + 0.001));
  vec3 ray = refract(vec3(0.0, 0.0, -1.0), normal, 1.0 / 1.49);
  vec2 bend = ray.xy / max(0.2, -ray.z) * (bevel * (0.8 + nz * 0.8));

  vec2 rippleBend = vec2(0.0);
  float rippleLight = 0.0;
  for (int i = 0; i < ${MAX_RIPPLES_PER_SURFACE}; i++) {
    vec4 ripple = uRipples[i];
    if (ripple.z < 0.0) continue;
    vec2 wave = viewportP - ripple.xy;
    float waveDist = length(wave);
    float phase = (waveDist - ripple.z * 245.0) * 0.115;
    float pulse = exp(-phase * phase * 0.16 - ripple.z * 2.0) * sin(phase);
    vec2 dir = wave / max(1.0, waveDist);
    rippleBend += dir * pulse * ripple.w;
    rippleLight += pulse;
  }
  // Limit only the signed sum, preserving cancellation and direction.
  bend += rippleBend * inversesqrt(1.0 + dot(rippleBend, rippleBend) / 100.0);

  // At a shared zero-width track the two outward normals point in opposite
  // directions. Converge to the same wallpaper UV instead of skipping a strip
  // of the image twice (especially visible on the Morning portrait).
  float outer = uInnerEdge == 0.0 ? 1.0 :
    smoothstep(0.0, bevel * 1.5, halfSize.x - local.x * uInnerEdge);
  bend.x *= outer;

  float fresnel = 0.035 + 0.70 * pow(1.0 - nz, 2.4);
  float key = dot(n, normalize(vec2(-0.48, -0.88)));
  float stripArg = (depth - 1.25) / 1.1;
  float strip = exp(-(stripArg * stripArg));
  float causticArg = (depth - bevel * 0.26) / max(bevel * 0.16, 0.001);
  float caustic = exp(-(causticArg * causticArg));
  float spec = (strip * (0.19 + 0.75 * pow(abs(key), 3.0)) + caustic * 0.18 * max(-key, 0.0)) * uDetailSpecScale;
  float sheen = 0.08 * pow(max(dot(normal, normalize(vec3(-0.5, -0.85, 0.45))), 0.0), 14.0) * uDetailSpecScale;
  float rippleWave = rippleLight * inversesqrt(1.0 + rippleLight * rippleLight * 0.25);

  // Pointer-following iridescent thin-film reflection along the rim.
  vec2 toLight = uLight - viewportP;
  float lightDist = length(toLight);
  vec2 lightDir = lightDist > 0.001 ? toLight / lightDist : vec2(0.0, -1.0);
  float film = uLightActive * pow(max(dot(n, lightDir), 0.0), 4.0) * exp(-depth / 7.0);
  if (uInnerEdge != 0.0) film *= smoothstep(bevel, bevel * 1.5, halfSize.x - local.x * uInnerEdge);
  vec3 spectrum = 0.50 + 0.50 * cos(vec3(0.0, 2.1, 4.2) + depth * 0.55 + dot(n, lightDir) * 3.2);

  if (uLiveBackdrop > 0.5) {
    // Live-DOM glass mode (active composer): keep the interior translucent so
    // native CSS backdrop-filter reveals scrolling code blocks and replies
    // underneath, while painting the curved bevel rim, tint, specular strips,
    // pointer rainbow and interfering ripples in premultiplied RGBA.
    float tintAlpha = clamp(uTint.a + 0.08 + fresnel * (0.24 + 0.12 * key), 0.0, 0.80);
    vec3 premul = uTint.rgb * tintAlpha;
    vec3 specLight = vec3(0.98, 0.98, 1.0) * (spec + sheen);
    vec3 edgeDisp = vec3(1.0, 0.96, 0.92) * max(bend.x, 0.0) + vec3(0.92, 0.97, 1.0) * max(-bend.x, 0.0);
    specLight += edgeDisp * (0.008 * (1.0 - t) * uDetailSpecScale);
    float rippleCrest = max(rippleWave, 0.0) * 0.18 * uDetailSpecScale;
    float rippleTrough = max(-rippleWave, 0.0) * 0.10 * uDetailSpecScale;
    premul += specLight + vec3(0.98, 0.99, 1.0) * rippleCrest;
    float outAlpha = clamp(tintAlpha + (spec + sheen) * 0.85 + rippleCrest * 0.8 + rippleTrough * 0.45, 0.0, 1.0);
    float filmAlpha = clamp(film * 0.62 * uDetailFilmScale, 0.0, 0.78);
    premul = mix(premul, spectrum * max(outAlpha, filmAlpha), filmAlpha * 0.55) + film * spectrum * (0.34 * uDetailFilmScale);
    outAlpha = clamp(max(outAlpha, filmAlpha) + film * 0.22 * uDetailFilmScale, 0.0, 1.0);
    vec4 liveGlass = vec4(clamp(premul, 0.0, outAlpha), outAlpha);
    gl_FragColor = mix(shadowLayer, liveGlass, edge) * uSurfaceOpacity;
    return;
  }

  vec2 samplePos = viewportP + bend - local * vec2(outer, 1.0) * 0.025;
  vec2 rgbOffset = bend * 0.043;
  vec3 glass = vec3(
    sampleBg(samplePos + rgbOffset).r,
    sampleBg(samplePos).g,
    sampleBg(samplePos - rgbOffset).b
  );
  glass = mix(glass, uTint.rgb, clamp(uTint.a + fresnel * (0.14 + 0.10 * key), 0.0, 0.86));
  glass += vec3(0.98, 0.98, 1.0) * spec;
  glass += sheen;
  glass += rippleWave * 0.07 * uDetailSpecScale;
  glass = mix(glass, spectrum, clamp(film * 0.42 * uDetailFilmScale, 0.0, 0.55));
  glass += film * spectrum * (0.34 * uDetailFilmScale);

  vec4 glassLayer = vec4(clamp(glass, 0.0, 1.0), 1.0);
  gl_FragColor = mix(shadowLayer, glassLayer, edge) * uSurfaceOpacity;
}`
