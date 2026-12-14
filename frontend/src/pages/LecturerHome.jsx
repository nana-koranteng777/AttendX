import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, ClipboardCheck, Plus } from 'lucide-react';
import api from '../services/api';
import AppFrame from '../components/AppFrame';
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncState';

export default function LecturerHome() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try {
      const [courseResult, sessionResult, recordResult] = await Promise.all([
        api.get('/courses'),
        api.get('/attendance/sessions/active'),
        api.get('/attendance/history'),
      ]);
      setCourses(courseResult.data.courses);
      setSessions(sessionResult.data.sessions);
      setRecords(recordResult.data.records);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load lecturer dashboard.');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  return (
    <AppFrame role="lecturer" title="Dashboard">
      {loading ? <LoadingState label="Loading your dashboard..." />
        : error ? <ErrorState message={error} onRetry={load} />
          : (
            <div className="portal-page lecturer-home-page">
              <div className="lecturer-banner">
                <p className="portal-eyebrow light">LECTURER OVERVIEW</p>
                <h2>Attendance at a glance</h2>
                <p>Manage your classes and keep track of check-ins.</p>
                <button className="primary-button hero-button" onClick={() => navigate('/lecturer/sessions/new')}><Plus size={17} /> Start attendance session</button>
              </div>
              <div className="stat-grid two">
                <div className="stat-card"><BookOpen size={16} /><strong>{courses.length}</strong><span>Courses</span></div>
                <div className="stat-card"><ClipboardCheck size={16} /><strong>{records.length}</strong><span>Check-ins</span></div>
              </div>
              <div className="section-heading-row"><h2 className="section-title">Active sessions</h2></div>
              {sessions.length ? sessions.map((session) => (
                <button className="course-row" key={session.id} onClick={() => navigate(`/lecturer/sessions/${session.id}`)}>
                  <span className="session-dot" />
                  <span className="course-row-text"><strong>{session.course.code}</strong><small>{session.course.name} · Room {session.room} · {session.classTime}</small></span><ArrowRight size={16} />
                </button>
              )) : <EmptyState title="No active session" message="Start a session when your class is ready to check in." />}
              <div className="section-heading-row"><h2 className="section-title">Your courses</h2><button className="inline-link" onClick={() => navigate('/lecturer/courses')}>View all <ArrowRight size={14} /></button></div>
              {courses.slice(0, 3).map((course) => (
                <button className="course-row" key={course.id} onClick={() => navigate(`/lecturer/courses/${course.id}`)}>
                  <span className="course-symbol"><BookOpen size={18} /></span><span className="course-row-text"><strong>{course.code}</strong><small>{course.name}</small></span><ArrowRight size={16} />
                </button>
              ))}
            </div>
          )}
    </AppFrame>
  );
}
