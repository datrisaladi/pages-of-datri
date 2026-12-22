<div align="center">

# datri.dev

**The personal portfolio of Datri Saranya Saladi: AI/ML, agentic systems and computer vision.**

A calm, single-column site with real **Liquid Glass** details, written in plain HTML, CSS and JavaScript.

[![Live site](https://img.shields.io/badge/live-datri.dev-111?style=for-the-badge)](https://datri.dev)
[![Resume](https://img.shields.io/badge/resume-PDF-0b3d91?style=for-the-badge)](https://datri.dev/resume.pdf)
[![Deployed on Vercel](https://img.shields.io/badge/deployed%20on-Vercel-000?style=for-the-badge&logo=vercel)](https://vercel.com)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![No build step](https://img.shields.io/badge/build-none-brightgreen)

[Live site](https://datri.dev) · [Resume](https://datri.dev/resume/) · [Report a problem](https://github.com/datrisaladi/pages-of-datri/issues)

</div>

---

## Table of contents

- [About](#about)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Updating the resume](#updating-the-resume)
- [Deployment](#deployment)
- [Accessibility](#accessibility)
- [Contributing](#contributing)
- [License](#license)
- [Contact](#contact)

## About

This repository holds the source of [datri.dev](https://datri.dev). It shows my experience, projects, agentic-AI
work, education and toolbox on one page, plus a resume page.

The glass pieces (the floating dock, the lens on the banner and the project icons) really bend what is behind them
at their edges, with a little colour fringing, rim light and a glow that follows the pointer.

## Features

- **Home page**: illustrated banner with a draggable glass lens, intro, expandable experience, a sideways project
  carousel, an agentic-AI lab list, education and milestones, toolbox, and a footer with a live clock.
- **Resume page** (`/resume/`): shows my original resume PDF inside the page, with **Open**, **Copy link** and
  **Download PDF** buttons. On phones, where browsers can't show a PDF inside a page, it shows a button that opens
  the PDF instead.
- **Shareable PDF** (`/resume.pdf`): the link to send people is `https://datri.dev/resume.pdf`.
- **Light and dark themes**: follows the system setting until you pick one.
- **Real liquid-glass refraction** in Chromium browsers, frosted glass everywhere else.
- **Fast**: no framework, no web fonts (system font: SF Pro on Apple devices, Segoe UI on Windows) and about 15 KB
  of JavaScript.
- **Works without JavaScript**: scripts only add extras (theme switch, refraction, scroll reveal, dock highlight,
  lens, carousel buttons, clock, "copy email").

## Tech stack

| Part | Choice |
| --- | --- |
| Markup and styles | Plain HTML5 and CSS (custom properties, `backdrop-filter`, `color-mix`) |
| Scripts | Vanilla JavaScript, no dependencies |
| Glass refraction | SVG displacement maps used as `backdrop-filter` filters (`assets/js/liquid.js`) |
| Hosting | Vercel, as a static site with no build step (`vercel.json`) |

## Getting started

You only need a way to serve a folder over HTTP. With Python:

```bash
git clone https://github.com/datrisaladi/pages-of-datri.git
cd pages-of-datri
python -m http.server 5180
```

Then open <http://localhost:5180> and <http://localhost:5180/resume/>.

There is nothing to install or build: what is in the folder is exactly what gets served.

## Project structure

```text
pages-of-datri/
├── index.html              # home page
├── resume.pdf              # the resume, served at /resume.pdf and shown on /resume/
├── resume/
│   └── index.html          # /resume/ page: toolbar + the PDF
├── assets/
│   ├── css/base.css        # colours, glass material, buttons, accessibility rules
│   ├── css/site.css        # home page layout and the banner scene
│   ├── css/resume.css      # resume page: toolbar and PDF frame
│   ├── js/liquid.js        # liquid-glass refraction filters
│   ├── js/main.js          # theme, reveal, dock, lens, carousel, clock, copy email
│   ├── js/resume.js        # "Copy link" button
│   └── img/favicon.svg
├── tools/
│   └── update-resume.ps1   # copies a resume PDF in as resume.pdf
├── 404.html
├── robots.txt
├── sitemap.xml
├── vercel.json             # Vercel: static site, PDF served inline and never cached stale
└── .nojekyll               # GitHub Pages: serve files as they are
```

## Updating the resume

Both `/resume/` and `/resume.pdf` show the same file, `resume.pdf`. To put in a newer resume, replace that file, or
run:

```powershell
.\tools\update-resume.ps1 -Path "C:\path\to\resume.pdf"
```

Then commit and push. Vercel redeploys within a minute and the same links show the new resume.

To change a number on the home page (for example the CGPA), search for it in `index.html`.

## Deployment

**Vercel (current).** The Vercel project is connected to this repository, and its production branch is `main`, so
every push to `main` updates [datri.dev](https://datri.dev). Other branches get their own preview links.
`vercel.json` tells Vercel to serve the folder as-is (no install, no build).

**GitHub Pages (alternative).** In **Settings → Pages**, deploy from the `main` branch, `/ (root)`. All links inside
the site are relative, so it works at a `github.io` address too. The only exception is `404.html`, whose "Back" link
points at `/`.

## Accessibility

- `prefers-reduced-motion`: animations, the drifting lens and the moving glow are turned off; the banner also has its
  own pause button.
- `prefers-reduced-transparency`: glass panels become solid.
- `prefers-contrast: more`: stronger text and panel colours.
- Keyboard: a "skip to content" link, visible focus rings, the lens moves with the arrow keys, and the project
  carousel scrolls with the arrow keys once focused.

## Contributing

This is a personal site, but fixes are welcome:

1. Open an [issue](https://github.com/datrisaladi/pages-of-datri/issues) describing the problem or idea.
2. Fork the repository and create a branch: `git checkout -b fix/short-description`.
3. Check your change locally (see [Getting started](#getting-started)) in light and dark themes and at phone width.
4. Open a pull request against `main`.

## License

No license has been chosen yet, so all rights are reserved. If you'd like to reuse part of the design or code,
please open an issue and ask.

## Contact

**Datri Saranya Saladi**, B.Tech CSE (AI/ML), VIT-AP University

- Website: [datri.dev](https://datri.dev)
- GitHub: [@datrisaladi](https://github.com/datrisaladi)
- LinkedIn: [linkedin.com/in/datri](https://www.linkedin.com/in/datri/)
- Email: [datrisaranyasaladi@gmail.com](mailto:datrisaranyasaladi@gmail.com)
