import { STATUSES } from '../api.js';

export default function Filters({ filters, onChange }) {
  const set = (field) => (e) => onChange({ ...filters, [field]: e.target.value });

  return (
    <div className="filters">
      <input
        type="search"
        placeholder="Search company, role or location"
        value={filters.search}
        onChange={set('search')}
      />
      <select value={filters.status} onChange={set('status')} aria-label="Filter by status">
        <option value="">All statuses</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <select value={filters.sort} onChange={set('sort')} aria-label="Sort">
        <option value="newest">Newest first</option>
        <option value="oldest">Oldest first</option>
        <option value="company">Company A–Z</option>
        <option value="followUp">Follow-up date</option>
      </select>
    </div>
  );
}
