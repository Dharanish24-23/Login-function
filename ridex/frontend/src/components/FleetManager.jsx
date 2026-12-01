import { useState } from 'react';
import { Battery, Bike, MapPin, Pencil, Plus, Search, Trash2, Zap } from 'lucide-react';
import { api, parseError } from '../services/authService';
import { Badge, Banner, Empty, Field, Modal, Spinner, inr } from './ui';
import { useApi } from './hooks';

const BLANK = { name: '', type: 'SCOOTER', location: '', batteryLevel: 100, pricePerHour: 60 };

function VehicleForm({ initial, onSaved }) {
  const [f, setF] = useState(initial || BLANK);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (ev) => {
    ev.preventDefault();
    setBusy(true);
    setError('');
    setErrors({});
    const body = {
      name: f.name,
      type: f.type,
      location: f.location,
      batteryLevel: Number(f.batteryLevel),
      pricePerHour: Number(f.pricePerHour),
    };
    try {
      if (initial?.id) await api.put(`/vehicles/${initial.id}`, body);
      else await api.post('/vehicles', body);
      onSaved();
    } catch (e) {
      const p = parseError(e);
      setError(p.message);
      setErrors(p.fieldErrors);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3.5">
      <Banner>{error}</Banner>
      <Field label="Name" error={errors.name}>
        <input required className="field" value={f.name} onChange={set('name')} placeholder="Volt S4" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Type">
          <select className="field" value={f.type} onChange={set('type')}>
            <option value="SCOOTER">Scooter</option>
            <option value="BIKE">Bike</option>
          </select>
        </Field>
        <Field label="Price per hour (₹)" error={errors.pricePerHour}>
          <input type="number" min="0" step="1" className="field" value={f.pricePerHour} onChange={set('pricePerHour')} />
        </Field>
      </div>
      <Field label="Pick-up location" error={errors.location}>
        <input required className="field" value={f.location} onChange={set('location')} placeholder="Gandhipuram Bus Stand" />
      </Field>
      <Field label="Battery (%)" error={errors.batteryLevel}>
        <input type="number" min="0" max="100" className="field" value={f.batteryLevel} onChange={set('batteryLevel')} />
      </Field>
      <button disabled={busy} className="btn-primary">
        {busy ? 'Saving…' : initial?.id ? 'Save changes' : 'Add vehicle'}
      </button>
    </form>
  );
}

export default function FleetManager({ canDelete }) {
  const [q, setQ] = useState('');
  const { data, loading, error, reload } = useApi('/vehicles', { q });
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');

  const act = async (fn) => {
    setMsg('');
    try {
      await fn();
      reload();
    } catch (e) {
      setMsg(parseError(e).message);
    }
  };
  const setStatus = (v, status) => act(() => api.patch(`/vehicles/${v.id}/status`, { status }));
  const remove = (v) => window.confirm(`Delete ${v.name}?`) && act(() => api.delete(`/vehicles/${v.id}`));

  return (
    <section className="space-y-4">
      <div className="flex gap-2.5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
          <input className="field pl-10" placeholder="Search by name or location" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button onClick={() => setEditing('new')} className="btn-primary !w-auto shrink-0">
          <Plus className="h-5 w-5" />
          <span className="hidden sm:inline">Add vehicle</span>
        </button>
      </div>
      <Banner>{msg || error}</Banner>
      {loading && !data ? (
        <div className="grid place-items-center py-16">
          <Spinner />
        </div>
      ) : !data?.length ? (
        <Empty icon={Bike} title="No vehicles found" hint="Add a vehicle or change your search." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {data.map((v) => (
            <article key={v.id} className="card p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand-deep">
                    {v.type === 'BIKE' ? <Bike className="h-5 w-5" /> : <Zap className="h-5 w-5" />}
                  </span>
                  <div>
                    <h3 className="font-semibold leading-tight text-ink">{v.name}</h3>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                      <MapPin className="h-3 w-3" />
                      {v.location}
                    </p>
                  </div>
                </div>
                <Badge value={v.status} />
              </div>
              <div className="mt-3 flex items-center justify-between text-sm text-muted">
                <span className="flex items-center gap-1.5">
                  <Battery className="h-4 w-4" />
                  {v.batteryLevel}%
                </span>
                <span className="font-semibold text-ink">{inr(v.pricePerHour)}/hr</span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <select
                  aria-label={`Status of ${v.name}`}
                  className="field !w-auto flex-1 !py-2 text-sm"
                  value={v.status}
                  disabled={v.status === 'IN_USE'}
                  onChange={(e) => setStatus(v, e.target.value)}
                >
                  {v.status === 'IN_USE' && <option value="IN_USE">In use</option>}
                  <option value="AVAILABLE">Available</option>
                  <option value="MAINTENANCE">Maintenance</option>
                </select>
                <button onClick={() => setEditing(v)} aria-label={`Edit ${v.name}`} className="btn-ghost !px-3">
                  <Pencil className="h-4 w-4" />
                </button>
                {canDelete && (
                  <button
                    onClick={() => remove(v)}
                    aria-label={`Delete ${v.name}`}
                    className="btn-ghost !px-3 hover:!border-red-300 hover:!bg-red-50 hover:!text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
      {editing && (
        <Modal title={editing === 'new' ? 'Add vehicle' : `Edit ${editing.name}`} onClose={() => setEditing(null)}>
          <VehicleForm
            initial={editing === 'new' ? null : editing}
            onSaved={() => {
              setEditing(null);
              reload();
            }}
          />
        </Modal>
      )}
    </section>
  );
}
