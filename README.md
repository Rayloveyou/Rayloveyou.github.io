# Nghiem Xuan Dat — DevOps Portfolio

Static, single-page portfolio site. No framework, no build step, no tracking.
Vanilla HTML + modular CSS + ES modules.

## Run locally

```bash
python3 -m http.server 4173
# http://localhost:4173
```

ES modules require a server — opening `index.html` via `file://` will not work.

## Structure

```
.
├── index.html                 # All markup. Static content + render slots.
├── assets/
│   ├── badges/                # Official Credly cert artwork (CKA, AWS SAA, AWS CCP)
│   ├── cv/                    # PDF CV (linked from every CTA)
│   └── img/                   # profile.jpg (1200×1500), profile-sm.jpg (600×750)
├── css/
│   ├── main.css               # Only stylesheet linked from index.html
│   ├── base/                  # tokens, reset, typography, layout
│   ├── components/            # button, chip, card, stat, nav, marquee,
│   │                          #   mark-row (brand logo strips), architecture, footer
│   └── sections/              # hero, stack, experience, projects, contact
├── js/
│   ├── main.js                # Entry point — renders content, then wires behaviour
│   ├── data/                  # ← EDIT CONTENT HERE
│   │   ├── profile-data.js    # Identity, hiring facts, metrics, CERTIFICATIONS
│   │   ├── skills-data.js     # Stack wall groups, services, ticker
│   │   ├── experience-data.js # Companies (no dates)
│   │   └── projects-data.js   # Work + architecture diagrams, repos, filters
│   └── modules/
│       ├── tech-icons.js      # GENERATED brand marks — see "Brand icons"
│       ├── render-architecture.js  # Layered diagram renderer
│       └── …                  # Other renderers + behaviour, one concern per file
└── docs/
    ├── design-guidelines.md
    ├── deployment-guide.md
    └── screenshots/
```

## Editing content

All copy lives in `js/data/*.js`. Nothing content-related needs an HTML edit.

| Change | File |
|---|---|
| Contact, availability, hiring facts, metrics, certifications | `js/data/profile-data.js` |
| Stack wall, services, ticker | `js/data/skills-data.js` |
| Companies and their outcome lines | `js/data/experience-data.js` |
| Work items, architecture diagrams, repos, filters | `js/data/projects-data.js` |

Adding work — append an object to `projects` in `projects-data.js`:

```js
{
  id: "unique-slug",
  kind: "Platform Engineering",      // small accent label
  org:  "Company · Product",
  title: "What it is called",
  desc: "ONE line — this is all the card shows.",
  summary: "A paragraph of context: what the problem was and why it mattered.",
  did: [                             // the detail dialog's "What I did" list
    "One line per thing you actually changed, outcome first",
  ],
  metrics: [{ v: "38%", l: "Cost reduction" }],
  diagram: {                         // renders as a layered architecture view
    tiers: [
      { label: "ci",  nodes: [{ icon: "gitlab", label: "GitLab CI" }] },
      { label: "run", nodes: [{ icon: "eks", label: "AWS EKS" }, { label: "Aurora" }] },
    ],
  },
  icons: ["eks", "terraform", "argocd"],   // keys from tech-icons.js
  categories: ["platform", "cloud"],       // must match ids in projectFilters
}
```

`summary` and `did` appear only in the detail dialog, which opens when the
card is clicked (or focused and activated with Enter/Space).

Keep node labels under ~16 characters so each tier stays on one line.
A node without `icon` renders as a dashed box — use it for things with no
brand mark (Longhorn, Aurora, vGPU). Filter counts update automatically.

## Brand icons

`js/modules/tech-icons.js` is **generated** from Simple Icons — do not hand-edit
its entries. To add a technology:

1. Confirm the slug exists: `https://cdn.jsdelivr.net/npm/simple-icons@13/icons/<slug>.svg`
2. Add a `key: (slug, "Label", "#brandhex")` row to `TECH` in `tools/gen-tech-icons.py`
3. `python3 tools/gen-tech-icons.py` (downloads and caches what it needs)

Icons render in full brand colour. Each entry carries two hexes — one tuned
for the dark surface and one for light — because several official brand
colours (Helm navy, GitHub black, Vault yellow) are illegible on one or the
other. Wrappers get both via `techVars(key)`; CSS picks per theme.

## Certification badges

`assets/badges/*.png` are the official Credly images. To add one, grab the
badge from the Credly share page, resize to 220×220, and append an entry to
`certifications` in `profile-data.js`.

> **Confidentiality:** employer work is described at architecture level only —
> no internal hostnames, cluster endpoints, repository URLs or customer data.
> Keep new entries to that standard.

## Replacing the photo

Source should be a 4:5 portrait with the face in the upper third:

```bash
magick source.jpg -crop 960x1200+230+395 +repage -resize 1200x1500 -quality 86 assets/img/profile.jpg
magick assets/img/profile.jpg -resize 600x750 -quality 82 assets/img/profile-sm.jpg
```

## Deploy

Any static host works — it is plain files. See `docs/deployment-guide.md`
for GitHub Pages, Cloudflare Pages, S3 + CloudFront and nginx/Docker.

## Browser support

Modern evergreen browsers. Uses CSS nesting-free custom properties,
`grid-template-rows: 0fr→1fr` transitions, `aspect-ratio`, `backdrop-filter`
and ES modules. Honours `prefers-reduced-motion` and `prefers-color-scheme`.
