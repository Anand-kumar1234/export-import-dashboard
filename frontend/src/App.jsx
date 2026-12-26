import { useState } from 'react';
import LeadsTab from './components/LeadsTab';
import OutreachTab from './components/OutreachTab';
import HistoryTab from './components/HistoryTab';
import FindLeadsTab from './components/FindLeadsTab';

import './App.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('leads');
  const [selectedIds, setSelectedIds] = useState([]);

  return (
    <div className="container">
      <header className="header">
        <h1>Export Buyer Dashboard</h1>
        <nav className="tabs">
          <button
            className={activeTab === 'leads' ? 'active' : ''}
            onClick={() => setActiveTab('leads')}
          >
            Leads
          </button>
          <button
            className={activeTab === 'outreach' ? 'active' : ''}
            onClick={() => setActiveTab('outreach')}
          >
            Outreach ({selectedIds.length})
          </button>
          <button
            className={activeTab === 'history' ? 'active' : ''}
            onClick={() => setActiveTab('history')}
          >
            History
          </button>
          <button
            className={activeTab === 'find-leads' ? 'active' : ''}
            onClick={() => setActiveTab('find-leads')}
          >
            Find Leads
          </button>
        </nav>
      </header>

      <main>
        {activeTab === 'leads' && (
          <LeadsTab selectedIds={selectedIds} setSelectedIds={setSelectedIds} />
        )}
        {activeTab === 'find-leads' && (
          <FindLeadsTab onLeadsAdded={() => setActiveTab('leads')} />
        )}
        {activeTab === 'outreach' && (
          <OutreachTab
            selectedIds={selectedIds}
            setSelectedIds={setSelectedIds}
            onSentSuccess={() => setActiveTab('history')}
          />
        )}
        {activeTab === 'history' && <HistoryTab />}
      </main>
    </div>
  );
}
