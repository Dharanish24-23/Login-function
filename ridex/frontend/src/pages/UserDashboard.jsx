import { useEffect, useState } from 'react';
import { Battery, Bike, Compass, History, MapPin, Navigation, Search, UserRound, Zap } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { Badge, Banner, Empty, Field, Spinner, inr, when } from '../components/ui';
import { useApi } from '../components/hooks';
import { api, parseError } from '../services/authService';
import { useAuth } from '../context/AuthContext';

const TABS = [
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'ride', label: 'My ride', icon: Navigation },
  { id: 'history', label: 'History', icon: History },
  { id: 'profile', label: 'Profile', icon: UserRound },
];

function Explore({ onBooked }) {
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const { data, loading, error, reload } = useApi('/vehicles', { q, type: type || undefined, status: 'AVAILABLE' });
  const [msg, setMsg] = useState('');
  const [busyId, setBusyId] = useState(null);

  const book = async (v) => {
    setMsg('');
    setBusyId(v.id);
    try {
      await api.post('/bookings', { vehicleId: v.id });
      onBooked();
    } catch (e) {
      setMsg(parseError(e).message);
      reload();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
        <input className="field pl-10" placeholder="Search by area or landmark" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="flex gap-2" role="group" aria-label="Vehicle type">
        {[
          ['', 'All'],
          ['SCOOTER', 'Scooters'],
          ['BIKE', 'Bikes'],
        ].map(([v, l]) => (
          <button
            key={l}
            onClick={() => setType(v)}
            aria-pressed={type === v}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
              type === v ? 'border-brand bg-brand text-ink' : 'border-line bg-surface text-muted hover:border-brand/60 hover:text-ink'
            }`}
          >
            {l}
          </button>
        ))}
      </div>
      <Banner>{msg || error}</Banner>
      {loading && !data ? (
        <div className="grid place-items-center py-16">
          <Spinner />
        </div>
      ) : !data?.length ? (
        <Empty icon={Bike} title="Nothing available here" hint="Try another area or vehicle type." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {data.map((v) => (
            <article key={v.id} className="card p-4">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-soft text-brand-deep">
                  {v.type === 'BIKE' ? <Bike className="h-6 w-6" /> : <Zap className="h-6 w-6" />}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold leading-tight text-ink">{v.name}</h3>
                  <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted">
                    <MapPin className="h-3 w-3 shrink-0" />
                    {v.location}
                  </p>
                </div>
                <div className="text-right">
                  <div className="font-display text-lg font-bold text-ink">{inr(v.pricePerHour)}</div>
                  <div className="text-[11px] text-muted">per hour</div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                <span className="flex items-center gap-1.5 text-sm text-muted">
                  <Battery className="h-4 w-4" />
                  {v.batteryLevel}%
                </span>
                <button onClick={() => book(v)} disabled={busyId === v.id} className="btn-primary !w-auto !px-5 !py-2 text-sm">
                  {busyId === v.id ? 'Booking…' : 'Book ride'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function useElapsed(start) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = Math.max(0, Math.floor((now - new Date(start).getTime()) / 1000));
  const p = (n) => String(n).padStart(2, '0');
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
}

function ActiveRide({ ride, onEnded }) {
  const elapsed = useElapsed(ride.startTime);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const end = async () => {
    setBusy(true);
    setMsg('');
    try {
      await api.post(`/bookings/my/${ride.id}/end`);
      onEnded();
    } catch (e) {
      setMsg(parseError(e).message);
      setBusy(false);
    }
  };
  return (
    <div className="card border-brand p-6 text-center">
      <Badge value="ACTIVE" />
      <h2 className="mt-3 font-display text-2xl font-bold text-ink">{ride.vehicleName}</h2>
      <p className="text-sm text-muted">Started {when(ride.startTime)}</p>
      <div className="my-6 inline-block rounded-2xl bg-brand-soft px-6 py-4 font-display text-5xl font-extrabold tabular-nums text-ink sm:text-6xl" aria-live="off">
        {elapsed}
      </div>
      <p className="mb-5 text-sm text-muted">{inr(ride.pricePerHour)} per hour, charged by the minute.</p>
      <Banner>{msg}</Banner>
      <button onClick={end} disabled={busy} className="btn-primary mt-3">
        {busy ? 'Ending…' : 'End ride'}
      </button>
    </div>
  );
}

function MyRide({ goExplore }) {
  const { data, loading, error, reload } = useApi('/bookings/my/current');
  if (loading && data === null) {
    return (
      <div className="grid place-items-center py-16">
        <Spinner />
      </div>
    );
  }
  if (error) return <Banner>{error}</Banner>;
  if (!data) {
    return (
      <div className="card grid place-items-center gap-3 px-6 py-12 text-center">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand-deep">
          <Navigation className="h-6 w-6" />
        </div>
        <p className="font-semibold text-ink">No ride in progress</p>
        <button onClick={goExplore} className="btn-primary !w-auto">
          Find a ride
        </button>
      </div>
    );
  }
  return <ActiveRide ride={data} onEnded={reload} />;
}

function HistoryTab() {
  const { data, loading, error } = useApi('/bookings/my');
  if (loading && !data) {
    return (
      <div className="grid place-items-center py-16">
        <Spinner />
      </div>
    );
  }
  if (error) return <Banner>{error}</Banner>;
  if (!data?.length) return <Empty icon={History} title="No rides yet" hint="Your finished rides will show up here." />;
  return (
    <div className="space-y-3">
      {data.map((b) => (
        <article key={b.id} className="card flex items-center justify-between gap-3 p-4">
          <div>
            <h3 className="font-semibold text-ink">{b.vehicleName}</h3>
            <p className="text-xs text-muted">{when(b.startTime)}</p>
          </div>
          <div className="text-right">
            <Badge value={b.status} />
            {b.amount != null && <p className="mt-1 text-sm font-bold text-brand-deep">{inr(b.amount)}</p>}
          </div>
        </article>
      ))}
    </div>
  );
}

function Profile() {
  const { user, setUser } = useAuth();
  const [f, setF] = useState({ fullName: user.fullName, phone: user.phone || '' });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState({ kind: '', text: '' });
  const [busy, setBusy] = useState(false);
  const submit = async (ev) => {
    ev.preventDefault();
    setBusy(true);
    setMsg({});
    setErrors({});
    try {
      setUser((await api.put('/profile', f)).data);
      setMsg({ kind: 'success', text: 'Profile updated.' });
    } catch (e) {
      const p = parseError(e);
      setMsg({ kind: 'error', text: p.message });
      setErrors(p.fieldErrors);
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="card max-w-md space-y-4 p-5">
      <Banner kind={msg.kind}>{msg.text}</Banner>
      <Field label="Email">
        <input className="field" value={user.email} disabled />
      </Field>
      <Field label="Full name" error={errors.fullName}>
        <input className="field" value={f.fullName} onChange={(e) => setF({ ...f, fullName: e.target.value })} />
      </Field>
      <Field label="Phone number" error={errors.phone}>
        <input className="field" type="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
      </Field>
      <button disabled={busy} className="btn-primary">
        {busy ? 'Saving…' : 'Save changes'}
      </button>
    </form>
  );
}

export default function UserDashboard() {
  const [tab, setTab] = useState('explore');
  const { user } = useAuth();
  const title = { explore: `Hi ${user.fullName.split(' ')[0]}, where to?`, ride: 'My ride', history: 'Ride history', profile: 'Profile' }[tab];
  return (
    <DashboardLayout tabs={TABS} active={tab} onTab={setTab} title={title}>
      {tab === 'explore' && <Explore onBooked={() => setTab('ride')} />}
      {tab === 'ride' && <MyRide goExplore={() => setTab('explore')} />}
      {tab === 'history' && <HistoryTab />}
      {tab === 'profile' && <Profile />}
    </DashboardLayout>
  );
}
