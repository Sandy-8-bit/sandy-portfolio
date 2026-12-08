# PORTFOLIO WEBSITE — FULL BUILD BLUEPRINT (for an AI coding agent)

> **Your job:** Build a complete, production-quality, heavily animated personal portfolio website for **Santhosh V P** (Full-Stack Developer). Follow this document literally. Output **complete files, never partial diffs or "rest unchanged" placeholders.**
>
> **Design reference:** an attached screenshot of a designer portfolio — crumpled-paper + graph-grid background, ultra-heavy type, a torn black paper strip with a giant cropped name, cutout photos with a red sticker outline, a Photoshop/Figma-style selection box around a photo, hand-drawn doodles, tiny editorial body copy, polaroid-style cards peeking from the bottom. **Recreate that vibe, adapted for a developer.** Do not copy the person's name or content from the screenshot.
>
> **Content source:** the resume content in section 5. **Every item in the resume must appear on the site.** Nothing omitted.

---

## 0. NON-NEGOTIABLE RULES

1. **TypeScript only** (`strict: true`). No `.js`/`.jsx` files, no `any`.
2. **Next.js (latest, App Router)** + **Tailwind CSS (v4, CSS-first `@theme`)** + **GSAP** + **Motion for React** (`motion/react`, the successor of framer-motion).
3. **Mobile and desktop are equal citizens.** Every animation must have a mobile equivalent that works on **touch with no hover**. Never ship "desktop only" magic that silently turns into nothing on phones.
4. **Animations must NOT be just fade-in / fade-out / slide-up.** Banned as a standalone effect: plain `opacity` transitions, plain `translateY + opacity` reveal. Each element must use at least one of: clip-path/mask reveals, SplitText char/line choreography, SVG path drawing, scroll-scrubbed transforms, 3D transforms, physics/inertia/drag, velocity-reactive motion, Flip/shared-element transitions, scramble text, morphing, spring squash-and-stretch. (Opacity may be a *secondary* ingredient.)
5. **Performance budget:** 60fps on a mid-range Android. Animate only `transform`, `opacity`, `clip-path`, `filter` (sparingly). Use `will-change` only during animation. No layout-thrashing animations (no animating `top/left/width/height`).
6. **Respect `prefers-reduced-motion`:** swap to simple, non-moving alternatives (instant state, subtle opacity) and kill smooth-scroll, marquee, gyro, and cursor effects.
7. Use `100svh` / `100dvh`, never `100vh` (mobile browser bars).
8. All GSAP code lives in **client components**, uses **`useGSAP()` from `@gsap/react`** with a `scope`, and cleans up via `gsap.context` / `gsap.matchMedia()`.
9. Accessible: semantic HTML, visible focus states, alt text, keyboard-operable, contrast AA on text. Decorative layers get `aria-hidden="true"`.
10. Placeholders for images I must supply are fine (see §9) but they must be **wired up and styled** so I only drop in files.

---

## 1. TECH STACK & SETUP

```bash
npx create-next-app@latest portfolio --ts --tailwind --eslint --app --src-dir --import-alias "@/*"
cd portfolio
npm i gsap @gsap/react motion lenis
npm i -D @types/node
```

| Need | Use |
|---|---|
| Timeline / scroll animation | `gsap` + `ScrollTrigger` |
| Char/word/line splitting | `gsap/SplitText` (free) |
| Path drawing (doodles, arrows) | `gsap/DrawSVGPlugin` (free) |
| Shape morphing (sparkle glyphs) | `gsap/MorphSVGPlugin` (free) |
| Drag + throw physics | `gsap/Draggable` + `gsap/InertiaPlugin` (free) |
| Layout transitions (card → detail) | `gsap/Flip` **or** Motion `layoutId` |
| Text scramble | `gsap/ScrambleTextPlugin` (free) |
| Scroll-velocity / direction | `gsap/Observer` + `ScrollTrigger.getVelocity` |
| Smooth wheel scrolling (desktop only) | `lenis` synced to `gsap.ticker` |
| Springs, gestures, presence, layout | `motion/react` (`motion`, `AnimatePresence`, `useSpring`, `useMotionValue`, `useTransform`, `LayoutGroup`) |

> All GSAP plugins are now free; import from `gsap/<Plugin>`.

**`src/lib/gsap.ts`** (register once, import everywhere on the client):

```ts
"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { Flip } from "gsap/Flip";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { Observer } from "gsap/Observer";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(
  useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin, MorphSVGPlugin,
  Draggable, InertiaPlugin, Flip, ScrambleTextPlugin, Observer
);

export { gsap, ScrollTrigger, SplitText, Draggable, Flip, Observer, useGSAP };
```

Use `gsap.matchMedia()` with these breakpoints in every section component:

