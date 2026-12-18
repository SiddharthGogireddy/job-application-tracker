import { STATUSES } from '../api.js';

export default function StatsBar({ stats }) {
  if (!stats) return null;
  return (
    <div className="stats">
      <div className="stat">
        <span className="stat-value">{stats.total}</span>
        <span className="stat-label">Total</span>
      </div>
      {STATUSES.map((s) => (
        <div className="stat" key={s}>
          <span className="stat-value">{stats.byStatus[s]}</span>
          <span className="stat-label">{s}</span>
        </div>
      ))}
      <div className={`stat ${stats.followUpsDue ? 'stat-due' : ''}`}>
        <span className="stat-value">{stats.followUpsDue}</span>
        <span className="stat-label">Follow-ups due</span>
      </div>
    </div>
  );
}
