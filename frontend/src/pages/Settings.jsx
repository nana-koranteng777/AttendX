import { useState } from 'react';
import AppFrame from '../components/AppFrame';

export default function Settings({ role }) {
  const [compact, setCompact] = useState(localStorage.getItem('attendx-compact') === 'true');
  const [darkMode, setDarkMode] = useState(document.documentElement.dataset.theme === 'dark');
  const [message, setMessage] = useState('');

  const toggleCompact = (event) => {
    const enabled = event.target.checked;
    setCompact(enabled);
    localStorage.setItem('attendx-compact', String(enabled));
    setMessage('Preference saved on this browser.');
  };

  const toggleDarkMode = (event) => {
    const enabled = event.target.checked;
    setDarkMode(enabled);
    const theme = enabled ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('attendx-theme', theme);
    setMessage('Preference saved on this browser.');
  };

  return (
    <AppFrame role={role} title="Settings">
      <div className="portal-page">
        <h2 className="section-title">Preferences</h2>
        <label className="setting-row"><span><strong>Compact lists</strong><small>Use tighter spacing in attendance lists.</small></span><input type="checkbox" checked={compact} onChange={toggleCompact} /></label>
        <label className="setting-row"><span><strong>Dark mode</strong><small>Use a darker theme throughout AttendX.</small></span><input type="checkbox" checked={darkMode} onChange={toggleDarkMode} /></label>
        {message && <p className="form-alert success" role="status">{message}</p>}
        <div className="information-card"><h2>Demonstration mode</h2><p>AttendX uses temporary in-memory server data. New demo records are lost when the backend restarts.</p><p>Classroom location verification uses sample coordinates and browser GPS; client-side GPS can be spoofed.</p></div>
      </div>
    </AppFrame>
  );
}
