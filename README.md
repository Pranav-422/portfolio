# Pranav Gupta · Portfolio

Live: **https://pranavgupta-dev.vercel.app**

Personal portfolio of Pranav Gupta, CS (AI & ML) at SRMIST. It has a particle-tornado hero, a project coverflow, and a sketchbook view with one page per project at `/p/<slug>`.

## Stack

- Vite + vanilla JS, no framework
- Raw WebGL for the hero tornado, CSS 3D for the coverflow, tunnel and page flips, Canvas 2D for the dusk meadow and petals
- [simple-icons](https://simpleicons.org) for the tech logos
- Hosted on Vercel; every push to `main` deploys

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # writes dist/, including dist/p/<slug>.html, sitemap.xml, robots.txt
```

## Change content

All text, links and project data live in [`src/data.js`](src/data.js).

- New or changed project: edit `projects` there. Add `live:` only for a deployment that works; it gets the LIVE stamp.
- Screenshot: put a `.webp` (about 960×600) in `public/shots/` and set `shot:` on the project.
- Share images: run `python scripts/og.py` (needs Pillow and Node) to regenerate `public/og/<slug>.png`.
- Site URL: `profile.site` in `src/data.js` feeds the canonical URL, share tags, sitemap and share images.

## Notes

- `vercel.json` sets `cleanUrls`, so `/p/inkfight` serves `p/inkfight.html`.
- The resume in `public/` is a copy without the phone number.
- Page views use Vercel Web Analytics; it must be enabled once in the Vercel dashboard (Analytics tab).
