const items = [
  ['01', 'Web interfaces', 'Responsive frontends built with React and Vite.'],
  ['02', 'Mobile apps', 'Flutter and React Native with Expo.'],
  ['03', 'Backend and APIs', 'PHP APIs, including 78 routes for Syswatch.'],
  ['04', 'Databases', 'MariaDB, SQLite, Firebase and MongoDB.'],
]

export default function Capabilities() {
  return (
    <section className="caps" aria-label="What I build">
      <ul className="wrap">
        {items.map(([num, title, text]) => (
          <li key={num}>
            <small>{num}</small>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
