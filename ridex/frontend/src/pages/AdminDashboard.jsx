import { useState } from 'react';
import {
  Bike,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  IndianRupee,
  LayoutDashboard,
  Plus,
  Route,
  Search,
  UserCheck,
  UserCog,
  Users,
  XCircle,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import FleetManager from '../components/FleetManager';
import BookingsList from '../components/BookingsList';
import { Badge, Banner, Empty, Field, Modal, Spinner, Stat, inr, when } from '../components/ui';
import { useApi } from '../components/hooks';
import { api, parseError } from '../services/authService';
import { useAuth } from '../context/AuthContext';

function Overview({ onGoApprovals }) {
  const { data, loading, error } = useApi('/admin/stats');
  if (loading && !data) {
    return (
      <div className="grid place-items-center py-16">
        <Spinner />
      </div>
    );
  }
  if (error) return <Banner>{error}</Banner>;
  return (
    <div className="space-y-4">
      {data.pendingStaffRequests > 0 && (
        <div className="card flex flex-col justify-between gap-3 border-brand/70 bg-brand-soft/60 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand text-ink">
              <Clock className="h-5 w-5" />
            </span>
            <div>
              <p className="font-semibold text-ink">
                {data.pendingStaffRequests} pending staff registration{data.pendingStaffRequests > 1 ? 's' : ''}
              </p>
              <p className="text-xs text-muted">Review employee details and approve or reject portal access.</p>
            </div>
          </div>
          <button onClick={onGoApprovals} className="btn-primary !w-auto shrink-0 !py-2 text-sm">
            Review requests
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat icon={Users} label="Total users" value={data.totalUsers} />
        <Stat icon={UserCog} label="Active staff" value={data.totalStaff} />
        <Stat icon={Bike} label="Bikes & scooters" value={data.totalVehicles} />
        <Stat icon={Route} label="Active rides" value={data.activeRides} hot />
        <Stat icon={Bike} label="Available now" value={data.availableVehicles} />
        <Stat icon={IndianRupee} label="Revenue" value={inr(data.revenue)} hot />
      </div>
    </div>
  );
}

function RejectModal({ request, onClose, onRejected }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (ev) => {
    ev.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post(`/admin/staff-requests/${request.id}/reject`, { reason });
      onRejected();
    } catch (e) {
      setError(parseError(e).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Reject staff application" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Banner>{error}</Banner>
        <p className="text-sm text-muted">
          Rejecting <span className="font-semibold text-ink">{request.fullName}</span> ({request.employeeId}) will keep their account disabled and block Staff login.
        </p>
        <Field label="Rejection reason (stored for audit)">
          <textarea
            rows={3}
            maxLength={300}
            className="field resize-none"
            placeholder="e.g. Employee ID could not be verified with HR."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </Field>
        <div className="flex gap-2.5">
          <button type="button" onClick={onClose} className="btn-ghost flex-1">
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="flex-1 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-60"
          >
            {busy ? 'Rejecting…' : 'Confirm Reject'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function StaffApprovals({ onChanged }) {
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const { data, loading, error, reload } = useApi('/admin/staff-requests', filter === 'ALL' ? undefined : { status: filter });
  const [busyId, setBusyId] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [feedback, setFeedback] = useState({ kind: '', text: '' });

  const approve = async (req) => {
    setBusyId(req.id);
    setFeedback({});
    try {
      await api.post(`/admin/staff-requests/${req.id}/approve`);
      setFeedback({ kind: 'success', text: `${req.fullName} has been approved and can now sign in as Staff.` });
      await reload();
      onChanged?.();
    } catch (e) {
      setFeedback({ kind: 'error', text: parseError(e).message });
    } finally {
      setBusyId(null);
    }
  };

  if (loading && !data) {
    return (
      <div className="grid place-items-center py-16">
        <Spinner />
      </div>
    );
  }

  const stats = data?.stats || { totalRequests: 0, pendingRequests: 0, approvedRequests: 0, rejectedRequests: 0 };
  const needle = search.trim().toLowerCase();
  const rows = (data?.requests || []).filter(
    (r) =>
      !needle ||
      r.fullName.toLowerCase().includes(needle) ||
      r.email.toLowerCase().includes(needle) ||
      r.employeeId.toLowerCase().includes(needle) ||
      r.department.toLowerCase().includes(needle)
  );

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat icon={ClipboardList} label="Total staff requests" value={stats.totalRequests} />
        <Stat icon={Clock} label="Pending requests" value={stats.pendingRequests} hot={stats.pendingRequests > 0} />
        <Stat icon={CheckCircle2} label="Approved requests" value={stats.approvedRequests} />
        <Stat icon={XCircle} label="Rejected requests" value={stats.rejectedRequests} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter staff requests">
          {[
            ['ALL', 'All'],
            ['PENDING_APPROVAL', 'Pending'],
            ['APPROVED', 'Approved'],
            ['REJECTED', 'Rejected'],
          ].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setFilter(val)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                filter === val ? 'border-brand bg-brand text-ink' : 'border-line bg-surface text-muted hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            className="field !py-2 pl-9 text-sm"
            placeholder="Search name, ID, dept…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <Banner kind={feedback.kind}>{feedback.text}</Banner>
      {error && <Banner>{error}</Banner>}

      {!rows.length ? (
        <Empty
          icon={UserCheck}
          title="No staff requests found"
          hint={filter === 'ALL' ? 'New staff registration applications will appear here.' : 'Try switching the status filter.'}
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div className="card hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-subtle text-xs font-semibold uppercase tracking-wide text-muted">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Employee ID</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => (
                  <tr key={r.id} className="hover:bg-subtle/60">
                    <td className="px-4 py-3.5 align-top">
                      <div className="font-semibold text-ink">{r.fullName}</div>
                      <div className="mt-0.5 max-w-[200px] truncate text-xs text-muted" title={r.address}>
                        {r.address}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-top text-ink">{r.email}</td>
                    <td className="px-4 py-3.5 align-top text-muted whitespace-nowrap">{r.phone}</td>
                    <td className="px-4 py-3.5 align-top font-mono text-xs font-semibold text-ink">{r.employeeId}</td>
                    <td className="px-4 py-3.5 align-top text-ink">{r.department}</td>
                    <td className="px-4 py-3.5 align-top text-xs text-muted whitespace-nowrap">{when(r.createdAt)}</td>
                    <td className="px-4 py-3.5 align-top">
                      <Badge value={r.status} />
                      {r.status === 'REJECTED' && r.rejectionReason && (
                        <p className="mt-1 max-w-[180px] text-[11px] text-red-600">{r.rejectionReason}</p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top text-right">
                      {r.status === 'PENDING_APPROVAL' ? (
                        <div className="inline-flex gap-2">
                          <button
                            onClick={() => approve(r)}
                            disabled={busyId === r.id}
                            className="rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-ink shadow-sm transition-colors hover:bg-brand-hover disabled:opacity-60"
                          >
                            {busyId === r.id ? 'Approving…' : 'Approve'}
                          </button>
                          <button
                            onClick={() => setRejecting(r)}
                            disabled={busyId === r.id}
                            className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-60"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted">
                          {r.reviewedAt ? `Reviewed ${when(r.reviewedAt)}` : 'Processed'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {rows.map((r) => (
              <article key={r.id} className="card space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-ink">{r.fullName}</h3>
                    <p className="truncate text-xs text-muted">{r.email}</p>
                  </div>
                  <Badge value={r.status} />
                </div>
                <dl className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-xl bg-subtle p-3 text-xs">
                  <div>
                    <dt className="text-muted">Employee ID</dt>
                    <dd className="font-mono font-semibold text-ink">{r.employeeId}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Department</dt>
                    <dd className="font-medium text-ink">{r.department}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Phone</dt>
                    <dd className="text-ink">{r.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Registered</dt>
                    <dd className="text-ink">{when(r.createdAt)}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-muted">Address</dt>
                    <dd className="text-ink">{r.address}</dd>
                  </div>
                </dl>
                {r.status === 'REJECTED' && r.rejectionReason && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">Reason: {r.rejectionReason}</p>
                )}
                {r.status === 'PENDING_APPROVAL' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => approve(r)}
                      disabled={busyId === r.id}
                      className="btn-primary flex-1 !py-2 text-xs"
                    >
                      {busyId === r.id ? 'Approving…' : 'Approve'}
                    </button>
                    <button
                      onClick={() => setRejecting(r)}
                      disabled={busyId === r.id}
                      className="flex-1 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </>
      )}

      {rejecting && (
        <RejectModal
          request={rejecting}
          onClose={() => setRejecting(null)}
          onRejected={async () => {
            const name = rejecting.fullName;
            setRejecting(null);
            setFeedback({ kind: 'warn', text: `${name}'s staff registration request has been rejected.` });
            await reload();
            onChanged?.();
          }}
        />
      )}
    </section>
  );
}

function CreateAccount({ onSaved }) {
  const [f, setF] = useState({ fullName: '', email: '', phone: '', password: '', role: 'STAFF' });
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));
  const submit = async (ev) => {
    ev.preventDefault();
    setBusy(true);
    setError('');
    setErrors({});
    try {
      await api.post('/admin/users', f);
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
      <Field label="Role">
        <select className="field" value={f.role} onChange={set('role')}>
          <option value="STAFF">Staff</option>
          <option value="ADMIN">Admin</option>
        </select>
      </Field>
      <Field label="Full name" error={errors.fullName}>
        <input required className="field" value={f.fullName} onChange={set('fullName')} />
      </Field>
      <Field label="Email" error={errors.email}>
        <input required type="email" className="field" value={f.email} onChange={set('email')} />
      </Field>
      <Field label="Phone" error={errors.phone}>
        <input required type="tel" className="field" value={f.phone} onChange={set('phone')} />
      </Field>
      <Field label="Temporary password" error={errors.password}>
        <input required type="password" autoComplete="new-password" className="field" value={f.password} onChange={set('password')} />
      </Field>
      <button disabled={busy} className="btn-primary">
        {busy ? 'Creating…' : 'Create account'}
      </button>
    </form>
  );
}

function People({ onGoApprovals }) {
  const { user: me } = useAuth();
  const { data, loading, error, reload } = useApi('/admin/users');
  const [adding, setAdding] = useState(false);
  const [msg, setMsg] = useState('');
  const toggle = async (u) => {
    setMsg('');
    try {
      await api.patch(`/admin/users/${u.id}/enabled`, { enabled: !u.enabled });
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
      <div className="flex justify-end">
        <button onClick={() => setAdding(true)} className="btn-primary sm:!w-auto">
          <Plus className="h-5 w-5" /> Add staff or admin
        </button>
      </div>
      <Banner>{msg || error}</Banner>
      {!data?.length ? (
        <Empty icon={Users} title="No accounts" />
      ) : (
        data.map((u) => {
          const isApprovalManaged = u.status === 'PENDING_APPROVAL' || u.status === 'REJECTED';
          return (
            <article key={u.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <h3 className="truncate font-semibold text-ink">{u.fullName}</h3>
                <p className="truncate text-xs text-muted">{u.email}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2.5">
                <Badge value={u.role} />
                {u.status && <Badge value={u.status} />}
                {isApprovalManaged ? (
                  <button onClick={onGoApprovals} className="btn-ghost !py-1 !px-2.5 text-xs">
                    Review
                  </button>
                ) : (
                  <button
                    role="switch"
                    aria-checked={u.enabled}
                    aria-label={`${u.enabled ? 'Disable' : 'Enable'} ${u.fullName}`}
                    disabled={u.email === me.email}
                    onClick={() => toggle(u)}
                    className={`relative h-6 w-11 rounded-full transition-colors disabled:opacity-40 ${
                      u.enabled ? 'bg-brand' : 'bg-neutral-300'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-surface shadow-sm transition-all ${
                        u.enabled ? 'left-[22px]' : 'left-0.5'
                      }`}
                    />
                  </button>
                )}
              </div>
            </article>
          );
        })
      )}
      {adding && (
        <Modal title="Provision staff or admin" onClose={() => setAdding(false)}>
          <CreateAccount
            onSaved={() => {
              setAdding(false);
              reload();
            }}
          />
        </Modal>
      )}
    </section>
  );
}

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const { data: stats, reload: reloadStats } = useApi('/admin/stats');
  const pendingCount = stats?.pendingStaffRequests || 0;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'approvals', label: 'Staff Approvals', icon: UserCheck, badge: pendingCount },
    { id: 'users', label: 'People', icon: UserCog },
    { id: 'vehicles', label: 'Vehicles', icon: Bike },
    { id: 'bookings', label: 'Bookings', icon: CalendarClock },
  ];

  const title = {
    overview: 'Platform overview',
    approvals: 'Staff Approval Management',
    users: 'People & Accounts',
    vehicles: 'Vehicles',
    bookings: 'Bookings',
  }[tab];

  return (
    <DashboardLayout tabs={tabs} active={tab} onTab={setTab} title={title}>
      {tab === 'overview' && <Overview onGoApprovals={() => setTab('approvals')} />}
      {tab === 'approvals' && <StaffApprovals onChanged={reloadStats} />}
      {tab === 'users' && <People onGoApprovals={() => setTab('approvals')} />}
      {tab === 'vehicles' && <FleetManager canDelete />}
      {tab === 'bookings' && <BookingsList />}
    </DashboardLayout>
  );
}
