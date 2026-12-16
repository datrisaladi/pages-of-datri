# datri.dev, version 2

A redesign of my personal portfolio, inspired by Apple's **Liquid Glass** look: translucent frosted panels, rim
highlights, a specular glow that follows the pointer, soft colour fields behind the glass, and calm motion.

- **Home** (`index.html`): hero, about, projects (with filters), skills, journey and contact.
- **Resume** (`resume/index.html`, served at `/resume/`): a clean, printable resume with a **Download PDF** button and a
  **Print** button.

## Why plain HTML, CSS and JavaScript

- **No build step.** What is in this folder is exactly what GitHub Pages serves, so there is nothing to install and nothing
  to break.
- **Fast.** No framework, no web fonts (it uses the system font: SF Pro on Apple devices, Segoe UI on Windows) and under 8 KB
  of JavaScript.
- **Works without JavaScript.** JavaScript only adds extras: theme switch, scroll reveal, project filters, the pointer
  highlight and "copy email".

## Accessibility and preferences

- Light and dark themes. It follows the system setting until you pick one with the moon / sun button.
- `prefers-reduced-motion`: animations and the moving glow are turned off.
- `prefers-reduced-transparency`: glass panels become solid.
- `prefers-contrast: more`: stronger text and panel colours.
- Keyboard: a "skip to content" link, visible focus rings, and the mobile menu closes with `Esc`.
- The glass refraction effect (an SVG displacement filter) is only switched on in Chromium browsers, which support it.
  Other browsers get the normal frosted glass.

## Folder layout

```text
datri-portfolio-v2/
├── index.html                     # home page
├── resume/
│   ├── index.html                 # /resume/ page
│   └── Datri_Saranya_Saladi_Resume.pdf   # made from the page by tools/build-resume-pdf.ps1
├── assets/
│   ├── css/base.css               # colours, glass material, buttons, accessibility rules
│   ├── css/site.css               # home page layout
│   ├── css/resume.css             # resume layout + print (A4) styles
│   ├── js/main.js                 # theme, reveal, nav, filters, copy email
│   ├── js/resume.js               # print button
│   └── img/favicon.svg
├── tools/build-resume-pdf.ps1     # rebuilds the resume PDF with Edge/Chrome
├── 404.html
├── robots.txt
├── sitemap.xml
└── .nojekyll                      # tells GitHub Pages to serve files as they are
```

## Run it locally

From this folder:

```powershell
python -m http.server 5180
```

Then open <http://localhost:5180> and <http://localhost:5180/resume/>.

## Update the resume PDF

After editing `resume/index.html`, rebuild the PDF so the download matches the page:

```powershell
powershell -ExecutionPolicy Bypass -File tools\build-resume-pdf.ps1
```

## Deploy to GitHub Pages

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
CGPA), search for it in `index.html` and `resume/index.html`.
