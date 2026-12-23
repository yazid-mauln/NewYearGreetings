# DESIGN.md — Helena New Year 2027 Botanical Keepsake

## Phase 0: Brief
- **Subject:** A bespoke New Year 2027 interactive digital keepsake gift for **Helena**, blending pressed botanical stationery, a vintage floral cassette mixtape (*So High School* by Taylor Swift), interactive 3D Pingu companions (`pingu.glb` & `pingu2.glb`), and a 5-spread scrollable analog memory gallery.
- **Audience:** Helena (primary recipient on mobile & desktop) and friends/family viewing the shared keepsake link.
- **Job:** Deliver an unforgettable, intimate, deeply tactile New Year surprise that feels like opening a real handmade box of letters, dried peonies, polaroids, a cassette mixtape, and Pingu figurines.
- **Language:** Warm natural Indonesian paired with iconic botanical stationery labels in English where faithful to the visual world. No em/en dashes in visible copy.
- **Placeholders:** `public/images/memories/memory-1.jpg` through `memory-4.jpg` are marked dummy floral snapshots ready for 1-file replacement with real couple photos; `voiceNoteAudioSrc` defaults to a custom synthesized warm melody until an MP3 is provided.

## Phase 1: Concept Card
```
Idea:        A handmade New Year 2027 botanical gift box for Helena that opens from a waxed linen envelope into a blooming watercolor canopy, an interactive 3D Pingu keepsake hub, and a 5-spread analog memory album.
Metaphor:    Botanical stationery box & darkroom scrapbook album kept on a sunlit wooden parlor table.
Signature:   Wax-sealed envelope flap unfolding into a 60 fps 3D watercolor flower burst, paired with pointer-origin iris transitions between gift chapters and scrubbed analog depth across the 5-spread memory story.
Emotion:     Warmth, quiet wonder, and intimate nostalgia in the first 3 seconds.
Motion verb: "Unfold and settle like fine cotton paper" (exponential ease-out settling, zero bouncy cartoon springs except Pingu's playful hop).
Screenshot:  The full-screen sunlit cream Hub ("For you, Helena") with live 3D Pingu beside the four botanical gift boxes, and the matte-black finale calligraphy spread with pressed crimson peony and 4-frame vertical photostrip.
```

## Phase 2: Art Direction System

### Palette
- `--ground-parchment`: `#F2EFE3` (envelope & warm cotton paper base)
- `--surface-paper`: `#FBF6EE` (full-screen sunlit archival cream)
- `--surface-note`: `#FAF2D6` (butter-cream archival liner note & sticky stationery)
- `--surface-dark`: `#131011` (matte velvet-espresso darkroom scrapbook ground)
- `--ink-primary`: `#2B241E` (warm espresso ink on light; ≥ 13:1 on `#FBF6EE`)
- `--ink-muted`: `#63584C` (warm taupe secondary ink; ≥ 5.8:1 AA on `#FBF6EE`)
- `--accent-forest`: `#24422C` (deep botanical forest green for primary CTAs & play buttons; ≥ 10:1 with `#FBF6EE`)
- `--accent-blush`: `#F7D7DC` / `#B86A75` (petal rose keepsake pill & script accent)
- `--curtain`: `#2E1C28` (deep plum-burgundy botanical iris transition curtain)

### Typography
- **Display & Editorial Serif:** `Cormorant Garamond` (`next/font/google`, weights 400/500/600/700, normal & italic) — tight display tracking (`-0.025em` to `-0.03em`), generous editorial leading (`1.04` display, `1.55` prose).
- **UI & Metadata Sans:** `DM Sans` (`next/font/google`, weights 400/500/600) — clean legible navigation, track metadata, and controls (`13px`–`16px`).
- **Handwritten Stationery Script:** `Caveat` (`next/font/google`, weights 400/500/600) — sticky notes, postcards, and handwritten envelope callouts only.

### Grid, Rhythm & Shape
- Full-bleed edge-to-edge canvas (`100vw`, `min-h-[100svh]`), inner editorial max container `1160px`, responsive gutter `clamp(20px, 4vw, 56px)`.
- Deliberately varied section rhythm:
  1. Centered floating linen envelope (`100svh` quiet stillness)
  2. Full-bleed 60 fps 3D canvas watercolor flower canopy
  3. Asymmetric 2-column Full-Screen Hub hero (editorial left + 3D Pingu right) over 4-column interactive gift cards
  4. Contrast flip into 5 full-screen darkroom scrapbook spreads (envelope+digicam, open 2-page album, postcard+Instax, crimson hearts+spiral memo+ticket, paperclipped calligraphy+pressed peony+4-frame photostrip)
- Radius discipline: soft paper corners (`4px`–`6px`) for physical stationery/polaroids; `18px`–`24px` for digital objects & gift boxes; full pills (`999px`) for floating action triggers.

### Motion Language (Single GSAP Ticker + Lenis)
- Single ease family: `expo.out` (`power3.out` for micro-hovers, `expo.inOut` for chapter iris transitions).
- **Primary button treatment:** Pointer-origin circular clip-path fill (`data-fill`) with crisp ink inversion and `:focus-visible` parity.
- **Nav link treatment:** Hairline underline draw (`background-size: 0% -> 100%`) with active indicator (`aria-current`).
- **Card & polaroid treatment:** Gentle paper-lift (`translateY` + subtle 3D pointer tilt on fine pointers + click-to-inspect lightbox for polaroids).
- **Chapter transitions:** Pointer-origin deep-plum botanical iris curtain (`clip-path: circle(0% -> 150%)`) carrying the destination chapter label so there is never a hard cut.
- **Idle state:** Ambient sunlit backdrop parallax + live 3D Pingu breathing/waddle on the single GSAP ticker; disabled cleanly under `prefers-reduced-motion: reduce`.

### Genericness Test
- *Would a generic prompt produce this?* No: it combines a custom 60 fps canvas watercolor blossom explosion, real interactive Three.js 3D Pingu models with synthesized *noot-noot* audio, calibrated rotating cassette reels synced to Taylor Swift's *So High School*, and a 5-spread tactile darkroom scrapbook with pointer-origin iris transitions.
