# Liquid Glass implementation

This opt-in rendering enhancement uses CSS and WebGL in DSH Web and the
shared renderer in DSH Desktop. It does not implement native window materials.

## Surface split

CSS and WebGL resolve glass colors from the presented theme. Dark mode always
uses night glass. Light mode uses morning glass for a morning wallpaper and
noon glass otherwise. Manual wallpaper selection can therefore cross the
light/dark boundary while retaining the preset's foreground colors.
The image, mask and filter still follow the selected wallpaper period. For
opposite light/dark pairs, CSS strengthens the Settings, reading and fallback
fills. WebGL increases the tint with image opacity, reaching 0.76 at 100%
before the Session and page adjustments (capped at 0.86). At zero opacity
the WebGL tint remains the original palette tint.

`liquid-glass.ts` installs a demand-driven WebGL 1 renderer only while the theme
and a decoded wallpaper are active. It marks the left sidebar shell, conversation
header, docked Session aside, right DockKit panes/empty pane, Plugins and
Automation headings and scrollports, and both Hero and active-chat composers with
`data-asuka-liquid-surface="webgl"`. On painted surfaces, CSS suppresses the
duplicate frost, makes the border color transparent and removes the outer box
shadow while retaining the 1px border box and radius. A missing WebGL context,
context loss or disabled wallpaper removes the marker and restores CSS frost.
Theme Off releases the renderer, observers and event handlers and restores
the native appearance. The bounded image cache remains available until unload.
The renderer creates its three programs before attaching the canvas. Each
program releases its temporary shaders even if fragment compilation or program
allocation fails. On a link error it also deletes the incomplete program.
Initialization failure releases previously linked programs and the quad buffer.
The renderer keeps the CSS fallback until a successful frame. Browser-only
diagnostics and context recovery checks are described in [TESTING.md](TESTING.md).

The active-chat composer sits inside the sticky bottom seat of the conversation
scrollport above live scrolling replies and code blocks. Because WebGL cannot
read live DOM pixels, its `::before` layer keeps GPU-composited CSS
`backdrop-filter: blur(10px) saturate(1.42)` so code blocks and replies shine
through in real time, while the local `<canvas data-asuka-composer-paint>` patch
renders the shared shader in translucent premultiplied `uLiveBackdrop` mode
(curved bevel speculars, Fresnel tint, pointer rainbow and interfering ripples).
A size change refreshes the patch before paint. Translucent menus, Settings,
moving chat cards (including reasoning and tools), code blocks and
presented-file cards use CSS. The renderer samples only the plugin's decoded
wallpapers; no live DOM pixels or screen capture are used in WebGL.

## Wallpaper canvas and optics

`#asuka-school-wallpaper-root` remains the wallpaper authority, preserving its
decode-before-commit, preload, retry and 560ms CSS crossfade. One owned
`#asuka-school-liquid-canvas` is mounted immediately after it at z-index 1, with
pointer events disabled and no CSS filter or transform. The theme raises global
panels and the conversation hero above both layers at `z-index: 2`.
`wallpaper/optics-state.ts` publishes the
committed `HTMLImageElement` references and scene parameters without another
network request or image decode; `controller.ts` remains the settings authority.

`liquid-glass-shaders.ts` contains WebGL 1 GLSL for cover-positioned wallpaper
preprocessing, the scene mask/filter, separable Gaussian blur and glass optics.
The glass shader uses a rounded-rectangle signed-distance field, a capped circular
bevel, Snell refraction, subtle center magnification, RGB dispersion, Fresnel/rim
lighting, interfering capillary waves and pointer film. Wallpaper
textures are preprocessed only when image, blur, viewport or optical profile
changes. The glass pass composites the wallpaper over a scene base color, applies
the configured wallpaper opacity and scene-adaptive tint, and clips each surface
with a viewport/column scissor rectangle. Fullscreen changes geometry only.
DockKit's first and third grid tracks share one rounded device-pixel boundary:
neither shadow crosses it, and film fades out before the internal bevel.
Horizontal bend, dispersion and magnification taper to zero at the shared
track. This keeps a portrait from skipping a strip of pixels at the seam.
Pointer capture listeners clear the light on the divider or outside a surface.
Sidebar toggles are also excluded: activating one slides the pane without
starting a ripple on its outgoing rim.

