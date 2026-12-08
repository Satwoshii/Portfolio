# Christian Fiel Valerio — Portfolio

A single-page developer portfolio built with React and Vite. It presents Christian's work as a freelance full-stack developer and fourth-year BSIT student (Mobile and Web Application, National University Clark), centred on **Syswatch**, a capstone lab-monitoring system that keeps working offline.

**Live site:** https://satwoshii.github.io/Portfolio/

## Highlights

- **Animated intro:** a splash screen cycles "Web. Mobile. Backend." and reveals the name, then wipes away after about five seconds. It plays once per browser tab, can be skipped with the button or the Escape key, and is not shown to visitors who prefer reduced motion.
- **Light and dark themes:** follows the system setting by default and remembers the visitor's choice. A small inline script in `index.html` sets the theme before the page paints, so there is no flash.
- **Hero with a sample API console:** switch between three sample Syswatch responses (`GET /labs/3/pcs`, `POST /auth/otp`, `POST /sync`). A "Shuffle" button rearranges the floating notes on the board.
- **Capabilities strip:** four columns summarising web interfaces, mobile apps, backend and APIs, and databases.
- **Project cards:** an equal-height card grid with drawn covers (an architecture diagram for Syswatch) that can be swapped for screenshots.
- **About and skills board:** skills grouped as Interfaces, Servers and data, and How I work.
- **Contact:** a form that opens the visitor's email app with a prefilled draft, plus a one-click "Copy" button for the email address. No backend is needed.
- **Accessibility and motion:** animations respect `prefers-reduced-motion`, interactive controls have visible focus styles and labels, and the page layout adapts from desktop to phone.

## The featured project: Syswatch

Syswatch helps the IT Support Office monitor and report on computers across six lab rooms (30–40 PCs each). Christian was the backend and database developer, designing the schema and API and handling sync between the desktop client and the server.

- Flutter mobile app with email OTP login, photo uploads and status reporting
- Windows student app with a local SQLite store (9 tables) for offline use
- PHP API with 78 routes, backed by MariaDB on a local server
- Offline records sync to the server when the connection returns
- Rated 4.51 on average (Excellent) in the student evaluation

An earlier version built on Firebase and Flutter is also shown as a project card.

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | React 19 |
| Build tool | Vite 8 with `@vitejs/plugin-react` |
| Styling | Hand-written CSS in a single file, using CSS variables for the colours |
| Fonts | Bricolage Grotesque (headings) and Figtree (body) via Fontsource |
| Hosting | GitHub Pages, deployed by GitHub Actions |

There are no UI libraries, animation libraries or runtime dependencies beyond React and the two fonts.

## Getting started

Requires Node.js 20.19+ or 22.12+.

    npm install
    npm run dev       # local server, usually http://localhost:5173
    npm run build     # production files in dist/
    npm run preview   # check the production build

## Project structure

    index.html                  page shell, meta tags, theme script
    public/favicon.svg          site icon
    src/
      main.jsx                  entry point, loads fonts and styles
      App.jsx                   page order and splash handling
      index.css                 all styles, colours and animations
      data/portfolio.js         content: contact, projects, API samples, skills, credentials
      components/
        SplashScreen.jsx/.css   animated intro
        Navbar.jsx              sticky nav with the mobile menu
        ThemeToggle.jsx         light/dark switch
        Hero.jsx                headline, API console, floating notes, Shuffle
        Capabilities.jsx        four-column strip under the hero
        Projects.jsx            "Selected work" card grid
        Covers.jsx              drawn project covers and architecture diagram
        About.jsx               bio and skills board
        Credentials.jsx         education and certifications
        Contact.jsx             email draft form and Copy button
        Footer.jsx              footer
    .github/workflows/deploy.yml  GitHub Pages deployment

Page order: Navbar, Hero, Capabilities, Projects, About, Credentials, Contact, Footer.

## Editing the content

Most text lives in `src/data/portfolio.js`:

- `contact` — email and GitHub link
- `extras` — optional `resume` and `photo` (put the files in `public/`, then set the filenames)
- `featured` and `projects` — project cards. Use `cover: 'sync'` or `'site'` for a drawn cover, `image: 'shot.png'` for a screenshot, and `link` to show a "View project" link
- `apiSamples` — the responses shown in the hero console
- `skillBoard` and `credentials` — the skills columns and the education list

Text inside a component (for example the hero headline, the capabilities strip, or the About paragraphs) is edited in that component's file. Colours are the variables at the top of `src/index.css`, and the dark theme overrides are near the end of the same file.

## Before publishing

- Replace the placeholder email (`your-email@example.com`) in `src/data/portfolio.js`. The contact form and Copy button use it.
- Optional: add `resume.pdf` or `photo.jpg` to `public/` and set them in `extras`.

## Deployment (GitHub Pages)

The workflow in `.github/workflows/deploy.yml` builds the site with Node 22 and publishes `dist/` on every push to `main`. It can also be run manually from the Actions tab.

1. Create a repository on GitHub and push this folder to the `main` branch.
2. In Settings > Pages, set Source to "GitHub Actions".
3. Push again, or run "Deploy to GitHub Pages" from the Actions tab. The run shows the site address.

`vite.config.js` uses `base: './'`, so the build works on any host. For Vercel or Netlify, import the repository with build command `npm run build` and output folder `dist`.

## Notes

- Some files are not currently used by the page: `Syswatch.jsx`, `ArchitectureDiagram.jsx`, `ApiConsole.jsx` and `Skills.jsx`, and the `tools` and `stats` exports in `portfolio.js`. They can be reused or deleted.
- The "78 PHP API routes" figure in the hero is written directly in `Hero.jsx`, not in the data file.
