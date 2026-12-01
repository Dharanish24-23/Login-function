import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Logo } from './AuthShell';
import { Badge } from './ui';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout({ tabs, active, onTab, title, children }) {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const signOut = () => {
    logout();
    nav('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-subtle pb-24 md:pb-12">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Logo />
          <nav className="hidden gap-1 md:flex" aria-label="Sections">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => onTab(t.id)}
                aria-current={active === t.id ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors duration-200 ${
                  active === t.id ? 'bg-brand text-ink shadow-sm' : 'text-muted hover:bg-subtle hover:text-ink'
                }`}
              >
                <t.icon className="h-4 w-4" />
                <span>{t.label}</span>
                {t.badge > 0 && (
                  <span
                    className={`ml-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                      active === t.id ? 'bg-ink text-white' : 'bg-brand-soft text-brand-deep'
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2.5">
            <div className="hidden text-right sm:block">
              <div className="text-sm font-semibold leading-tight text-ink">{user.fullName}</div>
              <Badge value={user.role} />
            </div>
            <button onClick={signOut} aria-label="Sign out" className="btn-ghost !px-3">
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6">
        <h1 className="mb-5 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h1>
        {children}
      </main>

      <nav
        aria-label="Sections"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <div className="mx-auto grid max-w-md" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => onTab(t.id)}
              aria-current={active === t.id ? 'page' : undefined}
              className={`relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition-colors ${
                active === t.id ? 'text-ink' : 'text-muted'
              }`}
            >
              <span className={`rounded-full px-3 py-0.5 ${active === t.id ? 'bg-brand-soft text-brand-deep' : ''}`}>
                <t.icon className="h-5 w-5" />
              </span>
              <span className="truncate">{t.label}</span>
              {t.badge > 0 && (
                <span className="absolute right-3 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[10px] font-bold text-ink">
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