```ts
const mm = gsap.matchMedia();
mm.add(
  {
    desktop: "(min-width: 1024px) and (pointer: fine)",
    touch: "(max-width: 1023px), (pointer: coarse)",
    reduce: "(prefers-reduced-motion: reduce)",
  },
  (ctx) => {
    const { desktop, touch, reduce } = ctx.conditions as Record<string, boolean>;
    // build the animation variant for each condition
  }
);
```

---

## 2. DESIGN LANGUAGE (extracted from the reference image)

**Mood:** editorial, analog, tactile, "designer's desk". Monochrome paper + ink with ONE loud red accent.

### 2.1 Tokens (`globals.css`, Tailwind v4)

```css
@import "tailwindcss";

@theme {
  --color-paper: #efeeea;        /* crumpled paper base */
  --color-paper-2: #e6e4de;
  --color-ink: #0b0b0b;          /* near-black */
  --color-ink-2: #1a1a1a;
  --color-grid: rgba(0, 0, 0, 0.07);
  --color-sticker: #e8312a;      /* the red outline / accent */
  --color-muted: #5c5c58;

  --font-display: var(--font-archivo), "Arial Black", sans-serif; /* width 125, weight 900 */
  --font-body: var(--font-inter), system-ui, sans-serif;
  --font-hand: var(--font-caveat), cursive;                      /* doodle notes */
  --font-mono: var(--font-jetbrains), ui-monospace, monospace;   /* tiny labels, tags */
}
```

Fonts via `next/font/google`: **Archivo** (variable, use `wdth` axis 125 + weight 900 for the giant headings — wide, heavy, tight tracking `-0.03em`, line-height `0.85`), **Inter** (body, tiny sizes 11–13px like the reference), **Caveat** (handwritten notes), **JetBrains Mono** (labels/years).

### 2.2 Textures (build these, don't skip)

- **Paper:** full-page fixed layer using an inline SVG `feTurbulence` (baseFrequency ~0.8, 3 octaves) + a second large low-frequency turbulence blended with `mix-blend-mode: multiply` for crumple shading. Optional: a real crumpled-paper JPG in `/public/textures/paper.jpg` with the SVG as fallback.
- **Grid:** `background-image: linear-gradient(var(--color-grid) 1px, transparent 1px), linear-gradient(90deg, var(--color-grid) 1px, transparent 1px); background-size: 28px 28px;` — the grid **parallax-drifts slower than content** (scrub) and on touch **shifts with device tilt** (see §7.6).
- **Film grain:** animated 6-frame noise overlay (steps(6), 8% opacity), `pointer-events:none`.
- **Torn edges:** generated jagged `clip-path: polygon(...)` (utility in §6.6) with a 2px lighter "paper fibre" edge using a duplicated layer offset by 3px.

### 2.3 Recurring motifs from the reference

1. Giant heavy wordmark with a **hand-illustrated character replacing a letter** (the "O" in PORTFOLIO).
2. Tiny label text in the corners (`FULL-STACK DEVELOPER` left, `2026` right).
3. **Hand-drawn curved arrow + handwritten note** pointing at the avatar.
4. Glyph row `✷ ✦ ♣` (sparkles) as dividers.
5. **Selection box with 8 handles** around the full-body photo (like Figma/Photoshop transform box).
6. Section headings in the same giant heavy font: `HELLO`, `EDUCATION`, `SKILLS`, `EXPERIENCE`.
7. **Software-icon tiles** (rounded squares with 2-letter monograms like Ps / Ai / Ae) → reuse as **tech-stack tiles** (Re, Nx, Ts, Tw, Gs, ...).
8. **Black torn-paper band** with a giant, cropped, horizontally scrolling name; portrait **cutout with red sticker outline** overlapping the band.
9. Polaroid / photo cards peeking up from the bottom, slightly rotated.

---

## 3. INFORMATION ARCHITECTURE

Single-page, anchored sections + a detail overlay for projects:

```
/                       → one scroll experience
  #top        Hero (PORTFOLIO wordmark)
  #hello      About (summary) + selection-box photo + Skills + Experience + Education
  #band       Black torn band — giant moving name + red-outlined portrait
  #work       Selected Work (6 project polaroids → detail overlay)
  #patent     Published Patent (stamp + AR foil card)
  #contact    Contact + footer
```

Floating nav: a compact pill (mix-blend-difference so it works over black/paper) with section links; on mobile it becomes a bottom pill with a **full-screen torn-paper menu** that rips open (clip-path).

### Folder structure

