import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Building2, Clock, IdCard, Loader2, Mail, MapPin, Phone, User } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import PasswordInput from '../components/PasswordInput';
import { Banner, Field } from '../components/ui';
import { authService, parseError } from '../services/authService';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^\+?[0-9][0-9\s-]{7,15}$/;
const PW_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,72}$/;

function IconInput({ icon: Icon, error, ...props }) {
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
      <input {...props} aria-invalid={!!error} className={`field pl-10 ${error ? 'field-error' : ''}`} />
    </div>
  );
}

export default function StaffRegister() {
  const [f, setF] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    employeeId: '',
    department: '',
    address: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submittedMsg, setSubmittedMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (f.fullName.trim().length < 2) e.fullName = 'Enter your full name.';
    if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email address.';
    if (!PHONE_RE.test(f.phone.trim())) e.phone = 'Enter a valid phone number.';
    if (f.employeeId.trim().length < 2) e.employeeId = 'Enter your Employee ID.';
    if (f.department.trim().length < 2) e.department = 'Enter your department.';
    if (f.address.trim().length < 5) e.address = 'Enter your full address (at least 5 characters).';
    if (!PW_RE.test(f.password)) e.password = 'Use 8+ characters with upper-case, lower-case, and a number.';
    if (f.confirmPassword !== f.password) e.confirmPassword = 'Passwords do not match.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await authService.registerStaff({
        fullName: f.fullName.trim(),
        email: f.email.trim(),
        phone: f.phone.trim(),
        password: f.password,
        confirmPassword: f.confirmPassword,
        employeeId: f.employeeId.trim(),
        department: f.department.trim(),
        address: f.address.trim(),
      });
      setSubmittedMsg(res.message);
    } catch (err) {
      const { message, fieldErrors } = parseError(err);
      setServerError(message);
      setErrors(fieldErrors);
    } finally {
      setLoading(false);
    }
  };

  if (submittedMsg) {
    return (
      <AuthShell fitViewport badge="Pending Review" title="Application Submitted" subtitle="Staff access requires administrator approval.">
        <div className="space-y-5">
          <div className="rounded-2xl border border-brand/50 bg-brand-soft/60 p-5 text-center">
            <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-brand text-ink shadow-sm">
              <Clock className="h-6 w-6" />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/50 bg-surface px-3 py-1 text-xs font-semibold text-brand-deep">
              <BadgeCheck className="h-3.5 w-3.5" /> Status: PENDING APPROVAL
            </span>
            <p className="mt-3 text-[15px] font-medium leading-relaxed text-ink">{submittedMsg}</p>
            <p className="mt-1.5 text-xs text-muted">
              Once an Admin reviews and approves your account ({f.email.trim()}), you can sign in using the Staff role.
            </p>
          </div>
          <Link to="/login" className="btn-primary">
            Back to Sign In
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      fitViewport
      dense
      badge="Staff Onboarding"
      title="Staff Registration"
      subtitle="Submit your details for Admin verification and portal activation."
      maxWidth="max-w-lg"
    >
      <form onSubmit={submit} noValidate className="register-form space-y-2 sm:space-y-2.5">
        <Banner>{serverError}</Banner>

        <div className="grid gap-x-3 gap-y-2 sm:grid-cols-2 sm:gap-y-2.5">
          <Field label="Full Name" error={errors.fullName}>
            <IconInput icon={User} value={f.fullName} onChange={set('fullName')} placeholder="Karthik Selvam" autoComplete="name" error={errors.fullName} />
          </Field>
          <Field label="Employee ID" error={errors.employeeId}>
            <IconInput icon={IdCard} value={f.employeeId} onChange={set('employeeId')} placeholder="RX-EMP-104" error={errors.employeeId} />
          </Field>
        </div>

        <div className="grid gap-x-3 gap-y-2 sm:grid-cols-2 sm:gap-y-2.5">
          <Field label="Email Address" error={errors.email}>
            <IconInput icon={Mail} type="email" value={f.email} onChange={set('email')} placeholder="staff.name@ridex.com" autoComplete="email" error={errors.email} />
          </Field>
          <Field label="Phone Number" error={errors.phone}>
            <IconInput icon={Phone} type="tel" value={f.phone} onChange={set('phone')} placeholder="+91 98765 43210" autoComplete="tel" error={errors.phone} />
          </Field>
        </div>

        <Field label="Department" error={errors.department}>
          <IconInput icon={Building2} value={f.department} onChange={set('department')} placeholder="Fleet Operations" error={errors.department} />
        </Field>

        <Field label="Address" error={errors.address}>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3.5 top-2.5 h-[18px] w-[18px] text-muted" />
            <textarea
              rows={2}
              value={f.address}
              onChange={set('address')}
              placeholder="124 Avinashi Road, Peelamedu, Coimbatore"
              aria-invalid={!!errors.address}
              className={`field resize-none pl-10 leading-snug ${errors.address ? 'field-error' : ''}`}
            />
          </div>
        </Field>

        <div className="grid gap-x-3 gap-y-2 sm:grid-cols-2 sm:gap-y-2.5">
          <Field label="Password" error={errors.password}>
            <PasswordInput value={f.password} onChange={set('password')} error={errors.password} autoComplete="new-password" />
          </Field>
          <Field label="Confirm Password" error={errors.confirmPassword}>
            <PasswordInput value={f.confirmPassword} onChange={set('confirmPassword')} error={errors.confirmPassword} placeholder="Re-enter password" autoComplete="new-password" />
          </Field>
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Submitting request…
            </>
          ) : (
            'Submit Staff Registration'
          )}
        </button>

        <div className="register-footer space-y-1 border-t border-line pt-2.5 text-center text-sm">
          <p className="text-muted">
            Already approved?{' '}
            <Link to="/login" className="font-semibold text-ink underline decoration-brand decoration-2 underline-offset-4 hover:text-brand-deep">
              Sign In
            </Link>
          </p>
          <p className="text-xs text-muted">
            Want to sign up as a rider instead?{' '}
            <Link to="/register" className="font-semibold text-brand-deep hover:underline">
              Create User Account
            </Link>
          </p>
        </div>
      </form>
    </AuthShell>
  );
}
