import { useEffect, useState } from 'react';
import { getEmailHistory } from '../services/api';

export default function HistoryTab() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await getEmailHistory();
      setLogs(data);
    } catch (err) {
      setError('Email history load nahi ho payi: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h2>Sent Email History</h2>
          <p className="muted-text">Total logged emails: <strong>{logs.length}</strong></p>
        </div>
        <button className="btn-secondary" onClick={fetchHistory} disabled={loading}>
          Refresh
        </button>
      </div>

      {error && <div className="status-msg error">{error}</div>}

      {loading ? (
        <p className="muted-text">Loading history...</p>
      ) : logs.length === 0 ? (
        <p className="muted-text">Abhi tak koi email send nahi hua hai.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Recipient</th>
                <th>Company</th>
                <th>Subject</th>
                <th>PDF</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log._id}>
                  <td>{log.toEmail}</td>
                  <td>{log.leadId?.company || '—'}</td>
                  <td>{log.subject}</td>
                  <td>{log.attachmentName || 'None'}</td>
                  <td>
                    <span className={`badge ${log.status === 'sent' ? 'valid' : 'invalid'}`}>
                      {log.status}
                    </span>
                  </td>
                  <td>{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
