# DESIGN.md — 木鱼念诵（玄墨静玉）

Single source of truth for visual design, color calibration, typography, motion, and anti-patterns.

## 1. Visual Atmosphere

- **Philosophy:** Quiet temple instrument, not a gamified productivity dashboard. The UI steps back so the wooden fish and chanting rhythm occupy attention.
- **Density:** Airy (3/10) on the chanting stage; Balanced (5/10) on lists and discovery.
- **Variance:** Restrained (3/10) — calm vertical rhythm inside a single 460px centered column.
- **Motion:** Fluid CSS (5/10) — tactile press damping, gentle breathing, subtle ripple, zero flashy theatrics.

## 2. Calibrated Color System（玄墨静玉）

Neutral surfaces carry **zero green tint**. Color chroma lives exclusively in the singular Jade accent (`--c-accent`) and sparse milestone Gold (`--c-gold`). Pure black (`#000000`) is banned.

### Light Mode（生宣静玉）
| Role | Token | Hex | Usage |
| --- | --- | --- | --- |
| Canvas | `--c-bg` | `#F8F7F4` | Main page background (warm rice paper) |
| Surface | `--c-surface` | `#F0EEE9` | Cards, inputs, segmented control tracks |
| Primary Ink | `--c-ink` | `#1D1D1B` | Titles, primary copy |
| Secondary Ink | `--c-ink-soft` | `#52504B` | Descriptions, secondary icons |
| Muted Stone | `--c-muted` | `#807D77` | Metadata, labels, timestamps |
| Hairline | `--c-line` | `rgba(29, 29, 27, 0.10)` | 1px dividers, card borders |
| Accent (Pine Jade) | `--c-accent` | `#2D6251` | Primary CTA, active nav, progress fill |
| Accent Deep | `--c-accent-deep` | `#214A3D` | Pressed/hover emphasis |
| Accent Wash | `--c-accent-soft` | `#E2EDE8` | Soft accent chips, active card wash |
| Milestone Gold | `--c-gold` | `#A68448` | Completed round progress, rank accents |
| Danger Cinnabar | `--c-danger` | `#B8443A` | Destructive actions, inline errors |
| Outer Frame | `--outside` | `#EAE8E3` | Desktop viewport backdrop outside 460px |

### Dark Mode（玄墨静玉）
| Role | Token | Hex | Usage |
| --- | --- | --- | --- |
| Canvas (Obsidian Ink) | `--c-bg` | `#121211` | Main page background (warm off-black) |
| Surface (Charcoal) | `--c-surface` | `#1B1B19` | Cards, inputs, elevated sheets |
| Primary Ink (Rice White) | `--c-ink` | `#ECEAE4` | Titles, primary copy |
| Secondary Ink (Warm Ash) | `--c-ink-soft` | `#B2AFA8` | Descriptions, secondary icons |
| Muted Stone | `--c-muted` | `#86837C` | Metadata, labels, timestamps |
| Hairline | `--c-line` | `rgba(236, 234, 228, 0.10)` | 1px dividers, card borders |
| Accent (Quiet Jade) | `--c-accent` | `#7EAE96` | Primary CTA, active nav, progress fill |
| Accent Deep | `--c-accent-deep` | `#A0CAB4` | Hover/emphasis |
| Accent Wash | `--c-accent-soft` | `#223029` | Soft accent chips, active card wash |
| Milestone Gold | `--c-gold` | `#CAAE76` | Completed round progress, rank accents |
| Danger Cinnabar | `--c-danger` | `#EB867A` | Destructive actions, inline errors |
| Outer Frame | `--outside` | `#0B0B0A` | Desktop viewport backdrop outside 460px |

## 3. Typography

- **Sans Stack:** `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`
- **Serif Stack (`--font-serif`):** `"Songti SC", "STSong", "Noto Serif CJK SC", "Source Han Serif SC", "SimSun", serif` — used for page titles, practice titles, and sheet headings to evoke printed scripture.
- **Scale:** Page title `30px` (`font-weight: 600`, `line-height: 1.3`), card title `20px`, body `14px`, metadata `11.5px–12px`.
- **Numbers:** Always `font-variant-numeric: tabular-nums` so counts never jitter.

## 4. Layout & Responsive Rules

- Single centered mobile-first column: `max-width: 460px`, `min-height: 100dvh` (never `100vh`).
- All modals, bottom sheets, and overlays are constrained to `width: min(100%, 460px)` centered horizontally.
- Minimum `44px` tap target for all interactive controls.
- Safe-area insets respected on top and bottom (`env(safe-area-inset-*)`).

## 5. Components & Interaction

- **Chanting Stage (`/`):** Deliberately minimal — no switcher dropdown, no numeric target label on the progress bar. Users focus on tapping, not staring at remaining numbers. Warm subtle radial aura behind the wooden fish.
- **Buttons:** Tactile press feedback (`transform: scale(0.97)` on `:active`), no outer neon glows. Destructive confirmations always use `.danger-button` (Cinnabar).
- **Cards:** 1px hairline border (`--c-line`), subtle hover/active tint, GPU-only transitions (`transform`, `opacity`, `border-color`, `background`).
- **Sheets & Dialogs:** Slide-up cubic-bezier entrance, backdrop scrim (`--c-scrim`), Escape key to dismiss, body scroll locked while open.
- **Loading States:** Dimension-matched skeleton cards for list/journey views; gentle wooden-fish breathing on the chanting stage.

## 6. Anti-Patterns (Never Do)

- No pure black (`#000000`) or green-tinted dark backgrounds (`#171D1A`).
- No purple/blue AI neon gradients or glowing drop shadows.
- No emojis in UI chrome.
- No generic circular spinners; use skeletons or wooden-fish breathing.
- No extra widgets, dropdowns, or target numbers cluttering the chanting stage.
