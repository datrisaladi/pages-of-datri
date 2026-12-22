# datri.dev, version 2

A redesign of my personal portfolio: a calm, single-column page with Apple-style **Liquid Glass** details. Glass pieces
(the floating dock, the lens on the banner, the project icons) really bend what is behind them at their edges, with a
little colour fringing, plus rim light and a glow that follows the pointer.

- **Home** (`index.html`): illustrated banner with a draggable glass lens, intro, experience (click to expand), a
  sideways project carousel, an agentic-AI lab list, education and milestones, toolbox, and a footer with a live clock.
- **Resume** (`resume/index.html`, served at `/resume/`): shows my original resume PDF (`resume.pdf`) inside the page,
  with **Open**, **Copy link** and **Download PDF** buttons. On phones, where browsers can't show a PDF inside a page,
  it shows a button that opens the PDF instead.
- **Shareable PDF** (`resume.pdf`, served at `/resume.pdf`): my original resume, copied as-is. The link to send people is
  `<your-domain>/resume.pdf` (for example `https://datri.dev/resume.pdf`); all links to it are relative, so it works on
  any domain. To put in a newer resume, run `.\tools\update-resume.ps1`: it copies the newest PDF from `..\my_resume`
  (or the file you pass with `-Path`), then commit and push.

## Why plain HTML, CSS and JavaScript

- **No build step.** What is in this folder is exactly what GitHub Pages serves, so there is nothing to install and nothing
  to break.
- **Fast.** No framework, no web fonts (it uses the system font: SF Pro on Apple devices, Segoe UI on Windows) and about 15 KB
  of JavaScript.
- **Works without JavaScript.** JavaScript only adds extras: theme switch, glass refraction, scroll reveal, the dock
  highlight, the lens, carousel buttons, the clock and "copy email".

## Accessibility and preferences

- Light and dark themes. It follows the system setting until you pick one with the moon / sun button.
- `prefers-reduced-motion`: animations, the drifting lens and the moving glow are turned off. The banner also has its
  own pause button.
- `prefers-reduced-transparency`: glass panels become solid.
- `prefers-contrast: more`: stronger text and panel colours.
- Keyboard: a "skip to content" link, visible focus rings, the lens moves with the arrow keys, and the project carousel
  scrolls with the arrow keys once focused.
- The refraction (`assets/js/liquid.js`) draws a displacement map shaped like each glass element and uses it as an SVG
  filter inside `backdrop-filter`. Only Chromium browsers (Chrome, Edge, Brave, Opera) support that, so Safari and
  Firefox get the normal frosted glass.

## Folder layout

```text
datri-portfolio-v2/
├── index.html                     # home page
├── resume.pdf                     # original resume, shared as datri.dev/resume.pdf
├── resume/
│   └── index.html                 # /resume/ page: shows resume.pdf
├── assets/
│   ├── css/base.css               # colours, glass material, buttons, accessibility rules
│   ├── css/site.css               # home page layout and the banner scene
│   ├── css/resume.css             # resume page: toolbar and PDF frame
│   ├── js/liquid.js               # liquid-glass refraction filters
│   ├── js/main.js                 # theme, reveal, dock, lens, carousel, clock, copy email
│   ├── js/resume.js               # "Copy link" button
│   └── img/favicon.svg
├── tools/update-resume.ps1        # copies your latest resume PDF to resume.pdf
├── 404.html
├── robots.txt
├── sitemap.xml
├── vercel.json                    # Vercel: static site, no build step
└── .nojekyll                      # tells GitHub Pages to serve files as they are
```

## Run it locally

From this folder:

```powershell
python -m http.server 5180
```

Then open <http://localhost:5180> and <http://localhost:5180/resume/>.

## Update the resume

Both `/resume/` and `/resume.pdf` show the same file, `resume.pdf`. To put in a newer resume, replace that file
(or run `.\tools\update-resume.ps1 -Path "C:\path\to\resume.pdf"`), then commit and push.

## Deploy to Vercel

The repository holds a `vercel.json` that tells Vercel this is a plain static site: no install, no build, serve the
folder as it is. That overrides any older framework settings (for example Vite) on the Vercel project.

1. In Vercel, import the repository (or keep the existing project connected to it).
2. Every pushed branch gets its own preview link. The branch set as **Production Branch** (normally `main`) is what
   the custom domain (datri.dev) shows.
3. `resume.pdf` opens in the browser (not as a forced download) and is never cached stale, so after you push a new
   resume the same link shows it straight away.

## Deploy to GitHub Pages (alternative)

1. Create a new GitHub repository (for example `datri.dev` or reuse `pages-of-datri`) and push this folder to its `main`
   branch.
2. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, then pick `main` and `/ (root)`.
3. The site appears at `https://datrisaladi.github.io/<repo-name>/` after a minute or two.
4. To use **datri.dev**: in the same Pages settings, set **Custom domain** to `datri.dev` (GitHub adds a `CNAME` file),
   then point the domain's DNS at GitHub Pages (A records `185.199.108.153`, `185.199.109.153`, `185.199.110.153`,
   `185.199.111.153`, or a `CNAME` for `www` to `datrisaladi.github.io`). datri.dev is currently served by Vercel, so
   only switch DNS once you are happy with the new site.

All links inside the site are relative, so it works both at the github.io address and on the custom domain.
The only exception is `404.html`, whose "Back" link points at `/`.

## Content sources

Text comes from my resume, my GitHub profile README and each project's README. To change a number (for example the
CGPA), search for it in `index.html`; the resume itself is the PDF.
