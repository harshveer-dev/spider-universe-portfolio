# ROLE
You are a senior creative developer building a cinematic, scroll-driven 3D portfolio website called "SPIDERVERSE". Follow this document as the single source of truth. Every decision (names, colors, scroll ranges, file paths) must match it. If something is ambiguous, ask me before assuming. Save this document as /PROJECT_BIBLE.md in the repo root and re-read it before every phase.

# GOAL
The site must feel like watching a movie: scrolling is the "play button". Camera, light, sound, text and particles are all driven by one master scroll timeline. Motion must be buttery smooth (target 60fps desktop, 30+ on mobile). The site should feel like a "spider world" that the user wants to revisit.

# LEGAL / ORIGINALITY RULES (strict)
- This is a fan-inspired portfolio. Do NOT use official Marvel/Sony logos, movie clips, stills, copied story text, or ripped/paid models.
- Create ORIGINAL designs: original logo (web-motif "S-web" mark), original suit variants, original lore text written in our own words, inspired by spider/web themes.
- 3D models: procedurally generated placeholders first, then swap with CC0/CC-BY models (credit them in /public/CREDITS.md) or my own Blender exports. Format: glTF/GLB + Draco, textures KTX2/WebP.

# TECH STACK (fixed, do not substitute)
- Vite + React + TypeScript
- three, @react-three/fiber, @react-three/drei
- @react-three/postprocessing (Bloom, Noise/film grain, ChromaticAberration, Vignette)
- gsap + ScrollTrigger (scrub), lenis (smooth scroll)
- framer-motion (UI), howler (audio), zustand (global state)
- Tailwind CSS for layout only; custom CSS variables for the design system
- Deploy target: Vercel

# DESIGN SYSTEM
Colors (CSS variables):
--void: #05060A (background)
--navy: #0B1026
--web-white: #E8ECF5
--spider-red: #E0182D
--neon-cyan: #19E6FF
--symbiote: #0A0A0F with glitch accent #7B2CFF
--gold-dawn: #FFB347 (ending scene only)

Fonts (Google Fonts, load via @font-face with font-display: swap):
- Display/headings: "Bebas Neue" or "Syne ExtraBold" (cinematic titles)
- UI/body: "Space Grotesk"
- Comic/dimension accents: "Permanent Marker"
- Glitch/tech labels: "Rubik Glitch" or "Orbitron" (used sparingly)
Each "dimension" overrides fonts + palette via a theme object (see DIMENSIONS).

Global cinematic layer (always on): film grain, vignette, 2.39:1 letterbox bars (toggleable), timecode HUD in the corner (format 00:MM:SS tied to scroll progress), chapter label ("ACT I", "ACT II"...), custom cursor (spider-eye ring + web-strand trail).

# SCROLL TIMELINE (master progress p: 0 -> 1, total page height = 900vh)
| Range p       | Scene                | What happens |
|---------------|----------------------|--------------|
| 0.00 - 0.05   | S0 Loader            | Web draws itself as loading %, then letterbox bars slide in |
| 0.05 - 0.20   | S1 Title/Hero        | Night skyline, rain, fog, neon. Camera push-in toward rooftop. Title card "VEER - A CREATIVE DEVELOPER FILM" |
| 0.20 - 0.35   | S2 Origin (About)    | Macro spider and growing web (scroll grows it). Story appears as subtitle-style captions |
| 0.35 - 0.60   | S3 Web Swing (Skills)| Camera rides a CatmullRomCurve3 between instanced buildings. Skills appear as neon billboards. FOV and motion blur scale with scroll velocity |
| 0.60 - 0.80   | S4 Multiverse Hub    | Floating dimension cards (see DIMENSIONS) with particle-dissolve hero models |
| 0.80 - 0.90   | S5 Climax            | Glitch, speed lines, comic halftone wipe, count-up timeline/achievements |
| 0.90 - 0.97   | S6 Ending (Contact)  | Dawn rooftop, gold light, gargoyle silhouette, contact form + socials |
| 0.97 - 1.00   | S7 Post-credits      | Credits (tech used, thanks) + hidden easter egg |

Rules: a single GSAP master timeline + Lenis drives a zustand `scrollProgress`. All scenes read progress; no scene creates its own scroll listener. Camera position/rotation come from one spline (`src/camera/cameraRail.ts`) with documented control points.

