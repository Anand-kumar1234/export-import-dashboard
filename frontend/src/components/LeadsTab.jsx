import { useEffect, useState } from 'react';
import {
  getLeads,
  addLead,
  uploadCsv,
  validateLeads,
  classifyLeads,
} from '../services/api';

export default function LeadsTab({ selectedIds, setSelectedIds }) {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [filterType, setFilterType] = useState('');

  const [form, setForm] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    website: '',
    country: 'USA',
  });

  const fetchLeads = async () => {
    try {
      const params = filterType ? { buyerType: filterType } : {};
      const { data } = await getLeads(params);
      setLeads(data);
    } catch (err) {
      setMessage('Leads load nahi ho payi: ' + err.message);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [filterType]);

  const handleAddLead = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      await addLead({ ...form, source: 'Manual' });
      setForm({ name: '', company: '', email: '', phone: '', website: '', country: 'USA' });
      setMessage('Lead successfully add ho gayi!');
      fetchLeads();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error adding lead');
    } finally {
      setLoading(false);
    }
  };

  const handleCsvUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('csv', file);

    setLoading(true);
    setMessage('');
    try {
      const { data } = await uploadCsv(formData);
      setMessage(`CSV imported: ${data.added} added, ${data.skipped} skipped`);
      fetchLeads();
    } catch (err) {
      setMessage(err.response?.data?.message || 'CSV upload failed');
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  };

  const handleValidate = async () => {
    setLoading(true);
    setMessage('');
    try {
      const { data } = await validateLeads();
      setMessage(`Validated ${data.checked}: ${data.validCount} valid, ${data.invalidCount} invalid`);
      fetchLeads();
    } catch (err) {
      setMessage('Validation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleClassify = async () => {
    setLoading(true);
    setMessage('');
    try {
      const { data } = await classifyLeads();
if (data.classified === 0) {
  setMessage(data.message);
} else {
  setMessage(`AI Done: ${data.b2bCount || 0} B2B, ${data.individualCount || 0} Individual`);
}

      fetchLeads();
    } catch (err) {
      setMessage('AI Classification failed');
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const totalValid = leads.filter((l) => l.emailStatus === 'valid').length;
  const totalB2B = leads.filter((l) => l.buyerType === 'B2B').length;
  const totalEmailed = leads.filter((l) => l.emailed).length;

  return (
    <div>
      {/* Stats Row */}
      <div className="stats-grid">
        <div className="card"><span>Total Leads</span><strong>{leads.length}</strong></div>
        <div className="card"><span>Valid Emails</span><strong>{totalValid}</strong></div>
        <div className="card"><span>B2B Buyers</span><strong>{totalB2B}</strong></div>
        <div className="card"><span>Emailed</span><strong>{totalEmailed}</strong></div>
      </div>

      {/* Add Lead Form */}
      <form className="lead-form" onSubmit={handleAddLead}>
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          placeholder="Company *"
          required
          value={form.company}
          onChange={(e) => setForm({ ...form, company: e.target.value })}
        />
        <input
          type="email"
          placeholder="Email *"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          placeholder="Phone"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <input
          placeholder="Website"
          value={form.website}
          onChange={(e) => setForm({ ...form, website: e.target.value })}
        />
        <button type="submit" disabled={loading}>+ Add Lead</button>
      </form>

      {/* Action Bar */}
      <div className="action-bar">
        <label className="btn-secondary">
          Upload CSV
          <input type="file" accept=".csv" hidden onChange={handleCsvUpload} />
        </label>
        <button onClick={handleValidate} disabled={loading}>Validate Pending</button>
        <button onClick={handleClassify} disabled={loading}>Classify with AI</button>

        <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="">All Buyer Types</option>
          <option value="B2B">B2B Only</option>
          <option value="Individual">Individual Only</option>
          <option value="unclassified">Unclassified</option>
        </select>

        {selectedIds.length > 0 && (
          <span className="selected-badge">{selectedIds.length} selected for Email</span>
        )}
      </div>

      {message && <div className="status-msg">{message}</div>}

      {/* Leads Table */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Select</th>
              <th>Company</th>
              <th>Name</th>
              <th>Email</th>
              <th>Status</th>
              <th>Type</th>
              <th>Emailed</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead._id}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(lead._id)}
                    onChange={() => toggleSelect(lead._id)}
                    disabled={lead.emailStatus !== 'valid' || lead.emailed}
                  />
                </td>
                <td>{lead.company}</td>
                <td>{lead.name}</td>
                <td>{lead.email}</td>
                <td><span className={`badge ${lead.emailStatus}`}>{lead.emailStatus}</span></td>
                <td><span className={`badge ${lead.buyerType}`}>{lead.buyerType}</span></td>
                <td>{lead.emailed ? 'Sent' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
