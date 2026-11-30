import './NavBar.css';

interface NavLink {
  label: string;
  /** Leave out for pages that don't exist yet; they show greyed out and can't be clicked. */
  href?: string;
  current?: boolean;
}

const LINKS: NavLink[] = [
  { label: 'Workspace', href: '#', current: true },
  { label: 'My Projects' },
  { label: 'Tutorial' },
  { label: 'Community' },
  { label: 'Contact' },
];

/** Top navigation bar: app name on the left, page links on the right. */
export default function NavBar() {
  return (
    <header className="navbar">
      <h1 className="navbar-brand">Strudel Sous</h1>
      <nav aria-label="Main">
        <ul className="navbar-links">
          {LINKS.map((link) => (
            <li key={link.label}>
              {link.href ? (
                <a href={link.href} aria-current={link.current ? 'page' : undefined}>
                  {link.label}
                </a>
              ) : (
                <a className="coming-soon" aria-disabled="true" title="Coming soon">
                  {link.label}
                </a>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