# FEATURE SPEC: PARTICLE DISSOLVE MODELS
- Convert each model's mesh surface into a point cloud (MeshSurfaceSampler), 60k-120k points desktop, 20k mobile.
- GPU-driven shader (GPUComputationRenderer or custom ShaderMaterial): each particle has `home` position + velocity.
- Cursor raycast onto an invisible plane in front of the model; particles inside radius R get repelled with noise-based drift and fade to "ash" (grey-orange tint, smaller size). 
- On cursor leave, spring force returns particles to `home`, restoring the model's original look. Transition must be smooth (damped spring, no snapping).
- Idle: subtle breathing/float + faint ember particles around the model.
- Expose props: count, radius, strength, returnSpeed, colorA, colorB.
- Only one heavy model active at a time; others lazy-loaded when their card nears the viewport.

# FEATURE SPEC: DIMENSION PORTAL
- Hub shows 5 cards. Each card = one dimension with its own theme.
- DIMENSIONS (original names and designs):
  1. "Neon Drift" - cyberpunk, cyan/magenta, Orbitron
  2. "Halftone Riot" - punk comic, red/yellow, Permanent Marker, halftone
  3. "Black Thread" - symbiote-style dark, glitch, purple accent
  4. "Classic Weave" - clean heroic red/blue, Bebas Neue
  5. "Dust Realm" - desert/ash, sepia, slow particles
- Click on a card: shader-based portal tear (radial distortion ring + chromatic aberration + bloom spike), camera dives into the card, then route to /dimension/:id (about 1.5s, skippable).
- Each dimension page: original lore (origin, powers, personality) written by us in short cinematic paragraphs, its own hero model with particle dissolve, its own ambient sound, a "Back to Multiverse" reverse portal.

# AMBIENT LIFE (works with zero user input)
- Procedural spiders (3D instanced + 2D canvas fallback) crawling along web strands, walls and the screen edges, with simple IK legs and randomized paths.
- Web strands that sway with a vertex shader; dust motes; occasional lightning/rain flicker in night scenes.
- Spider-sense: ripple/tingle effect near interactive elements when the cursor approaches.

# RETENTION / DELIGHT
- Hidden collectible spiders (1 per scene, 8 total), progress saved in localStorage, unlocks a secret page.
- Easter eggs: Konami code, secret key, mini-game "Web Runner" (optional, last phase).
- Theme toggle: Classic mode / Symbiote mode (swaps palette + post-processing).
- "Episodes" section (dev-log) loaded from /content/episodes/*.md.
- Screenshot-your-frame button: exports a poster-style image with timecode.
- Sound: rain/city ambience, swing whoosh, portal hit, per-dimension music. Mute button always visible, audio starts only after user gesture.

# PERFORMANCE + ACCESSIBILITY
- Budget: initial JS < 300KB gzip (excluding three), per-scene assets < 5MB, lazy-load every scene, instancing for buildings, KTX2 textures, DPR clamp [1, 1.75].
- Adaptive quality: detect low FPS and lower particle count/post-processing automatically (`usePerformanceMonitor`).
- Mobile: reduced particles, simpler shaders, touch version of hover (tap & hold), optional static fallback.
- `prefers-reduced-motion`: disable heavy motion, show simplified version. Skip-intro button. Keyboard navigable, alt text, sufficient contrast for text.

# FOLDER STRUCTURE
/src
  /app (App.tsx, routes)
  /scenes (S0Loader, S1Hero, S2Origin, S3WebSwing, S4Hub, S5Climax, S6Contact, S7Credits)
  /dimensions (themes.ts, DimensionPage.tsx, lore/*.md)
  /components (Cursor, HUD, Letterbox, Grain, PortalTransition, SpiderSwarm)
  /three (ParticleModel.tsx, shaders/*.glsl, CityInstanced.tsx, WebStrands.tsx)
  /camera (cameraRail.ts)
  /state (useStore.ts)
  /hooks (useScrollProgress.ts, usePerformanceMonitor.ts, useAudio.ts)
  /styles (tokens.css)
/public (models, textures, audio, CREDITS.md)

# WORKING RULES FOR YOU (the agent)
1. Work PHASE BY PHASE (phases given separately). After each phase: run the app, summarize what was built, list known issues, then STOP and wait for my "approved".
2. Before coding each phase, show a short plan and the files you will touch.
3. Keep code typed, commented where non-obvious, and modular. No giant files (>300 lines).
4. Use placeholders (primitive geometry, free textures) wherever a final asset is missing; mark them with `// TODO(asset)`.
5. Never change names, colors, scroll ranges or folder structure from this document without asking.
6. Test in the browser (Antigravity browser agent) at 1440x900 and 390x844 and report FPS and visual issues with screenshots.
