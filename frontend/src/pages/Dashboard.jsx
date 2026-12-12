import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api/api';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, listRes] = await Promise.all([
          api.get('/applications/stats'),
          api.get('/applications'),
        ]);
        setStats(statsRes.data);
        setRecent(listRes.data.slice(0, 5));
      } catch (err) {
        setError(getErrorMessage(err));
      }
    };
    load();
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p>Loading...</p>;

  return (
    <div>
      <h2>Dashboard</h2>

      <div className="stats">
        <div className="card stat">
          <h3>{stats.total}</h3>
          <p>Total</p>
        </div>
        {STATUSES.map((s) => (
          <div key={s} className="card stat">
            <h3>{stats[s]}</h3>
            <p>{s}</p>
          </div>
        ))}
      </div>

      <h3>Recent applications</h3>
      {recent.length === 0 ? (
        <p>
          No applications yet. <Link to="/applications">Add your first one</Link>.
        </p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Company</th>
              <th>Role</th>
              <th>Date applied</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((a) => (
              <tr key={a._id}>
                <td>{a.company}</td>
                <td>{a.role}</td>
                <td>{a.dateApplied ? a.dateApplied.slice(0, 10) : '—'}</td>
                <td>
                  <span className={`badge ${a.status.toLowerCase()}`}>{a.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