```
src/
  app/
    layout.tsx            (fonts, metadata, JSON-LD, <Providers/>)
    page.tsx              (composes sections)
    globals.css
    opengraph-image.tsx
  components/
    providers/ SmoothScroll.tsx, Preloader.tsx, CustomCursor.tsx, TiltProvider.tsx
    ui/ TearEdge.tsx, PaperBackground.tsx, SplitHeading.tsx, MagneticButton.tsx,
        SelectionBox.tsx, TechTile.tsx, Sparkle.tsx, Doodle.tsx, Marquee.tsx, Stamp.tsx
    sections/ Hero.tsx, Hello.tsx, Skills.tsx, Experience.tsx, Education.tsx,
              Band.tsx, Work.tsx, ProjectCard.tsx, ProjectDetail.tsx,
              Patent.tsx, Contact.tsx, Nav.tsx
  data/ content.ts
  hooks/ useIsTouch.ts, useScrollVelocity.ts, useTilt.ts, useHaptics.ts
  lib/ gsap.ts, tear.ts, utils.ts
public/ images/, textures/, doodles/
```

---

## 4. GLOBAL SYSTEMS (build these first)

### 4.1 Preloader — "paper tear open" (all devices)
- Black screen with a counter `000 → 100` (GSAP `snap` tween) in the giant font, plus the glyphs `✷ ✦ ♣` cycling shapes with **MorphSVG**.
- At 100: the screen **rips open along a jagged horizontal tear** — two clip-path polygons (top half / bottom half) peel away in opposite directions with slight rotation (`rotate: ±1.5`), revealing the hero.
- Total ≤ 2.2s. Add `navigator.vibrate?.(15)` on the rip (touch). Hero intro timeline starts at the rip's 60% mark (use a `gsap.timeline` label).
- Skip with `sessionStorage` on repeat visits (wrapped in try/catch).

### 4.2 Smooth scroll
- **Desktop (fine pointer):** `Lenis` (`lerp: 0.09`) driven by `gsap.ticker`, with `ScrollTrigger.update` on Lenis scroll, `gsap.ticker.lagSmoothing(0)`.
- **Touch:** keep **native scroll** (do NOT hijack). Use `ScrollTrigger.config({ ignoreMobileResize: true })` and handle `100svh`.

### 4.3 Cursor (desktop only) + Touch feedback (mobile)
- **Desktop:** custom cursor = small ink dot + a trailing ring (Motion `useSpring`). States: over links → ring grows with label (`VIEW`, `OPEN`, `COPY`); over draggables → `DRAG`; over the black band → inverts via `mix-blend-mode: difference`.
- **Touch:** on `pointerdown` anywhere interactive spawn an **ink-splat ripple** (SVG blob, scale 0→1 with elastic ease, then dissolves) + light haptic `navigator.vibrate?.(8)`. This is the mobile replacement for hover.

### 4.3b Pencil progress
- A thin hand-drawn squiggly line (SVG path) at the top whose **DrawSVG** end is scrubbed 0→100% across the full page scroll.

### 4.4 Scroll-velocity juice (all devices)
- Read `ScrollTrigger.getVelocity()`; apply `skewY` (clamped ±4°) to giant headings and **stretch** to the marquee speed. Smoothly relax back with `gsap.quickTo`.

### 4.5 Text system — `SplitHeading`
- `SplitText` with `type: "chars,lines"`, `mask: "lines"`. Default reveal: chars rotate in from `rotationX: -90, yPercent: 110, transformOrigin: "0% 50% -40px"` with `stagger: { each: 0.02, from: "random" }` → lands with `expo.out`. Variants: `scramble`, `wave`, `typewriter-ink`.
- Re-split on resize (debounced) / `autoSplit: true`; revert on cleanup.

### 4.6 Magnetic + tap-bounce buttons
- Desktop: magnetic pull via `gsap.quickTo`. Touch: no magnet — **squash & stretch** spring on `pointerdown` (`scaleX 1.08, scaleY .9` → elastic back).

---

## 5. CONTENT (verbatim from resume — put in `src/data/content.ts`)

