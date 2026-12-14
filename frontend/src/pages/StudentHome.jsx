import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Clock3, MapPin, RefreshCw } from 'lucide-react';
import api from '../services/api';
import AppFrame from '../components/AppFrame';
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncState';

export default function StudentHome() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [courseResponse, sessionResponse, historyResponse] = await Promise.all([
        api.get('/courses'),
        api.get('/attendance/sessions/active'),
        api.get('/attendance/history'),
      ]);
      setData({
        courses: courseResponse.data.courses,
        sessions: sessionResponse.data.sessions,
        records: historyResponse.data.records,
      });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load your dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <AppFrame role="student" title="Home">
      {loading ? <LoadingState label="Loading your attendance..." />
        : error ? <ErrorState message={error} onRetry={load} />
          : (
            <div className="portal-page student-home-page">
              <article className="dashboard-hero">
                <div className="dashboard-icon"><MapPin size={20} /></div>
                <p className="portal-eyebrow light">ATTENDANCE CHECK-IN</p>
                <h2>{data.sessions.length ? 'Class is in session' : 'Ready for your next class?'}</h2>
                <p>{data.sessions.length ? 'Your lecturer has started attendance for a course you take.' : 'Active attendance sessions for your courses will appear here.'}</p>
                {data.sessions[0] && (
                  <div className="session-preview">
                    <strong>{data.sessions[0].course?.code} · {data.sessions[0].course?.name}</strong>
                    <span><Clock3 size={14} /> Room {data.sessions[0].room} · Present for {data.sessions[0].attendanceWindowMinutes} min</span>
                  </div>
                )}
                <button className="primary-button hero-button" disabled={!data.sessions.length} onClick={() => navigate(`/student/attendance?sessionId=${data.sessions[0].id}`)}>
                  {data.sessions.length ? `Check in to ${data.sessions[0].course.code}` : 'No active session'}
                </button>
                <p className="location-disclaimer">Location is checked only when you submit. This GPS demo is not spoof-resistant.</p>
              </article>
              <div className="student-home-details">
                <div className="stat-grid">
                  <div className="stat-card"><BookOpen size={17} /><strong>{data.courses.length}</strong><span>Courses</span></div>
                  <div className="stat-card"><CheckCircle2 size={17} /><strong>{data.records.length}</strong><span>Check-ins</span></div>
                </div>
                <section className="student-active-sessions">
                  <div className="section-heading-row">
                    <h2 className="section-title">Active sessions</h2>
                    <button className="inline-link" type="button" onClick={load} aria-label="Refresh active sessions" title="Refresh active sessions">
                      <RefreshCw size={14} /> Refresh
                    </button>
                  </div>
                  {data.sessions.length ? data.sessions.map((session) => (
                    <button className="course-row" key={session.id} onClick={() => navigate(`/student/attendance?sessionId=${session.id}`)}>
                      <span className="session-dot" />
                      <span className="course-row-text"><strong>{session.course.code}</strong><small>{session.course.name} · Room {session.room} · {session.classTime}</small></span>
                      <ArrowRight size={16} />
                    </button>
                  )) : <EmptyState title="No active sessions" message="Your lecturers’ active attendance sessions will appear here." />}
                </section>
                <section className="student-course-summary">
                  <div className="section-heading-row"><h2 className="section-title">My courses</h2><button className="inline-link" onClick={() => navigate('/student/courses')}>View all <ArrowRight size={14} /></button></div>
                  {data.courses.length ? data.courses.slice(0, 3).map((course) => (
                    <button className="course-row student-course-row" key={course.id} onClick={() => navigate(`/student/courses/${course.id}`)}>
                      <span className="course-symbol"><BookOpen size={18} /></span>
                      <span className="course-row-text"><strong>{course.code}</strong><small>{course.name}</small></span>
                      <ArrowRight size={16} />
                    </button>
                  )) : <EmptyState title="No courses yet" message="Registered courses will appear here." />}
                </section>
              </div>
            </div>
          )}
    </AppFrame>
  );
}
