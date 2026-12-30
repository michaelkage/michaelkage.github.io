# Michael Kage — Software Portfolio

The root domain is Michael Kage's personal builder profile: a clear introduction, working principles, a curated selection of active builds, and a live directory of recently updated public repositories. It presents the person and the way he works first, then lets the projects prove it.

**Live:** https://michaelkage.github.io/

The portfolio uses plain HTML, CSS, and JavaScript. It has no framework, build step, package manager, or runtime dependency.


### Language and project identity
- The portfolio interface supports English, Yoruba, Nigerian Pidgin, French, Simplified Chinese, Portuguese, Spanish, German, Arabic, and Hindi. It detects supported browser locales automatically (including regional variants such as pt-BR and zh-CN), offers a manual language selector, and stores the visitor's preference locally. Arabic switches the document to right-to-left layout.
- Project cards use Devicon assets from jsDelivr based on repository language/topic metadata, with a website favicon fallback when a repository has a homepage. Cards keep their initials if no suitable icon is available.

## Portfolio structure

- **Personal introduction:** an editorial hero that positions Michael Kage as an independent builder working across web, mobile, automation, and infrastructure.
- **Working principles:** a short explanation of the build approach—start with the problem, build and learn, then make the result dependable.
- **Curated builds:** four manually selected project spotlights (Fetch, NETWATCH, Phone Intelligence, and WhatsApp Control Workspace) with concise, README-grounded descriptions and direct source links.
- **Live repository index:** up to eight recently updated, public, non-fork, non-archived repositories, fetched from the GitHub account at page load.
- **Project showcase:** a clean editorial list rather than boxed repository cards. Each row pairs a compact real browser screenshot (when the capture pipeline has one) with a readable project brief, technology tags, update context, and source/live links. If a screenshot is unavailable, the portfolio uses its own restrained typographic treatment—never GitHub's auto-generated repository social-preview artwork.
- **Project explanations:** each featured card reads the repository's GitHub README and extracts its opening useful paragraph into a short project brief. GitHub's repository description is the fallback; when neither exists, the card says documentation is unavailable rather than inventing features. Summaries are cleaned of Markdown/badges, capped at 230 characters, and cached in the visitor's browser for seven days.
- **Project discovery:** visitors can filter the live selection by repository language or GitHub topic, or combine a category with free-text search across project names, summaries, and tags. Filter choices are generated from the current featured repositories rather than maintained as a static category list.
- **Full repository index:** a link to GitHub for the complete repository catalogue.
- **Development journal:** Daily-Log owns repository histories, activity timelines, project analytics, and engineering notes. The portfolio links there rather than duplicating those views.

The project selection excludes the portfolio repository itself and Daily-Log. The list is sorted by GitHub pushed_at, so new and recently updated projects appear without editing the portfolio source.

## Application routes

| Destination | Route |
|---|---|
| Root portfolio | `/` |
| Campus Plug | `/campus-plug67/` |
| OmniPocket | `/OmniPocket/` |
| WasteLens dashboard prototype | `/wastelens-dashboard-prototype/` |
| Daily-Log | `/Daily-Log/` |

The optional desktop environment and command palette remain available as secondary utilities; they are not the homepage's primary presentation.

## Technical implementation

- Static HTML, CSS, and vanilla JavaScript.
- One bounded GitHub REST request loads the public repository inventory.
- Each featured project makes one bounded GitHub README request in parallel; summaries are cached locally for seven days to avoid repeated requests and remain usable if browser storage is unavailable.
- Project cards are created from the live response; no manually maintained project shortlist.
- A scheduled GitHub Actions job discovers the same eight featured repositories, captures their live homepage or GitHub Pages site with headless Chromium, and publishes optimized JPEG previews to `assets/project-previews/`.
- Browser screenshots use a 1440×810 viewport and a 480 KB per-image budget. The pipeline only captures public HTTPS targets and validates DNS-resolved addresses to avoid private-network destinations.
- The generated `assets/project-previews/manifest.json` maps repository full names to their latest successful capture. Failed or unavailable sites retain the portfolio's own designed fallback; GitHub-generated Open Graph repository cards are deliberately not displayed in the showcase.
- The preview workflow runs daily and can be started manually from GitHub Actions. Its commits only update the preview asset directory and do not trigger another capture run.
- Language, up to three GitHub topics, stars, and update recency provide project context without reproducing the activity history maintained by Daily-Log.
- Accessible category filter chips are generated from languages and topics in the live eight-project selection; the existing search narrows those results by card text.
- Forks, archived repositories, the portfolio repository, and Daily-Log are excluded from the selected-work grid.
- The live list is limited to the eight most recently pushed qualifying repositories.
- GitHub API failures produce a clear fallback link to the public profile. Project cards distinguish source links from verified HTTP(S) homepage links.
- The PWA shell caches only the portfolio, manifest, and icon; API data remains network-only.

## Browser-local preferences

The retained desktop utilities store preferences in the current browser profile. These values are not synchronized across devices.

| Key | Purpose |
|---|---|
| `mk.system.booted.v1` | First-visit boot sequence state |
| `mk.system.settings.v1` | Compact layout and motion preferences |
| `mk.system.pinned.v1` | Pinned application and repository links |
| `mk.system.notifications.v1` | Recent system notifications and read state |
| `mk.system.windows.v1` | Per-application window geometry |
| `mk.system.session.v1` | Last desktop session and window layout |
| `mk.system.session.marker.v1` | Interrupted-tab session marker |
| `mk.system.launch-history.v1` | Last 30 application launches |

## Repository structure

```text
.
├── .github/
│   └── workflows/
│       ├── portfolio-link-health.yml
│       └── project-previews.yml
├── assets/
│   └── project-previews/
│       └── manifest.json (generated)
├── icons/
│   └── mk-system.svg
├── scripts/
│   └── capture-project-previews.mjs
├── index.html
├── manifest.webmanifest
├── sw.js
└── README.md
```

## Visual system

The portfolio uses an editorial visual system: oversized Newsreader display typography, IBM Plex Mono utility labels, warm paper and ink surfaces, and a restrained vermilion accent. Curated project spotlights use distinct typographic artwork rather than generic repository cards. Fonts load from Google Fonts with local serif and monospace fallbacks.

## Validation and deployment

GitHub Pages publishes the root site. The link-health workflow validates HTML structure, unique IDs, inline JavaScript syntax, service-worker syntax, manifest/icon consistency, live project inventory logic, and public route reachability. On pushes, it waits for the deployed homepage to match the committed source byte-for-byte before checking routes.

The link-health check verifies HTTP reachability. It does not claim to verify application authentication, backend dependencies, or end-to-end behavior inside embedded applications.