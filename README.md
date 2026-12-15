<div align="center">

# Pages of Datri

**A book-themed personal portfolio: an engineer's notebook you read page by page.**

[![Live Site](https://img.shields.io/badge/live-datri.dev-black?logo=googlechrome&logoColor=white)](https://datri.dev)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://github.com/datrisaladi/pages-of-datri)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://github.com/datrisaladi/pages-of-datri)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://github.com/datrisaladi/pages-of-datri)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-06B6D4?logo=tailwindcss&logoColor=white)](https://github.com/datrisaladi/pages-of-datri)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-Radix-000000?logo=shadcnui&logoColor=white)](https://github.com/datrisaladi/pages-of-datri)

**[Visit the live site at datri.dev](https://datri.dev)**

</div>

---

## Overview

**Pages of Datri** is my personal portfolio website, designed as a digital book. It replaces the usual long scrolling page with **pages**. Visitors open the cover, use the contents page, and turn through chapters on my background, research, projects, skills and notes, as if reading a notebook.

The site is a single-page React application built with Vite, TypeScript, Tailwind CSS and shadcn/ui components.

## Features

- **Book-style navigation.** Animated page transitions run forward or backward depending on the direction you turn.
- **Several ways to turn pages:**
  - on-screen previous / next controls
  - keyboard: `→` or `Space` for the next page, `←` for the previous page
  - touch: swipe left or right on mobile
- **Contents page.** It works as a navigation hub and jumps straight to any chapter.
- **First-visit swipe hint.** A one-time modal on mobile explains swipe navigation. Dismissal is remembered in `localStorage`.
- **Chapters and page numbers.** Each page carries a chapter numeral and page number, like a printed book.
- **Editorial typography.** Libre Baskerville (serif), Inter (sans) and JetBrains Mono (mono).
- **Responsive layout** for desktop and mobile.
- **Thank You page** that returns the visitor to the cover.

### Pages

| # | Chapter | Page |
| --- | --- | --- |
| — | — | Cover |
| 1 | — | Index (Contents) |
| 2 | I | About |
| 3 | II | Research |
| 4–5 | III | Project: OMR Evaluation System |
| 6 | IV | Technical Skills |
| 7 | V | Notes |
| 8 | VI | Contact |
| — | — | Thank You |

## How It Works

```mermaid
flowchart LR
    A[main.tsx] --> B[App.tsx<br/>React Router + providers]
    B --> C["Index page (/)"]
    B --> N["NotFound (*)"]
    C --> H[useBookNavigation hook<br/>current page, direction,<br/>keyboard handling]
    C --> L[BookLayout<br/>page animation + swipe gestures]
    L --> P[Book pages<br/>Cover, Index, About, Research,<br/>OMR 1-2, Skills, Notes,<br/>Contact, Thank You]
    C --> PN[PageNavigation<br/>prev / next controls]
```

- `src/hooks/useBookNavigation.ts` defines the ordered list of pages and exposes `nextPage`, `prevPage` and `goToPage`. It also handles keyboard navigation.
- `src/components/book/BookLayout.tsx` wraps each page, runs the turn animation and detects swipe gestures (minimum distance 50 px).
- `src/pages/Index.tsx` renders the active page and shows the page navigation everywhere except the cover, contents and closing pages.

## Tech Stack

| Area | Tools |
| --- | --- |
| Framework | React 18, TypeScript |
| Build tool | Vite 5 (`@vitejs/plugin-react-swc`) |
| Styling | Tailwind CSS 3, `tailwindcss-animate`, `@tailwindcss/typography` |
| UI components | shadcn/ui (Radix UI primitives), lucide-react icons |
| Routing and data | React Router 6, TanStack Query |
| Linting | ESLint 9, `typescript-eslint` |

## Project Structure

```text
pages-of-datri/
├── public/
│   ├── favicon.ico
│   ├── favicon.svg
│   ├── placeholder.svg
│   └── robots.txt
├── src/
│   ├── components/
│   │   ├── book/                 # Book pages and layout
│   │   │   ├── AboutPage.tsx
│   │   │   ├── BookLayout.tsx
│   │   │   ├── ContactPage.tsx
│   │   │   ├── CoverPage.tsx
│   │   │   ├── IndexPage.tsx
│   │   │   ├── NotesPage.tsx
│   │   │   ├── PageNavigation.tsx
│   │   │   ├── ProjectOMRPage1.tsx
│   │   │   ├── ProjectOMRPage2.tsx
│   │   │   ├── ResearchPage.tsx
│   │   │   ├── SkillsPage.tsx
│   │   │   ├── SwipeHintModal.tsx
│   │   │   └── ThankYouPage.tsx
│   │   ├── ui/                   # shadcn/ui components
│   │   └── NavLink.tsx
│   ├── hooks/
│   │   ├── use-mobile.tsx
│   │   ├── use-toast.ts
│   │   └── useBookNavigation.ts  # Page order + navigation state
│   ├── lib/
│   │   └── utils.ts
│   ├── pages/
│   │   ├── Index.tsx             # Renders the active book page
│   │   └── NotFound.tsx
│   ├── App.css
│   ├── App.tsx
│   ├── index.css                 # Theme tokens and typography
│   ├── main.tsx
│   └── vite-env.d.ts
├── components.json               # shadcn/ui configuration
├── eslint.config.js
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
└── vite.config.ts
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- npm, which comes with Node.js. A `bun.lockb` is also included if you prefer [Bun](https://bun.sh/).

### Installation

```bash
git clone https://github.com/datrisaladi/pages-of-datri.git
cd pages-of-datri
npm install
```

### Usage

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server at [http://localhost:8080](http://localhost:8080) |
| `npm run build` | Create a production build in `dist/` |
| `npm run build:dev` | Build in development mode |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

No environment variables are required.

### Deployment

`npm run build` outputs a static site to `dist/`, which any static hosting provider can serve. The live version is at **[datri.dev](https://datri.dev)**.

## Roadmap

These items are planned and not implemented yet:

- [ ] More project chapters beyond the OMR Evaluation System
- [ ] Deep links (URL per page) so a specific page can be shared
- [ ] Remove unused shadcn/ui components to shrink the bundle

## Contributing

This is a personal portfolio, but suggestions and bug reports are welcome.

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push the branch: `git push origin feature/your-feature`
5. Open a pull request.

## License

No license has been chosen yet.

## Author

**Datri Saranya Saladi**, B.Tech CSE (AI/ML), VIT-AP University

- GitHub: [@datrisaladi](https://github.com/datrisaladi)
- Portfolio: [datri.dev](https://datri.dev)
- LinkedIn: [datri-saranya-saladi](https://www.linkedin.com/in/datri-saranya-saladi/)
