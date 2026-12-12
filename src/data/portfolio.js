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
// details: what the pop-up shows when someone clicks the card. Every field is optional.
export const featured = {
  role: 'Capstone, backend and database developer',
  title: 'Syswatch: lab monitoring that keeps working offline',
  summary: 'Helps the IT Services Office at National University Clark monitor and report on computers across six lab rooms. I designed the schema and the API, and handled sync between the desktop client and the server.',
  tags: ['PHP', 'MariaDB', 'SQLite', 'Flutter'],
  link: '',
  details: {
    demo: ['syswatch', 'errors'], // interactive demos shown in the pop-up
    tags: ['Flutter / Dart', 'PHP', 'MariaDB', 'SQLite', 'Apache (XAMPP)', 'PowerShell / WMI'],
    stats: [
      ['4', 'connected apps: student, teacher, admin and mobile'],
      ['78', 'PHP API routes'],
      ['9', 'local SQLite tables for offline sync'],
      ['4.51', 'average student rating (Excellent)'],
    ],
    sections: [
      {
        heading: 'Overview',
        text: 'Syswatch is a monitoring, management and fault detection system for the computer labs at National University Clark. It gives the Information Technology Services Office (ITSO), teachers and students one place to check workstation health, report problems and follow repairs, all running on a local server inside the school network instead of a public cloud.',
      },
      {
        heading: 'The problem',
        text: 'Lab management relied on walking around, checking each PC by hand and hearing about broken equipment by word of mouth. Syswatch replaces each of those steps:',
        compare: [
          ['Manual computer inspection', 'Automated workstation monitoring'],
          ['Problems noticed late', 'Automatic fault detection'],
          ['Verbal reports of damage', 'Desktop and mobile reporting with photos'],
          ['Unorganized repair records', 'Tracked repair status'],
          ['Usage written down by hand', 'Recorded student and teacher sessions'],
        ],
      },
      {
        heading: 'Four apps, one backend',
        cards: [
          ['Student PC app', 'Checks the PC’s hardware before the student signs in, records the session, then keeps monitoring in the background.'],
          ['Staff/Admin app', 'ITSO’s dashboard for workstations, rooms, users, incident reports, repairs and maintenance.'],
          ['Teacher app', 'Records teacher sessions, lets teachers report faulty workstations, forward reports to ITSO and approve or reopen repairs.'],
          ['Mobile app', 'Android reporting with email OTP verification, photo evidence and report status tracking.'],
        ],
      },
      {
        heading: 'Fault detection',
        text: 'The student app reads the CPU, RAM, disk, keyboard, mouse, monitor and network connection through PowerShell and WMI, then sorts any problem by severity.',
        levels: [
          ['Minor', 'warn', 'Keyboard, mouse, monitor or Ethernet', 'Yellow warning, the student can keep working'],
          ['Critical', 'bad', 'CPU, RAM, disk or storage', 'Marked PC BROKEN'],
        ],
        note: 'A broken PC tells the student to use another workstation and contact ITSO. Losing the Ethernet connection only raises a warning, so a loose cable never ends a session. The app avoids duplicate reports and records when a fault recovers, for example when a keyboard is plugged back in.',
      },
      {
        heading: 'Repair tracking',
        text: 'Reports found by a PC wait for a teacher to forward them to ITSO, while reports from the mobile app go straight to ITSO. ITSO then works through a first-come, first-served queue, and the teacher has to confirm every repair:',
        steps: ['Reported', 'Sent to ITSO', 'In repair', 'Awaiting teacher approval', 'Resolved'],
        note: 'If the teacher finds the PC still damaged, the report is reopened and goes to the end of the ITSO queue.',
      },
      {
        heading: 'My part',
        points: [
          'Designed the MariaDB schema for users, rooms, workstations, sessions, hardware checks, faults, incident reports, repairs and maintenance.',
          'Built the PHP API that all four apps share: 78 routes, including email OTP verification and photo uploads.',
          'Handled offline sync: the desktop app keeps 9 SQLite tables locally and syncs them with the server when the connection comes back.',
          'Set up the local deployment, with Apache and MariaDB running through XAMPP on a central server in the lab network.',
        ],
      },
      {
        heading: 'Limits',
        text: 'Live updates depend on the central server and the lab network. While the connection is down, the desktop app keeps records locally and syncs them later. Hardware checks can only see what Windows reports, so Syswatch helps with inspection but does not replace it.',
      },
      {
        heading: 'Result',
        text: 'Students rated the system 4.51 on average, which falls in the Excellent range.',
      },
    ],
  },
}

export const projects = [
  {
    title: 'Syswatch, first version',
    summary: 'The lab system built earlier on Firebase and Flutter, before the move to a self-hosted backend.',
    cover: 'sync',
    image: '',
    link: '',
    tags: ['Flutter', 'Firebase'],
    details: {
      year: 'Earlier version',
      sections: [
        {
          heading: 'What it was',
          text: 'The first build of the lab system, using Flutter for the app and Firebase for data and sign-in.',
        },
        {
          heading: 'Why it was rebuilt',
          text: 'The lab needed to work without depending on an outside cloud service and to keep running when the connection dropped. That led to the self-hosted PHP and MariaDB backend, with SQLite on the desktop client for offline use.',
        },
        {
          heading: 'What I took from it',
          points: [
            'Firebase is quick to start with, but the data model and the hosting are decided for you.',
            'Owning the schema and the API made offline sync and reporting much easier to control.',
          ],
        },
      ],
    },
  },
  {
    title: 'This portfolio',
    summary: 'A React and Vite site with an animated intro, published on GitHub Pages.',
    cover: 'site',
    image: '',
    link: 'https://github.com/Satwoshii/Portfolio',
    tags: ['React', 'Vite', 'CSS', 'GitHub Pages'],
    details: {
      year: '2026',
      sections: [
        {
          heading: 'What it is',
          text: 'A single-page portfolio built with React and Vite and deployed to GitHub Pages.',
        },
        {
          heading: 'Features',
          points: [
            'An animated splash intro that plays once per visit and is skipped for people who prefer reduced motion.',
            'Light and dark themes that follow the system setting and remember the visitor’s choice.',
            'A working contact form that sends messages through Web3Forms, with an email fallback.',
            'All content lives in one data file, so adding a project means copying one block.',
          ],
        },
      ],
    },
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
