# DESIGN.md — 木鱼念诵（五色主题设计系统）

Single source of truth for visual design, calibrated color palettes, typography, motion, and anti-patterns.

## 1. Visual Atmosphere

- **Philosophy:** Quiet temple instrument, not a gamified productivity dashboard. The UI steps back so the wooden fish and chanting rhythm occupy attention.
- **Density:** Airy (3/10) on the chanting stage; Balanced (5/10) on lists and discovery.
- **Variance:** Restrained (3/10) — calm vertical rhythm inside a single 460px centered column.
- **Motion:** Fluid CSS (5/10) — tactile press damping, gentle breathing, subtle ripple, zero flashy theatrics.

## 2. Calibrated Color System（五套色系 × 浅/深双模式）

All palettes use calibrated, low-fatigue neutral canvases (subtle warm/cool tint ≤ 5% saturation, zero green-tinted dark grays) paired with a singular accent. Pure black (`#000000`) is banned. Color schemes are controlled orthogonally via `<html data-palette>` and `<html data-theme>`.

**Default Palette for new users:** **佛金 (`gold`)**.

| ID | Label | Light Accent | Dark Accent | Light Canvas (`--c-bg`) | Dark Canvas (`--c-bg`) | Temperament |
| --- | --- | --- | --- | --- | --- | --- |
| `gold` (default) | 佛金 | `#9E742A` | `#D6AE60` | `#FAF7F0` | `#141210` | Warm ivory rice paper & gilded bronze on dark sandalwood |
| `jade` | 静玉 | `#2D6251` | `#7EAE96` | `#F8F7F4` | `#121211` | Neutral warm-paper & pine jade |
| `sandal` | 沉香 | `#84573B` | `#C49A78` | `#F9F6F1` | `#151210` | Morandi roasted wood brown matching the wooden fish |
| `cinnabar` | 朱砂 | `#9F4A3F` | `#D48276` | `#F9F6F4` | `#151212` | Muted temple seal clay & dark stone |
| `mist` | 雾岚 | `#4A657A` | `#8BA7BC` | `#F6F7F8` | `#111315` | Cool slate mist & quiet dusk ink |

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

- **Chanting Stage (`/`):** Deliberately minimal — no switcher dropdown, no numeric target label on the progress bar. Users focus on tapping, not staring at remaining numbers. Radial aura and tap ripples inherit `--c-accent`.
- **Appearance Settings:** Two independent controls — mode (`system` / `light` / `dark`) and 5-swatch palette grid (`gold`, `jade`, `sandal`, `cinnabar`, `mist`). Both sync `<html data-theme>`, `<html data-palette>`, and `<meta name="theme-color">`.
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
