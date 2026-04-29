import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../state/AuthProvider.jsx'
import { useTheme } from '../state/ThemeProvider.jsx'
import logoIeee from '../assets/logoieee.png'

function NavItem({ to, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        [
          'rounded-lg px-3 py-2 text-sm font-semibold transition',
          isActive
            ? 'bg-ieee-blue/10 text-ieee-blue dark:bg-ieee-blue/20 dark:text-white'
            : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900/60',
        ].join(' ')
      }
    >
      {children}
    </NavLink>
  )
}

export function Shell({ children }) {
  const { user, isAdmin, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/70 backdrop-blur dark:border-slate-800/70 dark:bg-slate-950/50">
        <div className="container-page flex items-center justify-between py-4">
          <Link to="/" className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-ieee-blue text-white shadow-soft">
              <img src={logoIeee} alt="IEEE SB RKGIT" className="h-10 w-10" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                IEEE SB RKGIT
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300">
                Student Branch Portal
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <NavItem to="/">Home</NavItem>
            {user ? (
              <>
                <NavItem to="/profile">Profile</NavItem>
                <NavItem to="/account">Account</NavItem>
                {isAdmin ? <NavItem to="/admin">Admin</NavItem> : null}
              </>
            ) : (
              <NavItem to="/auth">Sign in</NavItem>
            )}
            <NavItem to="/about">About</NavItem>
          </nav>

          <div className="flex items-center gap-2">
            <button className="btn-ghost" type="button" onClick={toggleTheme}>
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
            {user ? (
              <button
                className="btn-ghost"
                type="button"
                onClick={() => signOut()}
              >
                Sign out
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer className="border-t border-slate-200/70 dark:border-slate-800/70">
        <div className="container-page py-10 text-sm text-slate-600 dark:text-slate-300">
          © {new Date().getFullYear()} IEEE Student Branch RKGIT
        </div>
      </footer>
    </div>
  )
}

