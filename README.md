# Michael Kage — A Builder’s Story

The root domain is a cinematic portfolio for Michael Kage: an independent builder in Lagos, Nigeria. It introduces the person, moves through the origin story, and lets a changing selection of real projects do the talking.

**Live:** https://michaelkage.github.io/

Built with static HTML, CSS, vanilla JavaScript and a custom Three.js scene. No frontend framework or build step.

## The experience

- **A dimensional 3D world:** a custom extruded K monogram, Arduino-inspired board, laptop, intersecting gateways, a continuous sculpted wireframe terrain, architectural orbital frames, constellations and a particle spiral. Mouse movement adds subtle parallax; camera interpolation follows scroll position. Camera movement follows the story as visitors scroll.
- **A short, story-led introduction:** curiosity, the shift from using tools to building them, the workshop, and what comes next. Copy stays concise; the visual world carries the atmosphere.
- **Featured Builds:** curated full-width editorial rows with typographic hierarchy, concise descriptions, inline technology tags and direct links.
- **Live project directory:** up to eight recently updated public, non-fork, non-archived repositories, fetched from GitHub when the page loads.
- **Project discovery:** compact filter chips generated from repository languages and topics. No bulky search field and no GitHub-generated social-preview tiles.
- **About:** a brief introduction to Michael, his interests and working approach.
- **Secondary utilities:** the existing desktop environment, command palette, settings, session recovery and launch history remain available with desktop mode and system settings launched from the Ctrl+K command palette rather than the main header.

The interface supports English, Yoruba, Nigerian Pidgin, French, Simplified Chinese, Portuguese, Spanish, German, Arabic and Hindi. Supported browser locales are detected automatically; visitors can also choose manually. Arabic switches the document to right-to-left layout.

## Change the featured projects

The homepage's featured selection is controlled by:

`assets/featured-projects.json`

That file is the source of truth for the Featured Builds section.

- Reorder the objects in `featured` to change the order on the homepage.
- Add an object to feature a new project.
- Remove an object to unfeature a project.
- Edit `name`, `category`, `description`, `href`, `tags`, `mark`, `motif` and `accent` to change its presentation.
- Use a local case-study path such as `./work/example.html`, or a trusted HTTPS URL.

No HTML edits are needed for routine project rotation. The portfolio reads this manifest at runtime. If it cannot be loaded, it falls back to the four starter projects.

## Live repository directory

The separate project directory remains automatic. It excludes this portfolio repository and Daily-Log, then sorts qualifying repositories by GitHub `pushed_at`. README opening paragraphs are cleaned and capped at 230 characters; summaries are cached in the visitor's browser for seven days. GitHub API failures produce a clear fallback link to the public profile.

The live directory is rendered as full-width editorial rows. Thumbnail rectangles, technology-logo tiles and bordered card containers are deliberately absent. The old screenshot-capture workflow and generated preview images have been removed.

Daily-Log owns repository histories, activity timelines, project analytics and engineering notes. The portfolio links there rather than duplicating those views.

## Application routes

| Destination | Route |
|---|---|
| Root portfolio | `/` |
| Campus Plug | `/campus-plug67/` |
| OmniPocket | `/OmniPocket/` |
| WasteLens dashboard prototype | `/wastelens-dashboard-prototype/` |
| Daily-Log | `/Daily-Log/` |

## Technical implementation

- Static HTML, CSS and vanilla JavaScript.
- Three.js 0.160.0 for the procedural 3D world.
- One bounded GitHub REST request loads the public repository inventory.
- README summaries are cleaned, bounded and cached locally.
- Featured Builds are managed independently through `assets/featured-projects.json`.
- Filter chips are generated from repository languages and topics.
- The PWA shell caches the homepage, manifest and icon; API data remains network-only.
- The PWA theme and app icon match the dark graphite and copper KAGE identity.
- Reduced-motion preferences disable continuous 3D animation.

## Browser-local preferences

The desktop utilities store preferences in the current browser profile. They are not synchronized across devices.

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

## Validation and deployment

GitHub Pages publishes the root site. The link-health workflow checks HTML structure, unique IDs, inline JavaScript syntax, the application lifecycle manager, the live project inventory, README summaries, filter chips, the featured-project manifest, PWA consistency and public route reachability. On pushes, it waits for the deployed homepage to match the committed source before checking routes.

The link-health check verifies HTTP reachability. It does not claim to verify application authentication, backend dependencies or end-to-end behavior inside embedded applications.