Each surface keeps a FIFO of at most six clicks. `uRipples[6]` stores viewport
origins, age in seconds (`-1` when inactive) and amplitude. Signed radial
displacements and crest brightness add before soft limiting, so opposing waves
cancel. Each click expires independently after 1.4 seconds or below 3% amplitude.
Only `aside[data-session-panel='docked']` samples the wallpaper. Its scissor
intersects the conversation scrollport, main column and viewport. During the
native 160ms animation the shader scales premultiplied glass and shadow by
the aside's computed opacity. Overlay mode uses the menu's translucent fill
and a 22px CSS blur over live messages; a docked aside without WebGL uses 26px
CSS frost.
When the dock probe loses room DSH removes the aside without its manual exit
animation. The theme bounds the pinned chat inset by the live column's free
width and samples the gutter fade as well as manual fades. In the docked pane
the same WebGL draw uses a narrower bevel, softer specular and thin-film
reflections, and more of the scene tint as wallpaper opacity rises. The pane
and its sections add no DOM fill, mask or text/icon halo. Local ink and font
weights improve titles, activity rows and timestamps, and the light scenes
deepen status colors from the existing semantic tokens. Native grouping,
collapse and keyboard focus remain in place without static section borders.
While the renderer is active, a newly
remounted docked aside reserves layout but waits for its first painted marker
before showing text, preventing one frame of fallback blur.
The active conversation uses the grid's current width to resolve its adaptive
chat width. The renderer measures DOM rectangles after updating the reserve,
so the card and remounting aside use their painted positions.

Global pages use the sticky heading's painted height and the full native
scrollport width. The two draws leave the floating gap open to the wallpaper.
The Plugins workspace measures the outer `[data-plugin-bar]`, which owns the
sticky positioning and divider. A contributed subpage replaces the bar with
the host's `DetailTop` row immediately before the `plugins.tab` wrapper. The
row's height is reserved before the first draw, so painting it cannot change the
scroll anchor. Slot mounting/unmounting remeasures the page, and clipping walks
through its `display: contents` wrappers. Only scrolling content is clipped: the desktop
Installed navigation rail keeps its own scroller; on compact layouts, the
search and back rows remain pinned above the list or detail content. Local
labels, extra shader tint and translucent cards protect contrast. The 38px
frost remains the fallback, including a paint layer on the sticky Plugins bar.
Settings uses local card,
editor and control aliases, keeping native option palettes opaque.
The shared native Modal, used by the workspace picker and other dialogs, has a
steady mask and a single background paint layer. The Settings shell's entrance
and deeper blur are scoped to its own host marker.

## Scheduling and lifecycle

There is no permanent animation-frame loop. A single coalesced frame is scheduled
for a state/geometry change, pointer sample, active click ripple, transition or
wallpaper crossfade. Ripple work stops after its 1.4s decay window; crossfade work
stops at 560ms. Geometry is read before the GL draw phase. Resize/structural
observers, transition listeners, visibility handling, media preference and all
resources are released on disposal. Hidden documents suspend and reconcile once
when visible again.

With WebGL active, push and adapted narrow dock cells transition relative
`left` on the layout timeline with the grid, using the host's inherited slide
distance and starting style. Wide native fullscreen still waits for `transform`.
Two identical geometry samples do not end tracking while a relevant native
transition or Session animation is running. Detached targets are discarded.

Plugin or OS reduced motion disables pointer film, ripple, wallpaper crossfade
animation and continuous geometry tracking. `decorativeDetails: false` retains
refraction and restrained dispersion while lowering specular/rainbow strength and
ripple amplitude. Context loss immediately restores CSS glass; context restoration
retires the old renderer without deleting invalidated GL handles and recreates it
from the wallpaper bridge's retained decoded images.

`liquid-glass-surfaces.ts` contains surface classification and pure bevel,
viewport intersection, cover, mask and per-surface optics helpers. The implementation adds no
runtime dependency and keeps React and `@deepseek-ai/*` external in the lazy-CJS
client bundle. `@webgpu/types`, SVG displacement filters, optical-map PNG data
URLs and their renderer have been removed.

## Verification

Automated tests cover the surface/math/shader contracts, wallpaper bridge,
coalesced scheduling, idle stop, hidden suspension, reduced motion, context
fallback/restore and disposal. Isolated Host smoke tests and real-browser visual
checks are recorded separately in [COMPATIBILITY.md](COMPATIBILITY.md). The
[README preview](images/theme-asuka-preview.png) is captured from the isolated
DSH `0.4.0-alpha.1` Web app. Keep other verification captures and temporary
profiles outside the repository.
