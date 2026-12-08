# Christian Fiel Valerio — Portfolio

Personal portfolio of **Christian Fiel Valerio**, a full-stack developer and fourth-year BSIT student (Mobile and Web Application) at National University Clark, Mabalacat City. The site shows how he works across the stack, from React interfaces to PHP APIs and database design, and is built around his capstone project, **Syswatch**.

**Live site:** https://satwoshii.github.io/Portfolio/

## About the developer

Christian's strength is the backend: APIs, database design and offline sync. He also builds frontends with React and mobile apps with Flutter and React Native (Expo).

- **Education:** BSIT, Mobile and Web Application, National University Clark
- **Certifications:** ITS Networking (Certiport, October 2025) and CompTIA IT Fundamentals (ITF+, July 2024)
- **Languages:** JavaScript, Java, Kotlin, Python, C++, C# and PHP
- **Databases:** MariaDB, SQLite, Firebase and MongoDB
- **Tools and workflow:** Git, GitHub and agile development

## Featured project: Syswatch

Syswatch is a lab monitoring system built for the IT Support Office. It helps staff monitor and report on computers across six lab rooms of 30–40 PCs each, and it keeps working when the network doesn't. Christian was the backend and database developer on the capstone team, designing the schema and the API and handling sync between the desktop client and the server.

- **Mobile app (Flutter):** email OTP login, photo uploads and status reporting
- **Windows student app:** a local SQLite store with 9 tables, so records are kept while offline
- **PHP API:** 78 routes backed by a MariaDB server on the local network
- **Offline sync:** records saved offline are sent to the server when the connection returns
- **Result:** rated 4.51 on average (Excellent) in the student evaluation

The site also shows the first version of Syswatch, built earlier on Firebase and Flutter before the move to a self-hosted backend.

## About the site

The portfolio is a single page with these sections:

- **Hero:** an introduction with an interactive sample of the Syswatch API responses
- **What I build:** web interfaces, mobile apps, backend and APIs, and databases
- **Selected work:** project cards, including the Syswatch architecture
- **About and skills:** background and a skills board
- **Education and certifications**
- **Contact:** a form that opens an email draft, with a one-click copy button for the address

Design touches include an animated intro, light and dark themes that follow your system setting, subtle scroll and hover animations, and a layout that works from desktop down to phones. Animations are turned off for visitors who prefer reduced motion.

## Built with

- [React 19](https://react.dev/)
- [Vite 8](https://vite.dev/)
- Hand-written CSS (no UI or animation libraries)
- Bricolage Grotesque and Figtree fonts via Fontsource
- GitHub Actions and GitHub Pages for deployment

## Run it locally

Requires Node.js 20.19+ or 22.12+.

    npm install
    npm run dev       # local server, usually http://localhost:5173
    npm run build     # production build in dist/

## Contact

Find more of Christian's work on GitHub: [@Satwoshii](https://github.com/Satwoshii)
