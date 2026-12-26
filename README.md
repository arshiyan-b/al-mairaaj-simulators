# Al Mairaaj Simulators

Standalone React app hosting interactive science simulators, deployed independently
at `simulators.almairaaj.com`. Kept separate from the main Al Mairaaj app so this
project's dependencies, build size, and deploy cadence don't affect the core LMS.

## How it connects to the main app

The main app's `simulators` database table has a `page_path` column per simulator.
When a student or teacher clicks a simulator, it opens `page_path` in a new tab.
Once this subdomain is live, update those rows to point here, e.g.:

```sql
UPDATE simulators
SET page_path = 'https://simulators.almairaaj.com/periodic-table'
WHERE slug = 'periodic-table';
```

No changes are needed on the main app's code for this - it already treats
`page_path` as an arbitrary URL and opens it in a new tab.

`docs/publish-simulators.sql` publishes the first four simulators and sets their links
and thumbnails in one go.

## Adding a new simulator

1. Create `src/pages/YourSimulator.jsx`. Use `SimCanvas` for 3D (it handles
   device quality and missing WebGL) and the controls in `src/ui/controls.jsx`.
2. Add a 16:9 thumbnail to `public/thumbs/`.
3. Add an entry to `src/simulatorRegistry.js`. This creates the route and lists the
   simulator on the home page.
4. Point the matching row in the main app's `simulators` table at it.

## Performance notes

- `src/lib/quality.js` picks a quality level per device, and `SimCanvas` lowers the
  resolution if frames run slow.
- Planet surfaces are painted once on the GPU at load, not every frame.
- Each organelle is one merged mesh, and the cell only redraws when something changes.
- three.js is its own chunk, cached across simulators. The periodic table loads it only
  when an element is opened.

## Credits

Earth day and night maps derive from NASA Visible Earth imagery (public domain), taken
from the `three-globe` package. All other surfaces and models are generated in code.

## Local development

```bash
npm install
npm run dev
```

## Build for production

```bash
npm run build
```

Outputs static files to `dist/` - deploy that folder to any static host (the
project's own VPS via nginx, Vercel, Netlify, GitHub Pages, etc.) pointed at
`simulators.almairaaj.com`.

## Authentication

This app currently has **no login requirement** - anyone with a simulator's direct
URL can open it. That's fine for purely educational content with nothing
student-specific. If a future simulator needs to know who's using it (tracking
progress, restricting access), you'll need to either:

- Share the main app's session cookie by setting `SESSION_DOMAIN=.almairaaj.com`
  in the main Laravel app, or
- Have the main app generate a short-lived signed token and pass it in the URL
  when linking here, verified on load.
