import { useState } from 'react';
import { sendEmails } from '../services/api';

export default function OutreachTab({ selectedIds, setSelectedIds, onSentSuccess }) {
  const [subject, setSubject] = useState('Handcrafted Indian Singing Bowls – Wholesale Export Catalog');
  const [message, setMessage] = useState(
    'Hi {{name}},\n\nWe export handcrafted Indian singing bowls and home decor directly to US wholesalers and retailers. Please find our latest catalog attached for {{company}}.\n\nWould you be open to a quick call or sample order?\n\nBest regards,'
  );
  const [pdfFile, setPdfFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  const handleSend = async (e) => {
    e.preventDefault();
    if (selectedIds.length === 0) {
      setStatus({ type: 'error', text: 'Pehle Leads tab se kam se kam 1 valid lead select karo.' });
      return;
    }

    const formData = new FormData();
    formData.append('subject', subject);
    formData.append('message', message);
    formData.append('leadIds', JSON.stringify(selectedIds));
    if (pdfFile) {
      formData.append('pdf', pdfFile);
    }

    setLoading(true);
    setStatus({ type: '', text: '' });

    try {
      const { data } = await sendEmails(formData);
      setStatus({
        type: 'success',
        text: `Campaign complete! Sent: ${data.sentCount}, Failed: ${data.failedCount}`,
      });
      setSelectedIds([]);
      setPdfFile(null);
      if (onSentSuccess) onSentSuccess();
    } catch (err) {
      setStatus({
        type: 'error',
        text: err.response?.data?.message || 'Email send karne mein error aaya.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h2>Email Outreach Campaign</h2>
          <p className="muted-text">
            Selected Leads: <strong>{selectedIds.length}</strong> &bull; Use{' '}
            <code>{'{{name}}'}</code> aur <code>{'{{company}}'}</code> personalization ke liye.
          </p>
        </div>
      </div>

      {status.text && (
        <div className={`status-msg ${status.type === 'success' ? 'success' : status.type === 'error' ? 'error' : ''}`}>
          {status.text}
        </div>
      )}

      <form className="outreach-form" onSubmit={handleSend}>
        <div className="form-group">
          <label>Email Subject</label>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Enter subject line"
          />
        </div>

        <div className="form-group">
          <label>Message Body</label>
          <textarea
            rows={7}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Write your outreach email..."
          />
        </div>

        <div className="form-group">
          <label>Catalog PDF (Optional)</label>
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => setPdfFile(e.target.files[0] || null)}
          />
          {pdfFile && <span className="file-hint">Attached: {pdfFile.name}</span>}
        </div>

        <div className="form-actions">
          <button type="submit" disabled={loading || selectedIds.length === 0}>
            {loading ? 'Sending Emails...' : `Send to ${selectedIds.length} Lead(s)`}
          </button>
        </div>
      </form>
    </div>
  );
}
