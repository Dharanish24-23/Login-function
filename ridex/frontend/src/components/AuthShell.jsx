import { ShieldCheck, Sparkles, Zap } from 'lucide-react';

export function Logo({ size = 'md' }) {
  const box = size === 'lg' ? 'h-11 w-11 rounded-2xl' : 'h-9 w-9 rounded-xl';
  const icon = size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';
  const text = size === 'lg' ? 'text-2xl' : 'text-xl';
  return (
    <div className="inline-flex items-center gap-2.5">
      <span className={`grid ${box} place-items-center bg-brand text-ink shadow-sm`}>
        <Zap className={icon} strokeWidth={2.5} />
      </span>
      <span className={`font-display ${text} font-extrabold tracking-tight text-ink`}>
        Ride<span className="text-brand-deep">X</span>
      </span>
    </div>
  );
}

function BrandPanel({ fitViewport = false }) {
  return (
    <aside
      className={
        fitViewport
          ? 'login-brand-panel relative hidden min-h-0 min-w-0 flex-col justify-between overflow-hidden border-r border-line bg-subtle px-10 py-7 lg:flex xl:px-12 xl:py-9'
          : 'relative hidden flex-col justify-between overflow-hidden border-r border-line bg-subtle p-12 lg:flex'
      }
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-soft" />
      <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-brand-soft/70" />

      <div className="relative">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand/40 bg-brand-soft px-3.5 py-1 text-xs font-semibold text-brand-deep">
          <Sparkles className="h-3.5 w-3.5" /> Urban Micro-Mobility
        </span>
      </div>

      <div className={fitViewport ? 'login-brand-hero relative my-auto flex flex-col gap-5 py-2' : 'relative my-auto space-y-8 py-10'}>
        <div className={fitViewport ? 'space-y-2' : 'space-y-3'}>
          <h2
            className={`font-display font-extrabold leading-[1.1] tracking-tight text-ink ${
              fitViewport ? 'text-3xl xl:text-4xl' : 'text-4xl'
            }`}
          >
            Smart electric rides.<br />Built for modern cities.
          </h2>
          <p className="max-w-md text-[15px] leading-relaxed text-muted">
            Seamless scooter and e-bike sharing with role-verified access, live fleet telemetry, and streamlined operations.
          </p>
        </div>

        {/* Clean minimal scooter illustration in White, Ink & Yellow */}
        <div className={`rounded-2xl border border-line bg-surface shadow-soft ${fitViewport ? 'login-brand-illustration-wrap p-5' : 'p-6'}`}>
          <svg
            viewBox="0 0 420 180"
            className={fitViewport ? 'login-brand-illustration w-full' : 'w-full'}
            fill="none"
            aria-hidden="true"
          >
            <rect x="0" y="150" width="420" height="2" rx="1" fill="#EAEAEA" />
            <circle cx="110" cy="128" r="24" stroke="#252525" strokeWidth="7" />
            <circle cx="300" cy="128" r="24" stroke="#252525" strokeWidth="7" />
            <circle cx="110" cy="128" r="6" fill="#F4C430" />
            <circle cx="300" cy="128" r="6" fill="#F4C430" />
            <path d="M110 128 L152 118 H282" stroke="#F4C430" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M300 128 L272 34" stroke="#252525" strokeWidth="8" strokeLinecap="round" />
            <path d="M248 32 H296" stroke="#252525" strokeWidth="8" strokeLinecap="round" />
            <path d="M126 102 L152 118" stroke="#252525" strokeWidth="6" strokeLinecap="round" />
            <circle cx="298" cy="78" r="4" fill="#F4C430" />
          </svg>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className={`rounded-xl border border-line bg-surface ${fitViewport ? 'p-3' : 'p-3.5'}`}>
            <div className="mb-1.5 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-brand-soft text-brand-deep">
              <Zap className="h-4 w-4" />
            </div>
            <p className="text-sm font-semibold text-ink">Instant Unlock</p>
            <p className="text-xs text-muted">Pick a nearby e-scooter or bike and ride in seconds.</p>
          </div>
          <div className={`rounded-xl border border-line bg-surface ${fitViewport ? 'p-3' : 'p-3.5'}`}>
            <div className="mb-1.5 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-brand-soft text-brand-deep">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <p className="text-sm font-semibold text-ink">Verified Access</p>
            <p className="text-xs text-muted">JWT security with admin-approved staff onboarding.</p>
          </div>
        </div>
      </div>

      <p className="relative text-xs font-medium text-muted">RideX Mobility System · Secure Platform</p>
    </aside>
  );
}

export default function AuthShell({ badge, title, subtitle, children, maxWidth = 'max-w-md', fitViewport = false, dense = false }) {
  return (
    <main
      className={
        fitViewport
          ? 'login-shell flex flex-col bg-subtle lg:grid lg:grid-cols-[0.95fr_1.05fr] lg:bg-surface'
          : 'min-h-screen bg-subtle lg:grid lg:grid-cols-[0.95fr_1.05fr] lg:bg-surface'
      }
    >
      <BrandPanel fitViewport={fitViewport} />

      <section
        className={
          fitViewport
            ? `login-section ${dense ? 'auth-dense ' : ''}flex min-h-0 min-w-0 flex-1 flex-col px-4 py-3 sm:px-8 sm:py-4 lg:h-full lg:overflow-y-auto lg:bg-surface lg:px-14 lg:py-4`
            : 'flex min-h-screen flex-col justify-center px-4 py-8 sm:px-8 lg:bg-surface lg:px-14'
        }
      >
        <div
          className={`mx-auto w-full ${maxWidth} rounded-2xl border border-line bg-surface shadow-card lg:border-0 lg:p-0 lg:shadow-none ${
            fitViewport ? 'login-card my-auto p-5 sm:p-6' : 'p-6 sm:p-8'
          }`}
        >
          <div className={fitViewport ? 'login-header mb-4 space-y-2.5 sm:mb-5 sm:space-y-3' : 'mb-6 space-y-4'}>
            <div className="flex items-center justify-between gap-2">
              <Logo size="lg" />
              {badge && (
                <span className="rounded-full border border-brand/50 bg-brand-soft px-3 py-1 text-xs font-semibold text-brand-deep">
                  {badge}
                </span>
              )}
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h1>
              {subtitle && <p className={`${fitViewport ? 'mt-0.5' : 'mt-1'} text-[15px] text-muted`}>{subtitle}</p>}
            </div>
          </div>

          {children}
        </div>
      </section>
    </main>
  );
}
