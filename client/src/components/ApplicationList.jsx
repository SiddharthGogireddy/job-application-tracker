import { STATUSES } from '../api.js';

const formatDate = (d) => (d ? new Date(d).toLocaleDateString(undefined, { timeZone: 'UTC' }) : '—');

// A follow-up is "due" if its date is today or earlier and the application is still open.
function isDue(app) {
  if (!app.followUpDate || !['applied', 'interview'].includes(app.status)) return false;
  const today = new Date().toISOString().slice(0, 10);
  return String(app.followUpDate).slice(0, 10) <= today;
}

export default function ApplicationList({ applications, loading, onEdit, onDelete, onStatusChange }) {
  if (loading && applications.length === 0) return <p className="muted">Loading…</p>;
  if (applications.length === 0) return <p className="muted empty">No applications yet. Add one with the form.</p>;

  return (
    <ul className="list">
      {applications.map((app) => (
        <li key={app._id} className={`card item ${isDue(app) ? 'due' : ''}`}>
          <div className="item-main">
            <strong>{app.role}</strong>
            <span>
              {app.company}
              {app.location && <span className="muted"> · {app.location}</span>}
            </span>
            <span className="muted small">
              Applied {formatDate(app.appliedDate)} · Follow up {formatDate(app.followUpDate)}
              {isDue(app) && <span className="badge-due">Follow-up due</span>}
            </span>
            {app.notes && <p className="notes">{app.notes}</p>}
            {app.jobUrl && (
              <a href={app.jobUrl} target="_blank" rel="noreferrer">
                Job posting
              </a>
            )}
          </div>
          <div className="item-side">
            <select
              aria-label="Status"
              className={`status status-${app.status}`}
              value={app.status}
              onChange={(e) => onStatusChange(app, e.target.value)}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button onClick={() => onEdit(app)}>Edit</button>
            <button className="danger" onClick={() => onDelete(app)}>
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
