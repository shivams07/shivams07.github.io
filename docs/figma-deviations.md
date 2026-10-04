# Figma deviations register

Source file `qcwZv1EwyMCq1MHvePWLiI` (Portfolio, Community, by Ashwin). Frames measured: Home `7:14`,
Skills `56:20`, Projects `79:287`. That is 3 of 3 frames viewed and 3 of 3 measured. No variables are
defined (`get_variable_defs` returns `{}`), and no node is hidden.

| # | Where | Figma | Ships | Why |
|---|---|---|---|---|
| 1 | Home hero `20:63` | Full-bleed photo of the author + marquee text | uihut-style typographic hero with animated neon glow | Owner will not use a photo; spec §2 |
| 2 | All copy | Author's name, bio, projects, email, phone | Owner's content from `profile.ts` | Different person |
| 3 | Dock `7:44`, button 4 | Avatar image (`Skuyxz - Collection _ OpenSea`) | Icon button | Personal image of the author |
| 4 | Dock `7:44` | Positioned inside the hero (y 849) | `position: fixed`, bottom centre, every page | Navigation must stay reachable |
| 5 | Dock active item | `#d4d4d4` | `--color-neon` `#CDF45A` | uihut palette (spec §4) |
| 6 | Dock | No shadow (sat on a photo) | `0 10px 30px rgba(0,0,0,.18)` | Now floats over white sections |
| 7 | Contact circle `142:83` | `#455CE9` fill, white text | Neon fill, black text | uihut palette; black on neon passes AA |
| 8 | Contact fields `52:22`/`52:25` | "Email:" with colon, "Phone" without | "Email", "LinkedIn", no colons | Inconsistent labels; phone not shown |
| 9 | Skill card gap `62:44` | 29px (icon card) vs 30px (chip card `71:532`) | 30px for both | Same component, 1px drift |
| 10 | Skill chip `71:535` | `p-[24px]` inside a 50px-tall box | height 50px, horizontal padding 24px | Vertical padding impossible in the box |
| 11 | Skill icon rows `67:26` | Hand-staggered second row (`justify-end`) | Wrapping flex row | Content differs per card |
| 12 | Card arrow `20:95` | "Arrow Up Left Contained" rotated 44° | Circle-arrow pointing right, rotates on hover | Equivalent glyph, own icon set |
| 13 | Footer `49:77` | 565px tall, own 36px side padding, tagline offset 33px, wordmark ends 18px from bottom | Content inside `.container` on the `--gutter` grid; three rows (meta, wordmark, rule + legal), row gap `clamp(24px, 2.08vw, 40px)`, top padding `clamp(48px, 3.33vw, 64px)`, bottom padding `calc(var(--dock-clearance) + 24px)` (136px) | The footer ignored the grid (three left edges within 100px) and the fixed dock sat 18px under the name (audit 2.2); the last line now clears the dock top by about 42px |
| 14 | Footer arrow `49:81` | Decorative 142px white disc, curved arrow | "Back to top" button: 56px outlined circle (`1px rgba(255,255,255,.24)`), real up arrow, fills white on hover (fine pointers only); scrolls up and focuses the page h1 | Give it a function; the curved glyph read as "forward" and the white disc was the brightest object in the footer |
| 15 | Skills heading `56:145` | "Skills that fuel my passion" | "Skills & stack" | Professional tone |
| 16 | Card cover `20:82` | Image cropped at left −4.89%, top 3.07%, width 114.25% | `object-fit: cover; object-position: top` | Own screenshots |
| 17 | All frames | Desktop only (1920px) | Fluid `clamp()` down to 375px, tablet and mobile layouts | No smaller breakpoint exists in the file. Each minimum is a designed **floor**, not the exact 375px value. Pure-vw tokens resolve above their floor at 375px: \`--gutter\` ≈ 26px; \`--fs-wordmark\` sits on its 64px floor and the footer wordmark stacks on two lines below 768px. |
| 18 | Hero values | n/a (uihut is a flat preview image) | Designed values in `Hero.module.css` / `NeonGlow.module.css` | Rule 1: no values are read off screenshots |
| 19 | Top bar `59:19` | 61px side gutter (content uses 133px) | Kept: `--gutter-bar` 61px | Measured; reproduced 1:1 |
| 20 | Footer wordmark `49:78` | DM Sans 500 300px, tracking 6px, edge to edge | `--fs-wordmark: clamp(64px, 9.6vw, 184px)`, line-height 0.9, tracking −0.03em, left on the content edge, one line from 768px up, "Shivam" / "Singh" stacked below; decorative (`aria-hidden`) | The viewport-spanning name was 2.4x the hero h1 with positive tracking and sat off the grid (audit 2.2, L7); it now keeps one ratio to the type scale and leaves air on the right at every width |
| 21 | Project covers for Nomi / figma-to-code | Photo/screenshot covers | Designed SVG covers (`NomiCover`, `FigmaToCodeCover`) | No screenshots exist for an iOS app and an agent skill; values are designed, not measured |
| 22 | AI engineering skill card | Plain `#1e1e1e` card | Inset 1.5px neon ring + `0 0 40px rgba(205,244,90,.18)` glow | Marks the specialism (spec §2); designed, not measured |
| 23 | Hero glow | n/a | Solid-core radial gradients, 70px blur (50px + larger blobs on phones), drifting on 4, 5 and 6s cycles with wide sweeps | Tuned so the glow reads as neon on white and its motion is clearly visible (owner asked for livelier movement); static under reduced motion |
| 24 | Contact labels `52:22` (light pages) | `#7e7e7e` | `#616161` (`--color-muted`); dark tone keeps `#7e7e7e` | #7e7e7e is 4.06:1 on white, below WCAG AA 4.5:1 |
| 25 | Hero social column | n/a (designed) | Removed | The dock and the footer carry GitHub, LinkedIn and Email; the column only showed above 1600px and duplicated the dock (audit L12) |
| 26 | Footer tagline | DM Sans 300 100px display line | Mono kicker: IBM Plex Mono 400 `clamp(14px, 0.834vw, 16px)`, uppercase, tracking 0.08em, `#7e7e7e`; link row (Email, GitHub, LinkedIn, Download CV) in Inter 400 16px, 32px gaps; below 1024px the links drop under the kicker | A label at display size inverted the hierarchy (audit 2.2); the footer carried no links |
| 27 | Footer legal row | Copyright only as visually hidden text | 1px `rgba(255,255,255,.12)` rule, then a visible "© {year} Shivam Singh" in Inter 400 14px `#7e7e7e` | Sighted users never saw the copyright (audit L3) |
| 28 | Footer tone | Light footer on /skills, dark elsewhere | One dark footer on every page (`tone` prop removed); a 1px `rgba(255,255,255,.12)` rule on the grid at its top separates it from the dark contact block on /skills and is invisible under the light contact block elsewhere | The tone flip read as a different site's footer (audit 2.2) |
| 29 | Skills / Projects page headers | `min-height` 918px / 823px (frames had an image behind the heading) | No `min-height`; `padding-block: clamp(96px, 7.3vw, 140px) clamp(40px, 3vw, 64px)`; one-line subtitle (DM Sans 300 `--fs-body-l`, max 640px, `#616161` light / `#aaaaaa` dark); Skills h1 left-aligned like Projects | The headers were mostly empty space (audit H1); all three pages now open the same way |
| 30 | Heading type | "Selected Work" Inter 500 100px; Skills h1 DM Sans 400 140px centred; Projects h1 Inter 500 80px; contact heading Inter 400 77px; card titles Inter 400 40px | Every h1/h2 DM Sans 500, `--lh-display` 1.05, `--tracking-display` −0.02em. Hero h1 `--fs-h1` `clamp(44px, 6.25vw, 120px)`; h2s and the Skills/Projects h1 `--fs-h2` `clamp(40px, 4.17vw, 80px)` (page titles `text-wrap: balance`); project card titles DM Sans 500 `--fs-card-title` `clamp(22px, 1.67vw, 32px)` | Three heading systems read as stitched together (audit H4); Inter stays for UI text |
| 31 | Hero size and glow edge | n/a (designed) | `min-height: clamp(560px, 85svh, 860px)` (was `clamp(640px, 100svh, 972px)`); glow masked with `linear-gradient(to bottom, #000 60%, transparent 100%)`; animation timing unchanged (row 23) | The blur ended on a hard line at the hero's bottom edge and the hero was mostly empty on tablets (audit H3, M1) |
| 32 | Top bar statement `59:19` | `max-width: 600px` | `max-width: 44ch; text-wrap: balance` | "end." was orphaned on its own line at 1920 (audit M2) |
| 33 | About row | Detail right-aligned, row centred, no heading | Mono kicker "About" (IBM Plex Mono 14px uppercase, 0.08em, `#616161`); detail left-aligned, `max-width: 52ch`, line-height 1.45; row top-aligned so the lead sits under the kicker; `padding-top: var(--space-66)` | Ragged-left light grey text is the hardest setting to read and the section had no anchor (audit M3) |
| 34 | Works caption | Uppercase DM Sans 300 22px | Sentence case, DM Sans 300 18px, `#616161`, `max-width: 40ch` | All caps light text read as placeholder (audit L9) |
