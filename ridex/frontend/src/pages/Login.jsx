import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Loader2, Mail, Shield } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import PasswordInput from '../components/PasswordInput';
import { Banner, Field } from '../components/ui';
import { HOME, useAuth } from '../context/AuthContext';
import { parseError } from '../services/authService';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const ROLE_OPTIONS = [
  { value: 'ADMIN', label: 'Admin' },
  { value: 'STAFF', label: 'Staff' },
  { value: 'USER', label: 'User' },
];

export default function Login() {
  const { login, notice } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const successNotice = loc.state?.registeredMessage || '';

  const [role, setRole] = useState('USER');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!role) e.role = 'Select a role.';
    if (!email.trim()) e.email = 'Enter your email address.';
    else if (!EMAIL_RE.test(email.trim())) e.email = 'Enter a valid email address.';
    if (!password) e.password = 'Enter your password.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      const user = await login({ email: email.trim(), password, role, rememberMe: remember });
      nav(HOME[user.role], { replace: true });
    } catch (err) {
      const { message, fieldErrors } = parseError(err);
      setServerError(message);
      setErrors(fieldErrors);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell fitViewport title="Welcome to RideX" subtitle="Your Ride. Your Freedom.">
      <form onSubmit={submit} noValidate className="login-form space-y-2.5 sm:space-y-3">
        {successNotice && !serverError && <Banner kind="success">{successNotice}</Banner>}
        {notice && !serverError && <Banner kind="warn">{notice}</Banner>}
        <Banner>{serverError}</Banner>

        <Field label="Role" error={errors.role}>
          <div className="relative">
            <Shield className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
            <select
              aria-label="Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={`field appearance-none pl-10 pr-10 font-medium ${errors.role ? 'field-error' : ''}`}
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
          </div>
        </Field>

        <Field label="Email address" error={errors.email}>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              placeholder="name@example.com"
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!errors.email}
              className={`field pl-10 ${errors.email ? 'field-error' : ''}`}
            />
          </div>
        </Field>

        <Field label="Password" error={errors.password}>
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            placeholder="Enter your password"
          />
        </Field>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
          <label className="flex cursor-pointer items-center gap-2 text-ink select-none">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded border-line accent-brand"
            />
            Remember me
          </label>
          <Link to="/forgot-password" className="font-semibold text-brand-deep hover:underline">
            Forgot password?
          </Link>
        </div>

        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Signing in…
            </>
          ) : (
            'Sign In'
          )}
        </button>

        <div className="space-y-1.5 border-t border-line pt-3 text-center text-sm">
          <p className="text-muted">
            New to RideX?{' '}
            <Link to="/register" className="font-semibold text-ink underline decoration-brand decoration-2 underline-offset-4 hover:text-brand-deep">
              Create Account
            </Link>
          </p>
          <p className="text-xs text-muted">
            Joining the operations team?{' '}
            <Link to="/register/staff" className="font-semibold text-brand-deep hover:underline">
              Staff Registration
            </Link>
          </p>
        </div>
      </form>
    </AuthShell>
  );
}
