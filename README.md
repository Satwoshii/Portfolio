# Christian Fiel — Portfolio (Vite + React)

Requires Node.js 20.19+ or 22.12+.

    npm install
    npm run dev       # local server, usually http://localhost:5173
    npm run build     # production files in dist/
    npm run preview   # check the production build

## Before publishing
Replace the placeholder email in `src/data/portfolio.js`.

Optional: add `resume.pdf` or `photo.jpg` to `public/`, then set them in `extras` in the same file.

## Put it online with GitHub Pages
1. Create a new repository on GitHub.
2. In this folder, run (use your repository address):

       git init -b main
       git add .
       git commit -m "Portfolio"
       git remote add origin https://github.com/USERNAME/REPO.git
       git push -u origin main

3. On GitHub, open Settings > Pages and set Source to "GitHub Actions".
4. Open the Actions tab and run "Deploy to GitHub Pages" (or push again). The run shows your site address.

On Vercel or Netlify instead: import the repository, build command `npm run build`, output folder `dist`.

## Where things are
- `src/data/portfolio.js` — contact info, projects, API samples, facts, skills, tools, credentials
- `src/components/` — one file per part of the page (other text lives here)
- `src/index.css` — all styles, colors and animations
