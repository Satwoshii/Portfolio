// Edit your details here. The components read from this file.
export const contact = {
  email: 'your-email@example.com', // TODO: replace
  github: 'https://github.com/your-username', // TODO: replace
}

// Optional extras. Leave as '' to hide them.
export const extras = {
  resume: '', // put resume.pdf in public/, then set to 'resume.pdf'
  photo: '', // put photo.jpg in public/, then set to 'photo.jpg'
}

// To add a project, copy one block. Add link: 'https://...' to show a link.
export const projects = [
  {
    title: 'Syswatch (second version)',
    summary: 'My capstone. I designed the schema and the API, and handled the sync between the desktop client and the server.',
    tags: ['PHP', 'MariaDB', 'SQLite', 'Flutter'],
    link: '',
  },
  {
    title: 'Syswatch (first version)',
    summary: 'The same lab system built earlier on Firebase and Flutter. Moving to a self-hosted PHP and MariaDB backend meant designing the data layer myself.',
    tags: ['Firebase', 'Flutter'],
    link: '',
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

export const facts = [
  ['Scale', 'Designed for 6 lab rooms of 30–40 PCs each'],
  ['Backend', '78 PHP API routes on a local PHP and MariaDB server'],
  ['Offline sync', '9 local SQLite tables in the Windows student app'],
  ['Evaluation', '83 respondents (77 students, 4 teachers, 2 ITSO staff). Students rated it 4.51 on average (Excellent)'],
]

export const skills = [
  ['Languages', 'JavaScript, Java, Kotlin, Python, C++, C# and PHP, plus CSS for styling.'],
  ['Frontend', 'React with Vite.'],
  ['Mobile', 'Flutter and React Native with Expo.'],
  ['Backend', 'PHP APIs. For Syswatch: 78 routes, including email OTP verification and photo uploads.'],
  ['SQL databases', 'MariaDB and SQLite, including offline sync, and local development with XAMPP.'],
  ['NoSQL databases', 'Firebase and MongoDB.'],
  ['Networking', 'Basic networking. I hold the ITS Networking certification from Certiport.'],
  ['Tools and workflow', 'Git, GitHub and agile development.'],
  ['Soft skills', 'Communication, teamwork, working independently and willingness to learn.'],
]

export const credentials = [
  ['BSIT, Mobile and Web Application', 'National University Clark, Mabalacat City'],
  ['ITS Networking', 'Certiport, October 2025'],
  ['CompTIA IT Fundamentals (ITF+)', 'July 2024'],
]
