import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import StatsBar from './components/StatsBar.jsx';
import Filters from './components/Filters.jsx';
import ApplicationForm from './components/ApplicationForm.jsx';
import ApplicationList from './components/ApplicationList.jsx';

export default function App() {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({ status: '', search: '', sort: 'newest' });
  const [editing, setEditing] = useState(null); // the application being edited, or null
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [list, s] = await Promise.all([api.list(filters), api.stats()]);
      setApplications(list);
      setStats(s);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Reload when filters change. The short delay avoids a request on every keystroke in search.
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  async function handleSave(data) {
    if (editing) await api.update(editing._id, data);
    else await api.create(data);
    setEditing(null);
    await load();
  }

  async function handleStatusChange(app, status) {
    try {
      await api.update(app._id, { status });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(app) {
    if (!window.confirm(`Delete ${app.role} at ${app.company}?`)) return;
    try {
      await api.remove(app._id);
      if (editing?._id === app._id) setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page">
      <header>
        <h1>Job Application Tracker</h1>
        <p className="muted">Track where you applied, each application's status, and when to follow up.</p>
      </header>

      {error && (
        <div className="alert" role="alert">
          {error} <button onClick={load}>Retry</button>
        </div>
      )}

      <StatsBar stats={stats} />

      <div className="layout">
        <ApplicationForm
          key={editing?._id || 'new'}
          initial={editing}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
        <section>
          <Filters filters={filters} onChange={setFilters} />
          <ApplicationList
            applications={applications}
            loading={loading}
            onEdit={setEditing}
            onDelete={handleDelete}
            onStatusChange={handleStatusChange}
          />
        </section>
      </div>
    </div>
  );
}
