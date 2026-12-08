import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api, statuses } from '../api';
import ParcelCard from '../components/ParcelCard';

export default function MyParcelsPage() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (role !== 'customer') {
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    async function load() {
      try {
        const data = await api('/parcels/my', { token, signal: controller.signal });
        if (!controller.signal.aborted) setParcels(data.parcels);
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error.status === 401) { logout(); navigate('/', { replace: true }); }
        else setError('Unable to load your parcels. Please try again.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [token, role, logout, navigate]);

  async function cancel(trackingId) {
    setCancelError('');
    try {
      const { parcel } = await api(`/parcels/${encodeURIComponent(trackingId)}/cancel`, { method: 'PATCH', token });
      setParcels(current => current.map(item => item.trackingId === trackingId ? parcel : item));
    } catch (error) {
      if (error.status === 401) { logout(); navigate('/', { replace: true }); }
      else setCancelError(error.message);
    }
  }

  const visible = parcels.filter(parcel => filter === 'all' || parcel.status === filter);
  return (
    <section>
      <div className="page-head split">
        <div><h1>My parcels</h1><p>Review your bookings and track their delivery status.</p></div>
        {role === 'customer' && <Link className="button" to="/book">Book a parcel</Link>}
      </div>
      <label className="filter">Status filter
        <select value={filter} onChange={event => setFilter(event.target.value)}>
          <option value="all">All</option>
          {statuses.map(status => <option key={status}>{status}</option>)}
        </select>
      </label>
      {loading && <p className="notice" role="status">Loading your parcels…</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {cancelError && <p className="error" role="alert">{cancelError}</p>}
      {!loading && !error && !visible.length && <p className="notice">{filter === 'all' ? 'No parcels booked yet.' : 'No parcels match this status.'}</p>}
      <div className="cards">{visible.map(parcel => <ParcelCard key={parcel.trackingId} {...parcel} onCancel={cancel} />)}</div>
    </section>
  );
}