```ts
export const person = {
  name: "Santhosh V P",
  role: "Full Stack Developer",
  location: "CBE-47, Tamil Nadu",
  phone: "+91 9715524124",
  email: "santhoshvenugopal2004@gmail.com",
  linkedin: "https://www.linkedin.com/",   // TODO: replace with real URL
  github: "https://github.com/",           // TODO: replace with real URL
  summary:
    "Full-stack Web developer with 3+ years of experience building scalable applications, websites, and backend systems. Skilled across frontend and backend with a focus on performance and maintainable architectures. Experienced delivering premium animated frontends, enterprise management platforms, and SaaS products across multiple concurrent roles.",
} as const;

export const experience = [
  {
    role: "Full Stack Developer",
    company: "Wise Work",
    period: "Sep 2024 – Present",
    type: "Full-time",
    points: [
      "Built and shipped an end-to-end Course Platform & Management Website — handling architecture, backend APIs, and frontend delivery.",
      "Designed and delivered 5 premium animated landing pages using Next.js, Tailwind CSS, and GSAP, significantly elevating the company's digital presence.",
      "Managed and evolved the company's software branding — building a reusable component library and design system adopted across all products.",
      "Collaborated cross-functionally to define UI/UX standards and ensure consistent, high-quality user experiences across all web properties.",
    ],
  },
  {
    role: "Full Stack Developer",
    company: "Eight Bit Technologies",
    period: "Jan 2024 – Aug 2024",
    type: "Part-time",
    points: [
      "Developed a comprehensive Payroll Management Software with salary computation, leave tracking, and statutory compliance features.",
      "Building an On-Demand Service Booking platform, enabling real-time scheduling, service provider management, and customer-facing booking flows.",
    ],
  },
] as const;

export const education = {
  degree: "Bachelor of Technology in Artificial Intelligence and Machine Learning",
  school: "SNS College of Technology",
  period: "Nov 2022 – May 2026",
  cgpa: "7.8",
} as const;

export const skills = {
  Frontend: ["React", "Next.js", "TypeScript", "Tailwind", "ShadCN", "GSAP", "React-Motion", "TanStack Query"],
  Backend: ["NestJS", "Express.js", "FastAPI", "PostgreSQL", "MongoDB", "Redis", "MySQL", "WebRTC", "WebSockets"],
  Tools: ["Git/GitHub", "Figma", "Docker", "Postman", "Insomnia", "Vercel", "Render", "AWS"],
} as const;

export const patent = {
  title: "WEARIN – Augmented Reality T-Shirt Patent",
  status: "Published",
  blurb:
    "Published a patent for an innovative Augmented Reality T-shirt that brings printed designs to life through interactive digital experiences using AR technology.",
} as const;

export const projects = [
  {
    id: "course-portal",
    title: "Course Management & Learning Portal",
    org: "Wise Work",
    summary:
      "Full-stack course platform where instructors can create, manage, and publish structured courses with video modules, assessments, and progress tracking for learners.",
    features: ["Role-based dashboards (admin, instructor, student)", "Content scheduling", "Enrollment management"],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Node.js", "PostgreSQL"],
  },
  {
    id: "electronics-service",
    title: "On-Demand Electronics Service App",
    org: "Eight Bit Technologies",
    summary:
      "On demand service platform for electronics repair (phones, laptops, tablets) — customers book authorised service centre visits, track repair status, and manage device insurance claims in real time.",
    features: ["Service provider onboarding", "Slot-based scheduling", "Repair status timeline", "Insurance tracking", "Multi-city support"],
    stack: ["React", "TypeScript", "Next.js", "PostgreSQL", "Tailwind CSS"],
  },
  {
    id: "pos-billing",
    title: "POS Billing Software",
    org: "Eight Bit Technologies",
    summary:
      "Developed a comprehensive POS Billing Software featuring product management, billing, inventory tracking, sales reporting, and customer management for Hotel businesses.",
    features: ["Product management", "Billing", "Inventory tracking", "Sales reporting", "Customer management"],
    stack: ["React", "ElectronJS", "TypeScript", "Tailwind CSS", "Shadcn", "React-Motion", "TanStack Query"],
  },
  {
    id: "hrms-payroll",
    title: "HRMS & Payroll System",
    org: "Eight Bit Technologies",
    summary:
      "Enterprise HR suite with payroll engine, leave/attendance tracking, and audit workflows supporting complex organisational hierarchies.",
    features: ["Payroll engine", "Leave & attendance tracking", "Audit workflows", "Complex org hierarchies"],
    stack: ["React", "ElectronJS", "TypeScript", "Tailwind CSS", "Shadcn", "React-Motion", "TanStack Query"],
  },
  {
    id: "msm-field-service",
    title: "MSM Field Service Management",
    org: "Eight Bit Technologies",
    summary:
      "Field service app for complaints, engineer scheduling, repairs, and claims — with ticket lifecycle, dashboards, QR scanning, CSV exports, multi-tenant support, and PWAs.",
    features: ["Ticket lifecycle", "Dashboards", "QR scanning", "CSV exports", "Multi-tenant support", "PWA"],
    stack: ["React", "TypeScript", "Express.js", "PostgreSQL"],
  },
  {
    id: "catering-system",
    title: "Catering Service Management System",
    org: "Eight Bit Technologies",
    summary:
      "End-to-end platform for catering operations — covering order intake, menu & stock management, real-time inventory tracking, billing with GST, and delivery scheduling.",
    features: ["Order intake", "Menu & stock management", "Real-time inventory", "Billing with GST", "Delivery scheduling"],
    stack: ["React", "TypeScript", "Express.js", "PostgreSQL"],
  },
] as const;
```

---

## 6. SECTION-BY-SECTION SPEC

Each section lists **Layout → Desktop animation → Mobile animation**.

### 6.1 Hero — `#top`

