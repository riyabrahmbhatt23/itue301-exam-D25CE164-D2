import { inr } from '../api';

const statusColors = {
  booked: 'blue', 'in-transit': 'orange', 'out-for-delivery': 'purple', delivered: 'green', cancelled: 'grey',
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return (
    <article className="parcel-card">
      <div className="card-top">
        <span className={`badge ${statusColors[status]}`}>{status}</span>
        {serviceType === 'express' && <span className="badge express">EXPRESS</span>}
      </div>
      <h2>{destinationCity}</h2>
      <p className="tracking">{trackingId}</p>
      <dl className="facts">
        <div><dt>Weight</dt><dd>{weightKg} kg</dd></div>
        <div><dt>Service</dt><dd>{serviceType}</dd></div>
        <div><dt>Charge</dt><dd>{inr.format(charge)}</dd></div>
      </dl>
      {status === 'booked' && <button className="secondary compact" onClick={() => onCancel(trackingId)}>Cancel</button>}
    </article>
  );
}