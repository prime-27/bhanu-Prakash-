# Bhanu Prakash: astronomer, stargazing expert and developer

Personal portfolio website for Bhanu Prakash. Scrolling the page is one journey: from a hillside under the night sky, out past the Moon, planets, nebulae and galaxies to the cosmic web, and finally home to the human body, made of stardust, and back to the Big Bang. Every scene is made of particles drawn in the browser.

## What's in this repository

| Path | What it is |
| --- | --- |
| `index.html` | The page: metadata, fonts and script tags |
| `css/styles.css` | All styles, built on the brand kit's tokens |
| `js/universe.js` | The WebGL particle universe: thirteen formations and the scroll-driven journey |
| `js/app.js` | The React interface: navigation, sections, Cassiopeia expertise map, star-life process, rippling dividers, stardust lab, projects, gallery, astrophotography stacking demo and contact form |
| `astrarium/` | The Astrarium page: what the universe sandbox is, screenshots, a click-to-start live preview, and the user guide (`astrarium/docs/`, with a PDF copy) |
| `astrarium/app/` | The Astrarium app itself, at bhanuastro.in/astrarium/app/: a copy of the built app. To update it, replace this folder's contents with a new build |
| `labs/` | The Labs, at bhanuastro.in/labs/: the Deep Space, Physics and MSc pages of beyondthesky.in, built from the same source in this site's brand kit. It is a built copy: to update it, run `npx vite build --config labs/vite.labs.config.js` in `horizons-export/apps/web` of the beyondthesky_new repository and replace this folder's contents with `labs/dist/` (see `labs/README.md` there) |
| `quiz/` | The Space Quiz, at bhanuastro.in/quiz/: 240+ questions in six levels (Easy to PhD), plain JavaScript in this site's palette. `questions.js` is copied from beyondthesky.in (`horizons-export/apps/web/src/data/quizQuestions.js` in beyondthesky_new); copy it over again to update. Best scores stay on the visitor's device |
| `namemysky/` | NameMySky, at bhanuastro.in/namemysky/: names the stars in a visitor’s own sky photo or video, on their device. The source is `NameMySky.jsx`; after editing it, rebuild with `npx esbuild namemysky/NameMySky.jsx --bundle --alias:react=./namemysky/react-global.js --format=esm --charset=utf8 --target=es2020 --outfile=namemysky/namemysky.js` and change the `?v=` numbers in `namemysky/index.html` |
| `star-namer/`, `asterism/` | Forward the tool’s earlier addresses to `namemysky/` |
| `equations/` | Universe of Equations, at bhanuastro.in/equations/: 661 equations, a solver and a 3D studio. It is a built copy of prime-27/universe-of-equations-web in this site's brand: to update it, run `python3 tools/build-equations.py path/to/universe-of-equations-web` |
| `legal/` | Copyright, terms of use, privacy and credits, for the site and for Astrarium (linked from every footer) |
| `assets/` | Site files, such as the favicon |
| `brand/` | The brand kit: brand book, the thirteen-stop journey, design tokens, logos and patterns |

There is no build step. React 18 and htm load from public CDNs, so the folder can be hosted as it is.

## Physics layers

On top of the particles, the universe follows real physics. Each layer is explained on the page in a "Physics" note at its stop.

