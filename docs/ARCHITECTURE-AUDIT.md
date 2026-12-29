# Architecture audit

```text
Host volatile Config / profile entry
      │
      └── asuka-school-theme
              │ configForms.get(entryId)
              ▼
       Asuka theme controller
       ├── General Quick Row
       ├── Theme Asuka section
       └── owned wallpaper document layer

Host webServer
      ├── /asuka-school/assets/asuka-after-class.webp
      ├── /asuka-school/assets/asuka-noon.webp
      └── /asuka-school/assets/asuka-tokyo3-night.webp
```

## Lifecycle

The 0.2.0-rc.2 audit uses the installed CLI and package declarations/JS.
The preceding 0.1.7-rc.2 audit also checked the official tag
`dsh-v0.1.7-rc.2`. Host settings project volatile Config fields into
entry-owned profile forms; `settings.configure({ auto: false })` suppresses
the generated page because this plugin supplies its own section. The unchanged
entry ID lets DSH migrate the old settings document. Client `configForms.get`
provides shared, revision-fenced writes; scene selection and reset are atomic.
A ready ConfigForm can still be read-only. The controller
checks writability before queueing and sending, handles refusal and transport
failure, and overlays pending edits on the last accepted Host snapshot. It
submits one write at a time: DSH only publishes the latest queued ConfigForm
response and does not reload on transport rejection. This lets each successful
write reach the mirror before the next submission, without hiding unrelated
Host updates or delaying optimistic interactions. A new edit replaces only unsent
operations whose entire field set it covers. The current request is retained.
A reset can supersede all unsent edits; a later single-field edit cannot split
a reset or scene. With seven fields, one scene and one reset shape, at most
nine unsent operations remain. Both settings slots show a waiting status after
three seconds until the queue drains. This does not time out or retry a write.
Range previews are separate:
closing the page drops only the uncommitted preview, and a failed commit
restores the inline wallpaper values without discarding a newer draft. Both
slots subscribe to one controller-owned snapshot store; their inject functions
return stable props without reading the Host or writing during render.

The former client-runtime barrel is replaced by Cordis `Context`,
`dsh-client-store`, `dsh-client-ui-settings/client`, and
`dsh-api-session-controller/client`. Slot contracts remain in `dsh-client-ui-slots`;
Session standard props are supplied by `dsh-client-ui-session/client`.
Version `3.5.3` for DSH `0.4.1-alpha.1` retains the Host settings and WebServer contracts,
eight Client package injections, four service injections, three additive slots,
and session rename. See [compatibility verification](COMPATIBILITY.md) for
the isolated Host and browser results.

The locale dictionaries, owned style element, controller, and every settings
registration are owned by Cordis effects. Slot contributions wait for their
declared slots with `ctx.slots.inject`, so they are removed with their
contributor and never claim a shell-owned seat.

The controller starts one group of visual and interaction effects after applying
an enabled presentation. Off and disposal synchronously release the glass,
composer menu, dock and rightbar hooks. A refused Off write reinstalls them
from the accepted snapshot. Styles, settings and title editing stay available
while Off. Explicit title cancellation restores trigger focus; leaving the form
preserves the destination focus. Composition guards cover keyboard and submit.
Both the in-flight flag and rendered saving state guard blur so an immediate
failure cannot dismiss the draft while a disabled button loses focus.

DSH `0.2.2-rc.5` passes the workspace button as an anchor to its own Menu.
The native outside-pointer handler recognizes that anchor, so the button's
second click closes the menu through the host's normal toggle path.

`command-menu.ts` owns a capture-click compatibility guard for the
composer's add button. DSH 0.2's draft-focus tracking can clear the programmatic
launcher without closing its menu. A visible command menu, including pending
command candidates, is closed through the same editor's native Escape arbitration;
the click is suppressed only if Escape was consumed, preventing immediate reopening.
Other sources, composing drafts, opening and outside clicks retain native behavior.
The guard does not access private React/editor state or add service dependencies;
Cordis disposal removes its listener.

`dock-motion.ts` runs while the theme is active. A MutationObserver discovers
right-side dock surfaces and follows the outer grid and its immediate tab
hosts. A ResizeObserver records visible pane bounds while split and monitors
container resizing. Only the
observed outer dock surface receives a temporary width/margin animation, from the
surviving pane's prior bounds to the full width. Flex growth/shrink is disabled
only during that animation. DockKit's own observer then refreshes room through the
final width, avoiding the stale narrow measurement of a grid-only closing motion.
Native removal and focus remain immediate; no close event or component is replaced.
New splits, parent resizing, dragging, scene changes and reduced motion cancel
stale animations. Disposal disconnects both observers and cancels owned animations.
Visible detached panes retain native behavior and skip this dock-close motion.

Fullscreen presentation keeps matching frame-track and panel-width transitions
in both directions. The sidebar and center tracks fold to zero while the open
right track grows to the frame width, using their existing overflow clipping to
remove underlying glass from the fullscreen rim. Conversation content retains
its normal narrow push width (400px minimum on wide frames), avoiding repeated
text/composer reflow during the fold. A closed panel releases the full-width track
even when its local fullscreen choice is retained for reopening. Wide frames use
native panel mode/open state, rather than the frame's delayed fullscreen report.
Narrow adapted tracks ignore the native automatic-fullscreen instant flag, and
wide fullscreen panels retain track motion through their exit/reopening. Panel
width/mode stays fixed during the native exit slide; only the occupied frame
track is released. Dragging and both reduced-motion preferences remain immediate.

