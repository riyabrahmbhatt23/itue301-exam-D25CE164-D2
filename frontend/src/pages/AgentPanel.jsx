import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api, statuses } from '../api';

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const { trackingId, status } = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setMessage('');
    setFailed(false);
    try {
      const { parcel } = await api(`/parcels/${encodeURIComponent(trackingId.trim())}/status`, {
        token, method: 'PATCH', body: { status },
      });
      setMessage(`${parcel.trackingId} updated to ${parcel.status}.`);
    } catch (error) {
      if (error.status === 401) { logout(); navigate('/', { replace: true }); }
      else { setFailed(true); setMessage(error.message); }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <div className="page-head"><h1>Agent panel</h1><p>Advance a parcel one step along its delivery route.</p></div>
      <form className="panel booking" onSubmit={submit}>
        <label>Tracking ID<input name="trackingId" placeholder="SP-…" required /></label>
        <label>Next status<select name="status">{statuses.slice(1, -1).map(status => <option key={status}>{status}</option>)}</select></label>
        <button disabled={busy}>{busy ? 'Updating…' : 'Update status'}</button>
        {message && <p className={failed ? 'error' : 'notice'} role={failed ? 'alert' : 'status'}>{message}</p>}
      </form>
    </section>
  );
}