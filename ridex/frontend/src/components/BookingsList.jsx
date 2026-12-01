import { useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { api, parseError } from '../services/authService';
import { Badge, Banner, Empty, Spinner, inr, when } from './ui';
import { useApi } from './hooks';

/** Staff / admin view of every booking, with the ability to complete an active ride. */
export default function BookingsList() {
  const { data, loading, error, reload } = useApi('/bookings');
  const [msg, setMsg] = useState('');

  const complete = async (b) => {
    setMsg('');
    try {
      await api.post(`/bookings/${b.id}/complete`);
      reload();
    } catch (e) {
      setMsg(parseError(e).message);
    }
  };

  if (loading && !data) {
    return (
      <div className="grid place-items-center py-16">
        <Spinner />
      </div>
    );
  }
  return (
    <section className="space-y-3">
      <Banner>{msg || error}</Banner>
      {!data?.length ? (
        <Empty icon={CalendarClock} title="No bookings yet" hint="Rides appear here as soon as customers book." />
      ) : (
        data.map((b) => (
          <article key={b.id} className="card flex items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <h3 className="truncate font-semibold text-ink">
                {b.vehicleName} <span className="font-normal text-muted">· {b.userName}</span>
              </h3>
              <p className="text-xs text-muted">
                {when(b.startTime)}
                {b.endTime ? ` → ${when(b.endTime)}` : ''}
              </p>
              {b.amount != null && <p className="mt-1 text-sm font-bold text-brand-deep">{inr(b.amount)}</p>}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2">
              <Badge value={b.status} />
              {b.status === 'ACTIVE' && (
                <button onClick={() => complete(b)} className="btn-ghost !py-1.5 text-xs">
                  Complete ride
                </button>
              )}
            </div>
          </article>
        ))
      )}
    </section>
  );
}
