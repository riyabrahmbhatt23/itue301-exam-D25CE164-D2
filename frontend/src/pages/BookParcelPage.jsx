import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api, inr } from '../api';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hubError, setHubError] = useState('');
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weight, setWeight] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');
  const [trackingId, setTrackingId] = useState('');
  const weightKg = Number(weight);
  const estimate = weightKg >= 0.1 && weightKg <= 30
    ? Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1)) : null;

  useEffect(() => {
    const controller = new AbortController();
    api('/hubs', { signal: controller.signal })
      .then(data => setHubs(data.hubs.filter(hub => hub.isOperational)))
      .catch(() => { if (!controller.signal.aborted) setHubError('Unable to load origin hubs. Please refresh.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  async function submit(event) {
    event.preventDefault();
    setBooking(true);
    setError('');
    setTrackingId('');
    try {
      const result = await api('/parcels', { method: 'POST', token, body: { originHubId, destinationCity, weightKg, serviceType } });
      setTrackingId(result.trackingId);
      setDestinationCity('');
      setWeight('');
    } catch (error) {
      if (error.status === 401) { logout(); navigate('/', { replace: true }); }
      else setError(error.message);
    } finally {
      setBooking(false);
    }
  }

  return (
    <section>
      <div className="page-head"><h1>Book a parcel</h1><p>Choose an origin hub and enter your shipment details.</p></div>
      <form className="panel booking" onSubmit={submit}>
        <label>Origin hub
          <select value={originHubId} onChange={event => setOriginHubId(event.target.value)} disabled={loading || !hubs.length} required>
            <option value="">{loading ? 'Loading hubs…' : hubs.length ? 'Select a hub' : 'No operational hubs available'}</option>
            {hubs.map(hub => <option key={hub._id} value={hub._id}>{hub.name} · {hub.city}</option>)}
          </select>
        </label>
        {hubError && <p className="error" role="alert">{hubError}</p>}
        <label>Destination city<input value={destinationCity} onChange={event => setDestinationCity(event.target.value)} required /></label>
        <div className="form-row">
          <label>Weight (kg)<input type="number" min="0.1" max="30" step="any" value={weight} onChange={event => setWeight(event.target.value)} required /></label>
          <label>Service type<select value={serviceType} onChange={event => setServiceType(event.target.value)}>
            <option value="standard">Standard</option><option value="express">Express</option>
          </select></label>
        </div>
        <output className="estimate">Estimated charge: {estimate === null ? '—' : inr.format(estimate)}</output>
        <button disabled={booking || loading || !hubs.length}>{booking ? 'Booking…' : 'Confirm booking'}</button>
        {error && <p className="error" role="alert">{error}</p>}
        {trackingId && <p className="notice" role="status">Parcel booked. Tracking ID <strong>{trackingId}</strong>. <Link to="/my-parcels">View my parcels</Link></p>}
      </form>
    </section>
  );
}