**Layout (mirrors the reference):**
- Top-left tiny mono label `FULL-STACK DEVELOPER`; top-right `2026`.
- Center: giant wordmark **`PORTFOLIO`** (Archivo wide 900, ~`clamp(64px, 17vw, 260px)`), with the **second "O" replaced** by a circular hand-illustrated avatar (`/public/images/avatar-illustration.svg|png`; if missing, render a stylized placeholder SVG head).
- Below the avatar: a hand-drawn curved arrow (SVG path) with a Caveat note: **"Santhosh"** (or "that's me").
- Below: the glyph row `✷ ✦ ♣`.
- Mobile: wordmark wraps to two lines `PORT` / `FOLIO` with the avatar bridging them.

**Desktop animation**
1. After preloader rip: chars of the wordmark drop in with `rotationX` + `yPercent` stagger from random, masked by line.
2. The avatar **scales from 0 with elastic overshoot** and the neighbouring letters physically **shove aside** (animate letter `x` by ±1.5% during the overshoot).
3. Arrow path **DrawSVG** 0→100%, then the note **scrambles** in (`ScrambleTextPlugin`).
4. Glyphs: each **MorphSVG**-morphs between ✷ → ✦ → ♣ in a loop, and spin faster with scroll velocity.
5. Pointer parallax: avatar eyes (if SVG) track cursor; wordmark has a subtle 3D tilt (`rotateX/Y` ±4°) via Motion `useSpring`.
6. On scroll out: the wordmark letters **fall with gravity stagger** and rotate (scrubbed), like paper cut-outs dropping.

**Mobile animation**
1. Same intro, plus **tap the avatar** → it squash-stretches, spins 360°, and emits a burst of 12 sparkle glyphs (GSAP physics-ish with `gravity` via `ease: "power2.in"` on y), haptic tick.
2. Instead of pointer parallax → **device-tilt parallax** (§7.6) on avatar/arrow/glyphs; fallback: auto-drifting sine motion when permission is denied.
3. Scroll-out uses the same scrubbed letter-drop (works with touch scroll).

### 6.2 Hello / About — `#hello`

**Layout (mirrors reference mid-section):**
- 3 columns on desktop: **left** = full-body photo in a **selection box**; **center** = giant `HELLO` + intro copy + `EDUCATION`; **right** = `SKILLS` tiles + `EXPERIENCE`.
- Mobile: stacked order → `HELLO` + copy → photo with selection box → Skills → Experience → Education.
- Copy: `Hi, I'm Santhosh V P.` then the `person.summary` in tiny editorial type (12–13px, `text-muted`, generous leading).

**`SelectionBox` component (signature element):**
- Dashed/solid thin box + **8 square handles** (white fill, ink border) + a tiny dimension badge (`1080 × 1920`) like Figma.
- **Desktop:** box draws itself on scroll-in (4 border segments scale from corners, handles pop with `back.out(3)` stagger). Drag the photo with `Draggable + InertiaPlugin` (throw & bounce within the section). Dragging a **corner handle rotates** the photo (Draggable `type: "rotation"`), with the badge showing live angle.
- **Mobile:** same — touch-drag the photo with inertia; **corner handles are 44px tap targets** that rotate via touch; add a one-time "drag me" doodle hint that DrawSVGs and fades after first interaction. Two-finger pinch scales (Motion `onPan` or Pointer Events math), clamped 0.8–1.3, springs back on release.
- Idle: handles breathe (scale 1 ↔ 1.15).

**HELLO heading:** letters **stack-and-settle** — each char starts rotated randomly and offset, then snaps into place with elastic ease, ink "stamp" squash on landing. On mobile trigger on `ScrollTrigger` `start: "top 85%"`.

**Skills (tiles like Ps/Ai/Ae):**
- `TechTile`: 56px rounded-14 square, dark bg, 2-letter monogram in colored text (use a restrained palette: white, red accent, grey), thin colored inner border like the Adobe icons. Mapping example: React→`Re`, Next.js→`Nx`, TypeScript→`Ts`, Tailwind→`Tw`, GSAP→`Gs`, ShadCN→`Sh`, React-Motion→`Rm`, TanStack Query→`Tq`, NestJS→`Ns`, Express.js→`Ex`, FastAPI→`Fa`, PostgreSQL→`Pg`, MongoDB→`Mg`, Redis→`Rd`, MySQL→`My`, WebRTC→`Rt`, WebSockets→`Ws`, Git/GitHub→`Gh`, Figma→`Fg`, Docker→`Dk`, Postman→`Pm`, Insomnia→`In`, Vercel→`Vc`, Render→`Rn`, AWS→`Aw`. Full tech name appears as a tooltip (desktop) / **bottom-sheet chip on tap** (mobile).
- Group headings `Frontend / Backend / Tools` in mono caps.
- **Desktop:** tiles drop in with **spring physics** (Motion) from above with stagger, and **repel from the cursor** (tiles within 120px get pushed with `quickTo`, then spring back).
- **Mobile:** tiles drop in the same way; **tap = wobble + jelly squash**, and tiles are **draggable with inertia and edge-bounce** inside their group container (play-with-it feel); tilt the phone → tiles slide slightly (gyro, §7.6).

