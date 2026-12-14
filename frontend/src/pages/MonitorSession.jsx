import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, RefreshCw, Users } from 'lucide-react';
import api from '../services/api';
import AppFrame from '../components/AppFrame';
import FormField from '../components/FormField';
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncState';

export default function MonitorSession() {
  const { sessionId } = useParams();
  const [records, setRecords] = useState([]);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [closed, setClosed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [classrooms, setClassrooms] = useState([]);
  const [editForm, setEditForm] = useState(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    setError('');
    try {
      const [submissionResponse, activeResponse] = await Promise.all([
        api.get(`/attendance/sessions/${sessionId}/submissions`),
        api.get('/attendance/sessions/active'),
      ]);
      setRecords(submissionResponse.data.records);
      const current = activeResponse.data.sessions.find((item) => item.id === sessionId);
      if (current) {
        setSession(current);
        setClosed(false);
      } else if (!closed) {
        setClosed(true);
        setSession(null);
        setEditing(false);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load session attendance.');
    } finally { setLoading(false); setRefreshing(false); }
  }, [sessionId, closed]);

  useEffect(() => { load(); }, [load]);

  const closeSession = async () => {
    setError('');
    try {
      await api.post(`/attendance/sessions/${sessionId}/close`);
      setClosed(true); setSession(null);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to close session.');
    }
  };

  const editSession = async () => {
    if (!session) return;
    setError('');
    try {
      const { data } = await api.get('/courses/classrooms');
      setClassrooms(data.classrooms);
      setEditForm({
        room: session.room,
        classTime: session.classTime,
        attendanceWindowMinutes: session.attendanceWindowMinutes,
        classDurationMinutes: session.classDurationMinutes,
        radiusMeters: session.radiusMeters,
      });
      setEditing(true);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load session settings.');
    }
  };

  const saveSession = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const { data } = await api.put(`/attendance/sessions/${sessionId}`, {
        ...editForm,
        attendanceWindowMinutes: Number(editForm.attendanceWindowMinutes),
        classDurationMinutes: Number(editForm.classDurationMinutes),
        radiusMeters: Number(editForm.radiusMeters),
      });
      setSession(data.session);
      setEditing(false);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to update the session.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppFrame role="lecturer" title="Monitor session">
      {loading ? <LoadingState label="Loading attendance submissions..." />
        : error && !records.length ? <ErrorState message={error} onRetry={() => load()} />
          : (
            <div className="portal-page">
              {error && <p className="form-alert error">{error}</p>}
              <div className="record-summary"><Users size={18} /><div><strong>{records.length}</strong><span>students checked in</span></div><button className="icon-button" onClick={() => load(true)} aria-label="Refresh records"><RefreshCw size={17} className={refreshing ? 'spinning' : ''} /></button></div>
              {session && <div className="active-session-notice"><span className="session-dot" /><span><strong>{session.course.code} · {session.course.name}</strong><small>Active · Room {session.room} · Class at {session.classTime}</small></span></div>}
              {session && !editing && <button className="secondary-button full-button" onClick={editSession}>Edit session</button>}
              {session && editing && editForm && (
                <form className="portal-form" onSubmit={saveSession}>
                  <h2 className="section-title">Edit active session</h2>
                  <FormField label="Classroom"><select required value={editForm.room} onChange={(event) => setEditForm({ ...editForm, room: event.target.value })}>{classrooms.map((room) => <option value={room} key={room}>{room}</option>)}</select></FormField>
                  <FormField label="Class time"><input type="time" required value={editForm.classTime} onChange={(event) => setEditForm({ ...editForm, classTime: event.target.value })} /></FormField>
                  <FormField label="Present check-in window (minutes)"><input type="number" min="1" max="240" required value={editForm.attendanceWindowMinutes} onChange={(event) => setEditForm({ ...editForm, attendanceWindowMinutes: event.target.value })} /></FormField>
                  <FormField label="Class duration (minutes)"><input type="number" min="1" max="480" required value={editForm.classDurationMinutes} onChange={(event) => setEditForm({ ...editForm, classDurationMinutes: event.target.value })} /></FormField>
                  <FormField label="Permitted session radius (metres)"><input type="number" min="5" max="500" required value={editForm.radiusMeters} onChange={(event) => setEditForm({ ...editForm, radiusMeters: event.target.value })} /></FormField>
                  <p className="demo-note">Changes do not restart the session timer or update the location point captured at activation.</p>
                  <div className="button-grid"><button className="primary-button" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button><button type="button" className="secondary-button" disabled={saving} onClick={() => { setEditing(false); setError(''); }}>Cancel</button></div>
                </form>
              )}
              {closed && <p className="form-alert success">This attendance session is closed.</p>}
              {records.length ? records.map((record) => (
                <article className="history-card" key={record.id}>
                  <span className="record-icon"><CheckCircle2 size={18} /></span>
                  <div className="history-main"><strong>{record.studentName}</strong><span>{record.studentIdentifier}</span><small>{new Date(record.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · {record.distanceMeters} m from session point</small></div>
                  <span className={`status-pill ${record.status}`}>{record.status}</span>
                </article>
              )) : <EmptyState title="No submissions yet" message="Students who check in during this session will appear here." />}
              {session && <button className="danger-button" onClick={closeSession}>Close attendance session</button>}
            </div>
          )}
    </AppFrame>
  );
}
