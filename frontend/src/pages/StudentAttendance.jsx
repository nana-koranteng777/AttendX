import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, LocateFixed, MapPin, RefreshCw } from 'lucide-react';
import api from '../services/api';
import AppFrame from '../components/AppFrame';
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncState';
import SplashScreen from '../components/SplashScreen';

export default function StudentAttendance() {
  const [searchParams] = useSearchParams();
  const requestedSessionId = searchParams.get('sessionId') || '';
  const [sessions, setSessions] = useState([]);
  const [selectedId, setSelectedId] = useState(requestedSessionId);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [attendanceStatus, setAttendanceStatus] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try {
      const { data } = await api.get('/attendance/sessions/active');
      setSessions(data.sessions);
      setSelectedId((id) => data.sessions.some((session) => session.id === requestedSessionId)
        ? requestedSessionId
        : data.sessions.some((session) => session.id === id) ? id : data.sessions[0]?.id || '');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load active sessions.');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const checkIn = () => {
    if (!navigator.geolocation) {
      setError('Location services are unavailable in this browser.');
      return;
    }
    setError(''); setMessage('Requesting a one-time location check...'); setSubmitting(true);
    navigator.geolocation.getCurrentPosition(async (position) => {
      const coordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracyMeters: position.coords.accuracy,
      };
      try {
        setMessage('Verifying your location against the lecturer’s session point...');
        const verified = await api.post(`/attendance/sessions/${selectedId}/verify-location`, { coordinates });
        if (!verified.data.verified) throw new Error(`You are ${verified.data.distanceMeters} m away. Move within ${verified.data.radiusMeters} m of the classroom.`);
        const { data } = await api.post(`/attendance/sessions/${selectedId}/submit`, { coordinates });
        setSuccess(true);
        setAttendanceStatus(data.attendance.status);
        setMessage(`Attendance marked ${data.attendance.status} at ${new Date(data.attendance.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`);
      } catch (requestError) {
        setSuccess(false);
        setAttendanceStatus('');
        setError(requestError.response?.data?.message || requestError.message || 'Attendance could not be submitted.');
      } finally { setSubmitting(false); }
    }, (geoError) => {
      setSubmitting(false); setMessage('');
      setError(geoError.code === geoError.PERMISSION_DENIED
        ? 'Location permission was denied. Allow location access in your browser and try again.'
        : 'Your location could not be determined. Check device location settings and retry.');
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  };

  const selected = sessions.find((session) => session.id === selectedId);

  return (
    <AppFrame role="student" title="Check in to class">
      {submitting && <SplashScreen label="Checking your location..." />}
      {loading ? <LoadingState label="Checking active attendance sessions..." />
        : error && !sessions.length ? <ErrorState message={error} onRetry={load} />
          : !sessions.length ? <EmptyState title="No active sessions" message="Your lecturer has not opened attendance yet." />
            : (
              <div className="portal-page">
                <div className="section-heading-row">
                  <p className="muted-copy">Choose your current class. Location is requested only when you submit attendance.</p>
                  <button className="icon-button" type="button" onClick={load} disabled={loading} aria-label="Refresh active sessions"><RefreshCw size={17} /></button>
                </div>
                <label className="field-label" htmlFor="active-session">Active attendance session</label>
                <select id="active-session" value={selectedId} onChange={(event) => { setSelectedId(event.target.value); setError(''); setMessage(''); setSuccess(false); setAttendanceStatus(''); }}>
                  {sessions.map((session) => <option value={session.id} key={session.id}>{session.course.code} · {session.course.name}</option>)}
                </select>
                {selected && (
                  <article className="attendance-session-card">
                    <span className="session-status"><span /> {selected.lateCheckIn ? 'Late check-in open' : 'Present check-in open'}</span>
                    <h2>{selected.course.code}</h2>
                    <p>{selected.course.name}</p>
                    <div className="session-meta"><span><MapPin size={15} /> Room {selected.room}</span><span>Class at {selected.classTime}</span></div>
                    <div className="session-meta"><span>Present window</span><span>{selected.attendanceWindowMinutes} min</span></div>
                    <div className="session-meta"><span>Class duration</span><span>{selected.classDurationMinutes} min</span></div>
                    <p className="demo-note">Check in within the present window to be marked present. Check-ins after that are marked late until the class ends.</p>
                    <div className="radius-note"><LocateFixed size={16} /> You must be within {selected.radiusMeters} m of the lecturer’s session location.</div>
                  </article>
                )}
                {error && <p className="form-alert error" role="alert">{error}</p>}
                {message && <p className={`form-alert ${success ? 'success' : ''}`} role="status">{message}</p>}
                {success ? <div className="success-panel"><CheckCircle2 size={36} /><h2>Attendance marked {attendanceStatus}</h2><p>{message}</p></div>
                  : <button className="primary-button" disabled={submitting || !selectedId} onClick={checkIn}>{submitting ? 'Verifying location...' : 'Request location and check in'}</button>}
                <p className="location-disclaimer">One-time browser GPS check for demonstration. Client-side location can be spoofed and is not security-proof.</p>
              </div>
            )}
    </AppFrame>
  );
}
