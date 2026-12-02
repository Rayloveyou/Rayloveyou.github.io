# Design Guidelines

## Concept

Dark-first "console" aesthetic for an SRE audience, built **icon-first**: a
brand mark replaces its own name wherever the mark is the recognisable thing.
A recruiter scanning for a stack match reads logos far faster than tag text.

Information order follows the hiring funnel, not a CV:

1. **Hero** — name, title, certification badges, availability, three numbers
2. **Snapshot** — engagement type, location, work mode, response time
3. **Proof** — the metric board
4. **Services → Stack → Experience** — can he do it, with what, where
5. **Work** — outcomes paired with the architecture that produced them;
   each card opens a dialog with summary, what was done, and the full diagram
6. **Repos → Certifications → Contact**

The motto band sits immediately after the stack wall on purpose: it is the
reply to the section above it — the logos are not the point.

The accent ramp is sampled from the fern greens in the hero portrait, so the
photo and the UI read as one system instead of a photo pasted onto a theme.

## Tokens

Single source: `css/base/tokens.css`. Never hardcode a colour, radius,
duration or space value in a component.

| Group | Token prefix | Notes |
|---|---|---|
| Accent ramp | `--mint-*`, `--azure-*` | `--mint-500` is primary |
| Surfaces | `--bg-*` | base → sunken → surface → raised |
| Text | `--fg-*` | primary → secondary → muted → faint |
| Lines | `--line-*` | subtle → default → strong → accent |
| Space | `--sp-N` | 4px base scale |
| Motion | `--dur-*`, `--ease-*` | `--ease-out` for entrances |

### Theming

Dark is the designed default (`:root`). Light is an explicit **remap of the
same token names** under `:root[data-theme="light"]` — never a filter inversion.
Accents darken in light mode to hold AA contrast on light surfaces.

Theme is applied pre-paint by an inline script in `<head>` so returning
visitors never see a flash of the wrong theme.

## Type

| Face | Role |
|---|---|
| Space Grotesk | Headings, stat values — geometric, slightly technical |
| Inter | Body prose |
| JetBrains Mono | Labels, metrics, paths, chips, eyebrows |

Scale is fluid via `clamp()`. Mono is used for anything machine-ish; this is
the main device separating "data" from "writing" on the page.

## Layout

- Max width 1200px, fluid gutters.
- Section rhythm: `--section-y`, with a hairline gradient divider between
  stacked sections.
- Alternating `--bg-sunken` sections to group related content.
- **Stack wall**: full-width rows of `label | marks`. A multi-column grid was
  tried first and left ragged holes, because grid rows equalise to the tallest
  group. Rows also echo the tier rhythm of the architecture diagrams.
- **Work rows**: `copy | diagram` at 1fr / 25rem. Narrower than ~24rem and the
  diagram tiers start wrapping mid-row.
- **Experience**: three equal company cards. No dates and no "current" badge —
  scale and stack match are what a contract recruiter screens on, and the
  ordering already carries recency.
- **Detail dialog**: native `<dialog>`, not a hand-rolled overlay. It supplies
  focus trapping, Escape-to-close, page inertness and the correct role for
  free. Body scroll lock and focus return are the only things added.

## Motion

| Effect | Rule |
|---|---|
| Scroll reveal | Once only, then unobserved. Never replays. |
| Count-up | Cubic ease-out, 1.6s, on first view |
| Spotlight | Pointer-tracked radial on `.card--spotlight`; desktop + fine pointer only |
| Marquee | 45s linear loop of brand marks, pauses on hover |
| Role rotor | Uneven typing cadence — constant rate reads mechanical |
| Dialog | Scale + fade in on open; backdrop blurs the page behind |
| Diagram rail | A marker falls down each tier connector to imply direction |

Everything collapses under `prefers-reduced-motion: reduce`, including the
counter (settles instantly) and the rotor (shows the primary title only).

## Accessibility

- Single `h1`; no heading-level skips.
- Skip link to `#main`.
- Visible `:focus-visible` ring on the accent colour.
- Every icon-only control has an `aria-label`; decorative SVG is `aria-hidden`.
- Accordions use `aria-expanded` + `aria-controls`.
- Filters are `aria-pressed` toggles inside a labelled group.
- Nav scrollspy writes `aria-current`.
- `<noscript>` block points to the PDF résumé and email.

Verified: 0 unnamed controls, 0 missing alt text, 0 heading jumps,
no horizontal overflow at 390px or 1440px.

## Performance budget

Measured on the current build:

| Metric | Value |
|---|---|
| FCP | 256ms |
| CLS | ~0.000006 |
| Script duration | 12ms |
| JS heap | 0.81MB |
| DOM nodes | 2796 |

Images carry explicit `width`/`height` plus `srcset`, which is why CLS is
effectively zero. Keep it that way when adding media.

## Icon system

Two separate sets, deliberately:

- `js/modules/icons.js` — hand-drawn UI glyphs (mail, check, arrow), 1.75
  stroke on a 24×24 grid, tinted with `currentColor`.
- `js/modules/tech-icons.js` — **generated** brand marks from Simple Icons,
  solid fill, rendered in full brand colour.

Brand marks carry **two** hexes: `--brand` for the dark surface and
`--brand-light` for light. Several official colours are illegible on one of
them — Helm navy and GitHub black vanish on dark, Vault and Linux yellow
vanish on white — so each is nudged toward its own hue rather than greyed out.
`techVars(key)` emits both; CSS resolves `--mark` per theme.

Custom properties inherit downward only, so a wrapper that tints its own border
or background must set them itself. Never read them off the nested `<svg>`.

Certification badges are raster PNGs from Credly rather than redrawn marks:
the official artwork is the thing a recruiter recognises, and redrawing it
would misrepresent the credential.
