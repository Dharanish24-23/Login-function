import { Loader2, X } from 'lucide-react';

export const Spinner = ({ className = '' }) => (
  <Loader2 className={`h-6 w-6 animate-spin text-brand-deep ${className}`} aria-label="Loading" />
);

export function Banner({ kind = 'error', children }) {
  if (!children) return null;
  const tone =
    kind === 'error'
      ? 'border-red-200 bg-red-50 text-red-700'
      : kind === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : 'border-brand/50 bg-brand-soft text-[#6D5000]';
  return (
    <div role={kind === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-4 py-3 text-sm leading-relaxed ${tone}`}>
      {children}
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="card max-h-[90vh] w-full max-w-md overflow-y-auto rounded-b-none p-5 sm:rounded-2xl sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
          <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-muted transition-colors hover:bg-subtle hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Stat({ icon: Icon, label, value, hot }) {
  return (
    <div className={`card p-4 transition-colors duration-200 ${hot ? 'border-brand/70 bg-brand-soft/35' : ''}`}>
      <div className={`mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl ${hot ? 'bg-brand text-ink' : 'bg-subtle text-muted border border-line'}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="font-display text-2xl font-bold text-ink">{value}</div>
      <div className="mt-0.5 text-xs font-medium text-muted">{label}</div>
    </div>
  );
}

const STATUS = {
  AVAILABLE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  IN_USE: 'bg-sky-50 text-sky-700 border-sky-200',
  MAINTENANCE: 'bg-brand-soft text-[#7A5900] border-brand/40',
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  CANCELLED: 'bg-red-50 text-red-700 border-red-200',
  ADMIN: 'bg-ink text-white border-ink',
  STAFF: 'bg-brand-soft text-[#7A5900] border-brand/50',
  USER: 'bg-subtle text-ink border-line',
  PENDING_APPROVAL: 'bg-brand-soft text-[#7A5900] border-brand/50',
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
  DISABLED: 'bg-neutral-100 text-muted border-line',
};

export const Badge = ({ value }) => (
  <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${STATUS[value] || 'bg-subtle text-ink border-line'}`}>
    {String(value).replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}
  </span>
);

export const Empty = ({ icon: Icon, title, hint }) => (
  <div className="card grid place-items-center gap-2 px-6 py-12 text-center">
    <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-ink">
      <Icon className="h-6 w-6" />
    </div>
    <p className="font-display font-semibold text-ink">{title}</p>
    {hint && <p className="max-w-xs text-sm text-muted">{hint}</p>}
  </div>
);

export const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n ?? 0);

export const when = (iso) =>
  iso ? new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '–';

export function Field({ label, error, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      {children}
      {error ? (
        <span className="mt-1 block text-xs font-medium text-red-600">{error}</span>
      ) : (
        hint && <span className="mt-1 block text-xs text-muted">{hint}</span>
      )}
    </label>
  );
}