| Theory | Where | What you see |
| --- | --- | --- |
| General relativity | Every stop from the Moon on | A spacetime grid that dips under each mass: the Sun and planets, a narrow steep well at the Crab pulsar, a deep funnel at Sagittarius A*. The cursor has mass too. |
| Gravitational lensing | Sagittarius A*, Andromeda | Background stars bend around the lens, with a second image inside the ring (exaggerated for Andromeda) |
| Hawking radiation | Sagittarius A* | Faint particles escaping the shadow's edge while their partners fall in |
| Dark matter | The Milky Way | An invisible halo that the cursor reveals |
| Dark energy | The cosmic web | The web and the grid under it expand faster and faster as you scroll |
| Stellar nucleosynthesis | We are stardust | A human figure coloured by where its mass was made, fed by dust from four sources |
| Quantum uncertainty | We are stardust | Each point is a fuzzy cloud until the cursor measures it |
| Special relativity | Everywhere | Scroll fast and stars crowd ahead and turn bluer (aberration and Doppler shift); scroll back and they redden |
| Kepler's laws | The Solar System | Elliptical orbits (Mercury and Mars stretched), with a wedge behind Mars sweeping equal areas in equal times |
| Nuclear fusion | The Solar System | Flashes in the Sun's core |
| Pulsar beams | The Crab Nebula | Two lighthouse beams sweeping round, slowed 20 times, with the pulsar flashing in step |
| Time dilation | The Crab Nebula, Sagittarius A* | Two ticking clocks in the Physics note: one far away, one deep in the gravity |
| Frame dragging | Sagittarius A* | The grid twists into a whirlpool around the spinning black hole |
| Doppler beaming | Sagittarius A* | The side of the disk moving toward you is brighter and bluer |
| Tidal stretching | Sagittarius A* | The disk stretches toward the hole near the cursor |
| Gravitational waves | Andromeda | Spiral ripples across the grid from a pair of black holes |
| Quantum entanglement | We are stardust | Paired clouds: measure one and both settle, one amber and one blue |
| Vacuum fluctuations | We are stardust | Particle pairs flickering in and out of empty space |
| Cosmic inflation and the CMB | The Big Bang (chapter XIII) | One bright point expands; matter gathers into clusters inside the speckled cosmic microwave background. "Replay the Big Bang" restarts it |

The numbers for each stop (grid depth, lens strength and the notes) are in the `PHYS` list in `js/universe.js`.

## Run it locally

Any static file server works. From this folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Publish it

- **GitHub Pages:** the live site is published from the `website` branch (Settings → Pages → "Deploy from a branch", root folder). Push changes to `website` to publish them; keep `main` matching it.
- **Netlify or Vercel:** import the repository with no build command and the root folder as the output.
- **Custom domain:** the site lives at https://bhanuastro.in (previously stargazinghyderabad.com; registrar DNS records below). The `CNAME` file tells GitHub Pages the address. The DNS records at Hostinger are:

  | Type | Name | Points to |
  | --- | --- | --- |
  | A | @ | 185.199.108.153 |
  | A | @ | 185.199.109.153 |
  | A | @ | 185.199.110.153 |
  | A | @ | 185.199.111.153 |
  | CNAME | www | prime-27.github.io |

  If the domain ever changes, update `CNAME` and every `https://bhanuastro.in` address (in `index.html`, `sitemap.xml`, `robots.txt`, the notes and `js/app.js`).

## Before launch

The site is a draft. Amber dashed tags on the page mark details still to confirm:

- University, graduation year and the start year of outreach work
- Event photographs, with permission
- Your own astrophotos for the Astrophotography section: put the image files in `assets/astro/` and set each `src` in the `astroPhotos` list in `js/app.js` (for example `"assets/astro/moon.jpg"`)
- Real projects, with links and your role in each
- Programming languages and tools
- Contact email, social links and service area
- The contact form opens a ready-written email or WhatsApp message to Bhanu. For messages that arrive without the visitor’s email app, connect a form service such as Formspree

## Editing content

Text for every section lives in the `CONTENT` object near the top of `js/app.js`. The thirteen journey stops, with their distances and facts, are the `SCENES` list in `js/universe.js`. Colors, type and spacing follow `brand/tokens.json`. Change a value there and in the `:root` block of `css/styles.css`.

### Adding a public session

Add an entry to the `EVENTS` list in `js/app.js` (there is an example in the comment above it). Each event appears under "Upcoming sessions" and is also published to Google as an Event, so it can show up in event searches.

### Sky Notes

Articles are plain pages in `notes/`. To add one, copy an existing note, change its title, description and text, add it to the `NOTES` list in `js/app.js`, and add its address to `sitemap.xml`. Review the three starter notes before publishing: they are written in your voice.


### After changing CSS or JavaScript

Browsers keep the site's files for about 10 minutes. When you change `css/styles.css`, `js/universe.js` or `js/app.js`, also change the `?v=` number after those file names in `index.html` (any new number works, such as today's date and time). Visitors then get the new files straight away.

### Writing next month's Sky Note

1. Copy the newest monthly note in `notes/` (for example `sky-february-2027.html`) and rename it, such as `sky-march-2027.html`.
2. Change the title, description, the "Monthly sky" label and the text. Use the site's **Tonight's Sky** panel and **Sky calendar** to check planet times, New and Full Moons and meteor showers for Hyderabad.
3. Add it to the top of the `NOTES` list in `js/app.js`, add its address to `sitemap.xml`, and bump the `?v=` numbers in `index.html`.