**Experience:**
- Two entries (Wise Work, Eight Bit Technologies). Layout like the reference: period in mono (`Sep 2024 – Present`), role bold, company beneath, bullets in tiny type.
- A vertical **ink timeline** line **DrawSVG-scrubs** with scroll; each node pops as it's reached.
- Bullets reveal via **line-masked SplitText slide-up with clip-path** (not opacity-only), each bullet's leading dot **scribbles** (draws) in.
- "Part-time" / "Present" badges: `Present` has a pulsing red dot.
- **Mobile:** same vertical timeline (it's naturally mobile-friendly); cards **tilt in 3D based on scroll position** (`rotateX` from 12°→0° scrubbed) instead of hover.

**Education:**
- Degree, college, period, `CGPA 7.8`.
- CGPA **counts up** (`0.0 → 7.8`) with a tiny **slot-machine digit roll**; degree text uses scramble-in. A small graduation-cap doodle draws itself.

### 6.3 Black Torn Band — `#band`

**Layout (mirrors the reference's dark strip):**
- Full-bleed black section, **torn paper edge on top and bottom** (jagged `clip-path`, fibre edge visible).
- Giant cropped marquee text **`SANTHOSH V P`** repeated, ~`clamp(120px, 28vw, 420px)`, white, partially clipped by screen edges.
- Centered over it: **portrait cutout (`/public/images/portrait.png`) with a red sticker outline** (2–3px white inner + `--color-sticker` outer offset stroke; implement with stacked `drop-shadow` filters or an SVG `feMorphology` dilate in red) overlapping the top torn edge.

**Desktop animation**
1. **Rip-open on scroll:** the top and bottom paper strips are pinned layers that **peel apart** (scrubbed `clip-path` + `rotate` + `y`) revealing the black band as it enters.
2. Marquee scrolls horizontally; **direction flips with scroll direction** and **speed multiplies with scroll velocity** (Observer).
3. Portrait: sticker **"peels" in** (a diagonal clip-path wipe with a curled-corner shadow), then **follows the pointer** with 3D tilt + the red outline **trails by 12px** (parallax of the red layer).
4. Text behind the portrait has **mix-blend-mode: difference** strip passing under it.

**Mobile animation**
1. Peel-apart rip is **scrubbed by touch scroll** (same code, smaller travel distances via `matchMedia`).
2. Marquee runs and responds to scroll velocity (works on touch).
3. Portrait: **tap to "re-stick"** the sticker — peels off and slaps back with squash + haptic. Tilt phone → red outline layer shifts (gyro).
4. Use `100svh` pinning only if smooth; otherwise unpinned parallax to avoid jank.

### 6.4 Selected Work — `#work`

**Layout:** heading `SELECTED WORK` in giant type (partially cropped by the section's top edge like "THE STU…" in the reference). Six project cards styled as **polaroids** (white card, thick bottom margin with handwritten title in Caveat, tape strip on top, slight random rotation −4°…+4°). Card visual = a stylized generated mock panel (gradient/ink pattern with the project's monogram) since there are no screenshots — AI: create 6 distinct abstract SVG covers (grid, dots, waves, barcode, rings, blueprint lines) in monochrome + red.

**Desktop animation**
1. **Pinned stacked-deck:** cards start as a messy pile; on scroll they **fly off the pile one by one** (scrubbed) along curved paths into a **horizontal scroll rail** (pin the section, translate the track). Each card has a depth parallax (translateZ via scale).
2. Hover: card lifts (`translateZ`, rotate to 0, shadow grows), tape wiggles, cover has a **liquid-distortion** feel via an SVG `feTurbulence + feDisplacementMap` whose `baseFrequency` animates on hover.
3. Click: **Flip / `layoutId`** shared-element expand into `ProjectDetail` overlay (card morphs to full panel; background dims with a circular clip-path reveal from the click point).

**Mobile animation**
1. **No hover.** Cards are a **swipeable stack** (Draggable/Motion drag): swipe a polaroid away with inertia and rotation; the next card scales up from behind with spring. Counter `01/06` rolls (slot-digit).
2. Alternative flow if stack feels cramped: native vertical list where each card **tilts in 3D (`rotateX`) and un-tapes** as it hits center (scrubbed), with `snap`.
3. Tap → same shared-element expand (full-screen bottom sheet that can be **drag-dismissed** downward with velocity).
4. Haptic tick on swipe/open.

**`ProjectDetail` overlay (both):**
- Title (SplitText), `org` as mono tag, summary, features as a checklist whose ticks **draw** (DrawSVG), stack as chips that **pop in with spring stagger**.
- Prev/Next project controls; ESC / swipe-down / close button. Lock body scroll; trap focus.

### 6.5 Patent — `#patent`

- Section title `PUBLISHED PATENT`.
- Centerpiece: a **holographic foil card** for **WEARIN – Augmented Reality T-Shirt Patent** with a T-shirt line illustration (SVG) whose printed design "comes alive": the print layer shows animated concentric rings/glyphs (looping GSAP) to hint AR.
- A big **rubber stamp** `PUBLISHED` (red, rotated −12°) **slams down** (scale 3→1, slight shake, ink-bleed filter via `feTurbulence`) when entering view; haptic on slam (touch).
- **Desktop:** card has pointer-driven 3D tilt + moving conic-gradient foil highlight.
- **Mobile:** foil highlight and tilt are driven by **gyroscope** (§7.6); fallback = drag to tilt, and an idle auto-sweep shimmer.
- Blurb text: line-mask reveal.

### 6.6 Contact — `#contact`

- Giant `LET'S TALK` heading (chars **bounce like letter magnets** — desktop: repel from cursor; mobile: bounce on tap and respond to tilt).
- Contact rows: Email (tap/click to **copy** with a toast "Copied ✓" — animated check draws), Phone (`tel:`), LinkedIn, GitHub, Location. Row hover (desktop) = background wipes in from the cursor's entry side; mobile = row wipes on touch-down.
- Footer: giant outlined `SANTHOSH V P` that **fills with ink as you scroll to bottom** (scrubbed `clip-path` fill), a "Back to top" button that makes the **page roll up like a scroll** (scrubbed scale + `scrollTo` ease), ✷ ✦ ♣ glyph row, `© 2026`.

**Torn-edge utility (`src/lib/tear.ts`)** — generate once, memoize per seed:

```ts
export function tornPolygon(opts: {
  side: "top" | "bottom";
  steps?: number;      // jag count, e.g. 40
  amplitude?: number;  // % depth, e.g. 2.2
  seed?: number;
}): string {
  const { side, steps = 40, amplitude = 2.2, seed = 1 } = opts;
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * 100;
    const y = rnd() * amplitude + (i % 2 ? amplitude * 0.4 : 0);
    pts.push(`${x.toFixed(2)}% ${side === "top" ? y.toFixed(2) : (100 - y).toFixed(2)}%`);
  }
  return side === "top"
    ? `polygon(0% 100%, 0% 0%, ${pts.join(", ")}, 100% 100%)`
    : `polygon(0% 0%, ${pts.join(", ")}, 100% 100%, 0% 100%)`;
}
```

---

## 7. ADVANCED / "NEW-GEN" ANIMATION TOOLKIT (use these deliberately)

1. **SplitText mask choreography** (3D char flips, line masks, random-origin staggers).
2. **ScrollTrigger scrub + pinning** with `scrub: 0.6–1` and `anticipatePin: 1`.
3. **DrawSVG** for doodles, arrows, timeline, check marks, signature line.
4. **MorphSVG** for the glyph row and preloader.
5. **Flip / Motion `layoutId`** for shared-element card→detail.
6. **Draggable + InertiaPlugin** for throw-able photo, tiles, polaroid swipes, bottom sheet (touch-friendly: `allowNativeTouchScrolling: true` and `dragClickables: false`).
7. **Observer** for scroll direction/velocity & swipe gestures.
8. **Clip-path reveals** (`inset()`, `circle()`, `polygon()` torn wipes) — signature transition style of the site.
9. **SVG filters**: `feTurbulence`/`feDisplacementMap` (liquid hover, ink bleed), `feMorphology` (sticker outline). Provide reduced-quality fallback on low-end devices.
10. **Spring physics** (Motion `useSpring`, `type: "spring"`) for tiles, cursor, tap feedback.
11. **Velocity-reactive** skew/stretch for text & marquee.
12. **Scramble text** for labels and nav hover/tap.
13. **Squash & stretch** on landings (cartoon principles: anticipation, overshoot, settle).
14. **CSS scroll-driven animations** (`animation-timeline: view()`) as progressive enhancement for tiny decorative bits (sparkle parallax), with GSAP as the baseline.
15. **View Transitions API** for the menu → section jump (wrap in feature check).
16. **Device orientation tilt** (see 7.6).
17. **Haptics** via `navigator.vibrate` (feature-checked; Android mainly).
18. **Gradient/conic foil** shimmers driven by CSS variables updated with `quickSetter`.

### 7.6 Tilt / Gyro (mobile parity for hover-parallax) — `TiltProvider`

- Provide a React context exposing normalized `{ x, y }` in `[-1, 1]`.
- Desktop (fine pointer): derived from mouse position.
- Touch: from `deviceorientation` (`gamma`/`beta`, low-pass filtered, clamped ±25°).
- **iOS needs a user gesture + permission:** show a small, tasteful pill after the preloader — `✦ Tap to enable tilt` — which calls `DeviceOrientationEvent.requestPermission()`. If denied/unavailable → fallback to a slow Lissajous idle drift so the page still feels alive.
- Consumers (hero avatar, grid, portrait outline, patent foil, tech tiles) read the context and use `gsap.quickTo` to apply.

---

## 8. RESPONSIVE RULES

| Breakpoint | Behavior |
|---|---|
| `< 640` (phone) | single column; wordmark 2 lines; swipe-stack projects; bottom nav pill; 44px tap targets; reduced particle counts |
| `640–1023` (tablet) | 2 columns in Hello; project rail with touch drag |
| `≥ 1024` (desktop) | 3 columns; pinned horizontal rail; custom cursor; Lenis |
| `pointer: coarse` | no hover-only content; tap/tilt/drag replacements everywhere |

- Fluid type via `clamp()`. Test at 360×740, 390×844, 768×1024, 1280×800, 1920×1080.
- Prevent horizontal overflow (`overflow-x: clip` on `body`), handle iOS address-bar resize (`ScrollTrigger.config({ ignoreMobileResize: true })`).
- Pause all loops (marquee, glyph morph, shimmer) when the tab is hidden or the section is off-screen (`ScrollTrigger.create({ onToggle })`).

---

## 9. ASSETS TO WIRE UP (I will replace the files)

Create these paths and render **good-looking placeholders** (grey cutout silhouette / simple SVG) if missing, with `// TODO` comments:

```
/public/images/avatar-illustration.svg     (hand-drawn head that replaces the "O")
/public/images/fullbody-cutout.png         (transparent PNG, standing pose; used in selection box)
/public/images/portrait-cutout.png         (transparent PNG, head+shoulders; used in black band)
/public/textures/paper.jpg                 (optional crumpled paper; SVG-noise fallback)
/public/doodles/arrow.svg                  (curved hand-drawn arrow)
/public/og.png
```

---

## 10. SEO, A11Y, QUALITY

- `metadata` with title `Santhosh V P — Full Stack Developer Portfolio 2026`, description from summary, OpenGraph/Twitter image, `theme-color` paper.
- JSON-LD `Person` schema (name, jobTitle, email, sameAs links).
- Skip-to-content link; focus ring = 2px red outline offset 3px.
- All overlays: `role="dialog"`, `aria-modal`, focus trap, ESC close, restore focus.
- Reduced motion: preloader becomes a simple instant reveal; marquee static; no gyro; reveals use short opacity+clip-path only.
- Lighthouse targets: Performance ≥ 90 mobile, Accessibility ≥ 95, SEO 100. Use `next/image`, `priority` on LCP elements, `next/font`, dynamic import heavy client sections (`ssr: false` only where needed).
- No layout shift: reserve sizes for images and split-text containers.

---

## 11. BUILD ORDER (follow exactly)

1. Scaffold project, install deps, set fonts, Tailwind tokens, `lib/gsap.ts`, `globals.css` (paper, grid, grain).
2. `data/content.ts` (exactly as §5).
3. Global providers: `SmoothScroll`, `TiltProvider`, `CustomCursor` / touch ripple, `Preloader`, pencil progress bar, `Nav`.
4. UI primitives: `SplitHeading`, `TearEdge`, `SelectionBox`, `TechTile`, `Sparkle`, `Marquee`, `Stamp`, `MagneticButton`.
5. Sections in order: Hero → Hello (+ Skills, Experience, Education) → Band → Work (+ ProjectDetail) → Patent → Contact.
6. Add scroll-velocity juice, gyro tilt, haptics.
7. Responsive pass at all breakpoints; fix every overflow and jank.
8. Reduced-motion pass, a11y pass, SEO pass, performance pass.
9. Final: `npm run build` must pass with **zero TypeScript and ESLint errors**.

---

## 12. DEFINITION OF DONE (self-check before replying)

- [ ] Every resume item appears: summary, both jobs with all bullets, education + CGPA, all skills, patent, **all 6 projects** with features and stacks.
- [ ] No section relies on plain fade/slide-up; each uses ≥ 1 technique from §7.
- [ ] Every hover effect has a **touch** equivalent (tap, drag, tilt, or scroll-scrub).
- [ ] Looks like the reference: paper + grid, giant heavy type, torn black band, red sticker outline portrait, selection-box photo, doodles, polaroids.
- [ ] Works at 360px wide without horizontal scroll; animations stay smooth.
- [ ] `prefers-reduced-motion` handled.
- [ ] Complete files delivered (no truncated code, no "..." placeholders).
- [ ] README with run/deploy (Vercel) instructions and a list of assets to replace + the two social URLs to fill in.

**Now build it. Start with step 1 and output every file in full.**
