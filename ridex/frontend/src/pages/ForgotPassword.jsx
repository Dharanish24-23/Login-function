import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, KeyRound, Loader2, Mail } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import { Banner, Field } from '../components/ui';
import { authService, parseError } from '../services/authService';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (ev) => {
    ev.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setError('Enter a valid email address.');
    setLoading(true);
    try {
      const r = await authService.forgotPassword(email.trim());
      setDone(r.message);
    } catch (err) {
      setError(parseError(err).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Forgot Password" subtitle="Enter your email address and we will issue a secure 30-minute reset link.">
      {done ? (
        <div className="space-y-4">
          <Banner kind="success">{done}</Banner>
          <p className="text-xs leading-relaxed text-muted">
            Follow the password reset link sent for your account (in development mode, check the backend server log).
          </p>
          <Link to="/login" className="btn-primary">
            Back to Sign In
          </Link>
          <Link to="/reset-password" className="btn-ghost w-full">
            <KeyRound className="h-4 w-4" /> Enter Reset Token Manually
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <Banner>{error}</Banner>
          <Field label="Email Address">
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="field pl-10"
              />
            </div>
          </Field>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Sending…
              </>
            ) : (
              'Send Reset Link'
            )}
          </button>
          <div className="flex flex-col items-center gap-2 pt-2 text-sm">
            <Link to="/reset-password" className="text-xs font-semibold text-brand-deep hover:underline">
              Already have a reset token?
            </Link>
            <Link to="/login" className="inline-flex items-center gap-1.5 text-muted hover:text-ink">
              <ArrowLeft className="h-4 w-4" /> Back to Sign In
            </Link>
          </div>
        </form>
      )}
    </AuthShell>
  );
}
