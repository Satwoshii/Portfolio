// Edit your details here. The components read from this file.
export const contact = {
  email: 'fielvalerio18@gmail.com',
  github: 'https://github.com/Satwoshii',
  // Public Web3Forms access key (safe to commit). If emptied, the form falls back to opening the visitor's email app.
  formKey: '10cd3b89-7a7b-4df4-9e61-c99c4e89c2d8',
}

// Optional extras. Leave as '' to hide them.
export const extras = {
  resume: '', // put resume.pdf in public/, then set to 'resume.pdf'
  photo: '', // put photo.jpg in public/, then set to 'photo.jpg'
}

// To add a project, copy one block.
// cover: 'sync' or 'site' picks a drawn cover. Or use image: 'shot.png' (file in public/).
// Add link: 'https://...' to show a link.
export const featured = {
  role: 'Capstone, backend and database developer',
  title: 'Syswatch: lab monitoring that keeps working offline',
  summary: 'Helps the IT Support Office monitor and report on computers across six lab rooms. I designed the schema and the API, and handled sync between the desktop client and the server.',
  tags: ['PHP', 'MariaDB', 'SQLite', 'Flutter'],
  link: '',
}

export const projects = [
  {
    title: 'Syswatch, first version',
    summary: 'The lab system built earlier on Firebase and Flutter, before the move to a self-hosted backend.',
    cover: 'sync',
    image: '',
    link: '',
  },
  {
    title: 'This portfolio',
    summary: 'A React and Vite site with an animated intro, published on GitHub Pages.',
    cover: 'site',
    image: '',
    link: 'https://github.com/Satwoshii/Portfolio',
  },
]

export const apiSamples = [
  {
    label: 'GET /labs/3/pcs',
    status: '200 OK',
    body: `// GET /api/labs/3/pcs
{
  "lab": 3,
  "pcs": 36,
  "online": 34,
  "needs_attention": [
    { "pc": "LAB3-17", "status": "reported" }
  ]
}`,
  },
  {
    label: 'POST /auth/otp',
    status: '200 OK',
    body: `// POST /api/auth/otp
{
  "sent": true,
  "expires_in": 300,
  "channel": "email"
}`,
  },
  {
    label: 'POST /sync',
    status: '200 OK',
    body: `// POST /api/sync
{
  "accepted": 9,
  "conflicts": 0,
  "server_time": "2026-01-15T08:30:00Z"
}`,
  },
]

export const stats = [
  ['78', 'PHP API routes'],
  ['9', 'local SQLite tables for offline sync'],
  ['6', 'lab rooms it was designed for, 30–40 PCs each'],
  ['4.51', 'average student rating (Excellent)'],
]

export const skillBoard = [
  {
    title: 'Interfaces',
    color: 'blue',
    cards: [
      ['Frontend', 'React with Vite.'],
      ['Mobile', 'Flutter and React Native with Expo.'],
      ['Languages', 'JavaScript, Java, Kotlin, Python, C++, C# and PHP, plus CSS for styling.'],
    ],
  },
  {
    title: 'Servers and data',
    color: 'yellow',
    cards: [
      ['Backend', 'PHP APIs. For Syswatch: 78 routes, including email OTP verification and photo uploads.'],
      ['SQL databases', 'MariaDB and SQLite, including offline sync, and local development with XAMPP.'],
      ['NoSQL databases', 'Firebase and MongoDB.'],
    ],
  },
  {
    title: 'How I work',
    color: 'peach',
    cards: [
      ['Tools and workflow', 'Git, GitHub and agile development.'],
      ['Networking', 'Basic networking. I hold the ITS Networking certification from Certiport.'],
      ['Soft skills', 'Communication, teamwork, working independently and willingness to learn.'],
    ],
  },
]

export const tools = ['React', 'Flutter', 'Expo', 'JavaScript', 'PHP', 'Java', 'Kotlin', 'Python', 'C++', 'C#', 'MariaDB', 'SQLite', 'Firebase', 'MongoDB']

export const credentials = [
  ['BSIT, Mobile and Web Application', 'National University Clark, Mabalacat City'],
  ['ITS Networking', 'Certiport, October 2025'],
  ['CompTIA IT Fundamentals (ITF+)', 'July 2024'],
]
