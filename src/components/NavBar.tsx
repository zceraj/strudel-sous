import './NavBar.css';

interface NavLink {
  label: string;
  href: string;
  current?: boolean;
}

const LINKS: NavLink[] = [{ label: 'Workspace', href: '#', current: true }];

/** Top navigation bar: app name on the left, page links on the right. */
export default function NavBar() {
  return (
    <header className="navbar">
      <h1 className="navbar-brand">Strudel Sous</h1>
      <nav aria-label="Main">
        <ul className="navbar-links">
          {LINKS.map((link) => (
            <li key={link.label}>
              <a href={link.href} aria-current={link.current ? 'page' : undefined}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
