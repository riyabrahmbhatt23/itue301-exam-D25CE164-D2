import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api } from '../api';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (token) return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;

  async function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setBusy(true);
    try {
      if (register) await api('/auth/register', { method: 'POST', body: fields });
      const session = await login({ email: fields.email, password: fields.password });
      navigate(session.role === 'agent' ? '/agent' : '/my-parcels', { replace: true });
    } catch (error) {
      setError(error.message || 'Unable to sign in.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="login-layout">
      <div className="intro">
        <h1>Book and track your parcels.</h1>
        <p>Ship from a local hub and follow your delivery from booking to arrival.</p>
      </div>
      <form className="panel" onSubmit={submit}>
        <h2>{register ? 'Create account' : 'Sign in'}</h2>
        {register && <label>Name<input name="name" autoComplete="name" required /></label>}
        {register && <label>Phone (optional)<input name="phone" type="tel" autoComplete="tel" /></label>}
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Password<input name="password" type="password" minLength={register ? 6 : undefined} autoComplete={register ? 'new-password' : 'current-password'} required /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
        <button type="button" className="secondary" disabled={busy} onClick={() => { setRegister(!register); setError(''); }}>
          {register ? 'Back to sign in' : 'Create a customer account'}
        </button>
      </form>
    </section>
  );
}