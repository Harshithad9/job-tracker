import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api/api';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

const emptyForm = {
  company: '',
  role: '',
  jobLink: '',
  dateApplied: new Date().toISOString().slice(0, 10),
  status: 'Applied',
  notes: '',
};

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sort, setSort] = useState('newest');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadApplications = async () => {
    try {
      const res = await api.get('/applications', {
        params: { search: search || undefined, status: statusFilter || undefined, sort },
      });
      setApplications(res.data);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // reload when the filter changes, with a small delay while typing in search
  useEffect(() => {
    const timer = setTimeout(loadApplications, 300);
    return () => clearTimeout(timer);
  }, [search, statusFilter, sort]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openAddForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setFormError('');
    setShowForm(true);
  };

  const openEditForm = (app) => {
    setForm({
      company: app.company,
      role: app.role,
      jobLink: app.jobLink || '',
      dateApplied: app.dateApplied ? app.dateApplied.slice(0, 10) : '',
      status: app.status,
      notes: app.notes || '',
    });
    setEditingId(app._id);
    setFormError('');
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      if (editingId) {
        await api.put(`/applications/${editingId}`, form);
      } else {
        await api.post('/applications', form);
      }
      closeForm();
      loadApplications();
    } catch (err) {
      setFormError(getErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    try {
      await api.delete(`/applications/${id}`);
      loadApplications();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="page-header">
        <h2>Applications</h2>
        <button className="btn" onClick={openAddForm}>
          Add application
        </button>
      </div>

      <div className="filters">
        <input
          placeholder="Search company or role"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort applications">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="company">Company A-Z</option>
        </select>
      </div>

      {showForm && (
        <form className="card form" onSubmit={handleSubmit}>
          <h3>{editingId ? 'Edit application' : 'New application'}</h3>
          {formError && <p className="error">{formError}</p>}

          <div className="form-grid">
            <div>
              <label>Company *</label>
              <input name="company" value={form.company} onChange={handleChange} required />
            </div>
            <div>
              <label>Role *</label>
              <input name="role" value={form.role} onChange={handleChange} required />
            </div>
            <div>
              <label>Job link</label>
              <input
                name="jobLink"
                value={form.jobLink}
                onChange={handleChange}
                placeholder="https://..."
              />
            </div>
            <div>
              <label>Date applied</label>
              <input
                type="date"
                name="dateApplied"
                value={form.dateApplied}
                onChange={handleChange}
              />
            </div>
            <div>
              <label>Status</label>
              <select name="status" value={form.status} onChange={handleChange}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label>Notes</label>
          <textarea name="notes" rows="3" value={form.notes} onChange={handleChange} />

          <div className="form-actions">
            <button className="btn">{editingId ? 'Save changes' : 'Add application'}</button>
            <button type="button" className="btn btn-light" onClick={closeForm}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {error && <p className="error">{error}</p>}

      {loading ? (
        <p>Loading...</p>
      ) : applications.length === 0 ? (
        <p>No applications found.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Company</th>
              <th>Role</th>
              <th>Date applied</th>
              <th>Status</th>
              <th>Notes</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {applications.map((a) => (
              <tr key={a._id}>
                <td>
                  {a.jobLink ? (
                    <a href={a.jobLink} target="_blank" rel="noreferrer">
                      {a.company}
                    </a>
                  ) : (
                    a.company
                  )}
                </td>
                <td>{a.role}</td>
                <td>{a.dateApplied ? a.dateApplied.slice(0, 10) : '—'}</td>
                <td>
                  <span className={`badge ${a.status.toLowerCase()}`}>{a.status}</span>
                </td>
                <td>{a.notes}</td>
                <td className="actions">
                  <button className="link-btn" onClick={() => openEditForm(a)}>
                    Edit
                  </button>
                  <button className="link-btn danger" onClick={() => handleDelete(a._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
