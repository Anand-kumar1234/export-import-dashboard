import { useState } from 'react';
import { discoverLeads } from '../services/api';

export default function FindLeadsTab({ onLeadsAdded }) {
  const [query, setQuery] = useState('handicraft exporter');
  const [location, setLocation] = useState('Jaipur');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [foundLeads, setFoundLeads] = useState([]);

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    setFoundLeads([]);

    try {
      const { data } = await discoverLeads({ query, location, num: 15 });
      setFoundLeads(data.leads || []);
      setStatus({ type: 'success', text: data.message });
      if (onLeadsAdded && data.savedCount > 0) onLeadsAdded();
    } catch (err) {
      setStatus({
        type: 'error',
        text: err.response?.data?.message || 'Leads fetch karne mein error aaya.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel-card" style={{ textAlign: 'left' }}>
      <div className="panel-header">
        <div>
          <h2>Find Leads (Auto Discovery)</h2>
          <p className="muted-text">
            Niche aur city enter karo — Google se valid-looking emails extract karke seedha Leads tab mein save honge.
          </p>
        </div>
      </div>

      <form onSubmit={handleSearch} className="outreach-form">
        <div className="form-group">
          <label>Business / Niche Keyword</label>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. singing bowls wholesale, furniture showroom"
            required
          />
        </div>

        <div className="form-group">
          <label>City / Country</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Houston Texas, Noida, Jaipur"
          />
        </div>

        <div className="form-actions">
          <button type="submit" disabled={loading}>
            {loading ? 'Searching...' : 'Find & Save Leads'}
          </button>
        </div>
      </form>

      {status && (
        <p className={`status-msg ${status.type}`} style={{ marginTop: 16 }}>
          {status.text}
        </p>
      )}

      {foundLeads.length > 0 && (
        <div className="table-wrap" style={{ marginTop: 16 }}>
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th>Email</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {foundLeads.map((lead) => (
                <tr key={lead._id}>
                  <td>{lead.company}</td>
                  <td>{lead.email}</td>
                  <td><span className="badge">{lead.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
