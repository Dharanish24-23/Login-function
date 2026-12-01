import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { KeyRound, Loader2 } from 'lucide-react';
import AuthShell from '../components/AuthShell';
import PasswordInput from '../components/PasswordInput';
import { Banner, Field, Spinner } from '../components/ui';
import { authService, parseError } from '../services/authService';

const PW_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,72}$/;

export default function ResetPassword() {
  const [params] = useSearchParams();
  const urlToken = params.get('token') || '';
  const [token, setToken] = useState(urlToken);
  const [verifying, setVerifying] = useState(!!urlToken);
  const [tokenInvalid, setTokenInvalid] = useState('');
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!urlToken) {
      setVerifying(false);
      return;
    }
    setVerifying(true);
    setTokenInvalid('');
    authService
      .verifyResetToken(urlToken)
      .catch((err) => setTokenInvalid(parseError(err).message))
      .finally(() => setVerifying(false));
  }, [urlToken]);

  const submit = async (ev) => {
    ev.preventDefault();
    setError('');
    const e = {};
    if (!token.trim()) e.token = 'Enter your password reset token.';
    if (!PW_RE.test(pw)) e.pw = 'Use 8+ characters with upper-case, lower-case, and a number.';
    if (confirm !== pw) e.confirm = 'Passwords do not match.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      setDone((await authService.resetPassword(token.trim(), pw)).message);
    } catch (err) {
      const p = parseError(err);
      setError(p.message);
      setErrors((prev) => ({ ...prev, ...p.fieldErrors }));
    } finally {
      setLoading(false);
    }
  };

  if (verifying) {
    return (
      <AuthShell title="Verifying Reset Link" subtitle="Checking your password reset token with the server…">
        <div className="grid place-items-center py-8">
          <Spinner />
        </div>
      </AuthShell>
    );
  }

  if (urlToken && tokenInvalid) {
    return (
      <AuthShell title="Reset Link Invalid" subtitle="This password reset token cannot be used.">
        <div className="space-y-4">
          <Banner>{tokenInvalid}</Banner>
          <Link to="/forgot-password" className="btn-primary">
            Request a New Reset Link
          </Link>
          <Link to="/login" className="btn-ghost w-full">
            Back to Sign In
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Set New Password" subtitle="Choose a strong password for your RideX account.">
      {done ? (
        <div className="space-y-4">
          <Banner kind="success">{done}</Banner>
          <Link to="/login" className="btn-primary">
            Go to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <Banner>{error}</Banner>
          {!urlToken && (
            <Field label="Reset Token" error={errors.token}>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
                <input
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Paste the reset token"
                  className={`field pl-10 ${errors.token ? 'field-error' : ''}`}
                />
              </div>
            </Field>
          )}
          <Field label="New Password" error={errors.pw} hint="8+ characters with uppercase, lowercase, and a number.">
            <PasswordInput value={pw} onChange={(e) => setPw(e.target.value)} error={errors.pw} autoComplete="new-password" />
          </Field>
          <Field label="Confirm New Password" error={errors.confirm}>
            <PasswordInput
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              error={errors.confirm}
              autoComplete="new-password"
              placeholder="Re-enter password"
            />
          </Field>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Updating…
              </>
            ) : (
              'Update Password'
            )}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
