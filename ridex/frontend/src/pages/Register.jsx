import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, Mail, Phone, User } from 'lucide-react';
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

export default function Register() {
  const nav = useNavigate();
  const [f, setF] = useState({ fullName: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (f.fullName.trim().length < 2) e.fullName = 'Enter your full name (at least 2 characters).';
    if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email address.';
    if (!PHONE_RE.test(f.phone.trim())) e.phone = 'Enter a valid phone number.';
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
      await authService.register({
        ...f,
        fullName: f.fullName.trim(),
        email: f.email.trim(),
        phone: f.phone.trim(),
      });
      nav('/login', {
        replace: true,
        state: { registeredMessage: 'Account created successfully! Sign in as User to start riding.' },
      });
    } catch (err) {
      const { message, fieldErrors } = parseError(err);
      setServerError(message);
      setErrors(fieldErrors);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell fitViewport dense badge="Rider Account" title="Create your account" subtitle="Sign up as a rider and get moving in under a minute.">
      <form onSubmit={submit} noValidate className="register-form space-y-2 sm:space-y-2.5">
        <Banner>{serverError}</Banner>
        <Field label="Full Name" error={errors.fullName}>
          <IconInput icon={User} value={f.fullName} onChange={set('fullName')} placeholder="Asha Raman" autoComplete="name" error={errors.fullName} />
        </Field>
        <Field label="Email Address" error={errors.email}>
          <IconInput icon={Mail} type="email" value={f.email} onChange={set('email')} placeholder="you@example.com" autoComplete="email" error={errors.email} />
        </Field>
        <Field label="Phone Number" error={errors.phone}>
          <IconInput icon={Phone} type="tel" value={f.phone} onChange={set('phone')} placeholder="+91 98765 43210" autoComplete="tel" error={errors.phone} />
        </Field>
        <Field label="Password" error={errors.password} hint="8+ characters including uppercase, lowercase, and a number.">
          <PasswordInput value={f.password} onChange={set('password')} error={errors.password} autoComplete="new-password" />
        </Field>
        <Field label="Confirm Password" error={errors.confirmPassword}>
          <PasswordInput value={f.confirmPassword} onChange={set('confirmPassword')} error={errors.confirmPassword} placeholder="Re-enter password" autoComplete="new-password" />
        </Field>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Creating account…
            </>
          ) : (
            'Create Account'
          )}
        </button>

        <div className="register-footer space-y-1 border-t border-line pt-2.5 text-center text-sm">
          <p className="text-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-ink underline decoration-brand decoration-2 underline-offset-4 hover:text-brand-deep">
              Sign In
            </Link>
          </p>
          <p className="text-xs text-muted">
            Applying to work with RideX?{' '}
            <Link to="/register/staff" className="font-semibold text-brand-deep hover:underline">
              Staff Registration
            </Link>
          </p>
        </div>
      </form>
    </AuthShell>
  );
}