`rightbar-layout.ts` adapts DSH's derived fullscreen rule below 768px while the
theme is active. Its ResizeObserver tracks candidate frames even at wide and
zero widths. Only narrow visible frames own temporary layout state. A frame
leaving the DOM is unobserved. It retains the host's requested left track, assigns 45% of the
remaining room (capped at 340px) to the right panel, and reserves that track only
while expanded. Docks stay mounted and retain their native edge slide, focus,
navigation and room measurement. Native automatic-fullscreen exit collapses the
panel; the adapter instead toggles its local presentation with matching accessible
copy, tooltip text/keycaps and glyph. The original SVG stays mounted; CSS supplies
the fullscreen glyph only in adapted push mode. The effective `aria-keyshortcuts`
binding routes the same toggle from a visible docked pane, after local handlers
and before the host's window-bubble dispatch. Modals/menus, composition, AltGraph,
repeats and unrelated/hidden/floating focus do not trigger a second native action.
This temporary choice resets when leaving the narrow breakpoint; no DSH preference
or Session layout is rewritten. Off/disposal restores owned markers, CSS variables
and button/tooltip labels and releases observers, the animation frame, click/key
and composition listeners. Native tooltip nodes, positioning and focus stay owned
by the host; the adapter restores only label values it still owns.
The narrow adapter supplies the effective panel width; DSH decides whether
the slide uses a cell-relative percentage or the split panel's full width.

## Appearance isolation

`styles.ts` assembles ordered fragments from `styles/` into a single stylesheet
and manages the separate reduced-motion sheet. The order preserves overrides
across shared surfaces, native layouts and plugin controls. Neither the
fragments nor their imports install styles. Keep host selectors shared through
`host-selectors.ts`. Follow [the regression procedure](TESTING.md) when moving
rules across fragments or adding declaration files to the package.

The controller owns the rounded-refraction enhancement in
`liquid-glass.ts`. It consumes decoded wallpaper state published by the existing
wallpaper runtime and renders wallpaper refraction on structural surfaces,
including the new-session composer. The sticky active-chat composer keeps a
live CSS `backdrop-filter` so scrolling replies and code blocks show through.
Its local canvas adds a translucent premultiplied WebGL shell in `uLiveBackdrop`
mode, with curved bevel highlights, Fresnel tint, a subtle edge color fringe,
pointer rainbow, and up to six interfering click ripples. The docked Session
pane adjusts tint and rim optics in the structural pass, with scoped label and
semantic status styles; the floating Session pane shares the CSS menu fill.
Plugins keeps the host scrollport and uses its outer sticky bar or contributed
back row to size the heading draw. Clipping bypasses pinned controls and is
removed on fallback or Off. The effect adds no settings synchronizer or Host/API service. The
body capability marker suppresses only the
structural CSS background layer while WebGL is ready; context loss, disabled
wallpaper, Theme Off and disposal restore CSS glass. The owned canvas, textures,
framebuffers, listeners, observers and scheduled frames are released with the
effect. See [LIQUID-GLASS.md](LIQUID-GLASS.md) for the renderer contract.

The controller does not persist changes to DSH's Light / Dark / System preference.
The existing presenter applies inline body tokens, the dark-theme attribute, and
root color-scheme while a scene is enabled, restoring its captured baseline on Off
or disposal. The palette and both settings selectors share one resolved Auto
scene; the boundary timer stays active even when wallpaper is turned off.
The palette is staged in a detached style declaration and committed with one body
style mutation, including baseline restoration. Unrelated inline properties and
their priorities are retained; unchanged palettes skip the style commit. The
stylesheet also targets semantic attributes and selected host DOM structures
(including code banners); those structures require browser regression checks
when the host changes. No host component is replaced.

## Wallpaper safety

The three image routes use exact registered paths, GET/HEAD only, fixed package
paths, correct WebP MIME types, immutable caching, and `nosniff`. A request
cannot select a filename or escape the package directory. The handler opens
each fixed path once and checks metadata from that same file handle. HEAD
does not stream; both HEAD and GET release the handle on errors or disconnect.
After headers are committed, a read error ends the partial response rather
than trying to send a second status.

Wallpaper decoding retains at most the three allowlisted Image resources and
their pending/ready promises. Repeated scene selection and A/B/A races share
decoding work; failed loads are evicted so preload and foreground retries remain
possible. If the selected wallpaper fails, reselecting that scene explicitly
can retry it without leaving the scene, and pending loads still deduplicate.
Disposal clears the cache, pending frames and preloads; stale completions
cannot start another load, repopulate the cache or revive removed layers. Each
wallpaper layer applies its scene filter and blur before the existing opacity
crossfade. The root remains
an unfiltered clipping/opacity container, avoiding a blur of its changing combined
children. Glass backdrop filters and transition durations remain unchanged.
