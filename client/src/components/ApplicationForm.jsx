import { useState } from 'react';
import { STATUSES } from '../api.js';

const EMPTY = {
  company: '',
  role: '',
  status: 'applied',
  location: '',
  jobUrl: '',
  appliedDate: '',
  followUpDate: '',
  notes: '',
};

// Dates come from the API as ISO strings; <input type="date"> needs "YYYY-MM-DD".
const toDateInput = (d) => (d ? String(d).slice(0, 10) : '');

function fromApplication(app) {
  if (!app) return EMPTY;
  return {
    ...EMPTY,
    ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, app[k] ?? ''])),
    appliedDate: toDateInput(app.appliedDate),
    followUpDate: toDateInput(app.followUpDate),
  };
}

// Same rules as the server, checked here first so the user gets instant feedback.
// The server still validates everything, since the client can't be trusted.
function validate(f) {
  const errors = {};
  if (!f.company.trim()) errors.company = 'Company is required';
  if (!f.role.trim()) errors.role = 'Role is required';
  if (f.jobUrl && !/^https?:\/\/\S+$/i.test(f.jobUrl)) errors.jobUrl = 'Must start with http:// or https://';
  for (const field of ['appliedDate', 'followUpDate']) {
    if (f[field] && (!/^\d{4}-\d{2}-\d{2}$/.test(f[field]) || Number(f[field].slice(0, 4)) < 1000))
      errors[field] = 'Year must be 1000 or later';
  }
  if (f.appliedDate && f.followUpDate && f.followUpDate < f.appliedDate)
    errors.followUpDate = 'Follow-up cannot be before the applied date';
  if (f.notes.length > 1000) errors.notes = 'At most 1000 characters';
  return errors;
}

export default function ApplicationForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(() => fromApplication(initial));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);
  const isEdit = Boolean(initial);

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    setSubmitError('');
    try {
      await onSave(form);
      if (!isEdit) setForm(EMPTY);
    } catch (err) {
      // Show field errors returned by the server next to the matching inputs.
      setErrors(err.details || {});
      setSubmitError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const field = (name, label, input) => (
    <label className={errors[name] ? 'field invalid' : 'field'}>
      <span>{label}</span>
      {input}
      {errors[name] && <small className="error">{errors[name]}</small>}
    </label>
  );

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <h2>{isEdit ? 'Edit application' : 'Add application'}</h2>
      {field('company', 'Company *', <input value={form.company} onChange={set('company')} maxLength={100} />)}
      {field('role', 'Role *', <input value={form.role} onChange={set('role')} maxLength={100} />)}
      {field(
        'status',
        'Status',
        <select value={form.status} onChange={set('status')}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      )}
      {field('location', 'Location', <input value={form.location} onChange={set('location')} maxLength={100} />)}
      {field('jobUrl', 'Job link', <input value={form.jobUrl} onChange={set('jobUrl')} placeholder="https://" />)}
      <div className="row">
        {field('appliedDate', 'Applied on', <input type="date" value={form.appliedDate} onChange={set('appliedDate')} />)}
        {field('followUpDate', 'Follow up on', <input type="date" value={form.followUpDate} onChange={set('followUpDate')} />)}
      </div>
      {field('notes', 'Notes', <textarea rows={3} value={form.notes} onChange={set('notes')} />)}

      {submitError && <p className="error">{submitError}</p>}
      <div className="actions">
        <button type="submit" className="primary" disabled={saving}>
          {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Add'}
        </button>
        {isEdit && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
