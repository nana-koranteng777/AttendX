import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Plus } from 'lucide-react';
import api from '../services/api';
import AppFrame from '../components/AppFrame';
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncState';

export default function StudentCourses() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [available, setAvailable] = useState([]);
  const [selected, setSelected] = useState(null);
  const [activeSession, setActiveSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enrolling, setEnrolling] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try {
      if (courseId) {
        const [courseResponse, sessionsResponse] = await Promise.all([
          api.get(`/courses/${courseId}`),
          api.get('/attendance/sessions/active'),
        ]);
        setSelected(courseResponse.data.course);
        setActiveSession(sessionsResponse.data.sessions.find((session) => session.course.id === courseId) || null);
      } else {
        const [registered, options] = await Promise.all([
          api.get('/courses'),
          api.get('/courses/available'),
        ]);
        setCourses(registered.data.courses);
        setAvailable(options.data.courses);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load course information.');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [courseId]);

  const enroll = async (id) => {
    setEnrolling(id); setError('');
    try {
      await api.post(`/courses/${id}/enroll`);
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to add this course.');
    } finally { setEnrolling(''); }
  };

  return (
    <AppFrame role="student" title={courseId ? 'Course details' : 'My courses'}>
      {loading ? <LoadingState label="Loading courses..." />
        : error && (!courses.length && !available.length && !selected) ? <ErrorState message={error} onRetry={load} />
          : courseId && selected ? (
            <div className="portal-page">
              <div className="course-detail-card">
                <span className="course-symbol large"><BookOpen size={22} /></span>
                <p className="section-label">{selected.code}</p>
                <h2 className="section-title">{selected.name}</h2>
                <p className="muted-copy">{selected.lecturer}</p>
              </div>
              <div className="info-card"><span>Class size</span><strong>{selected.enrolled} students</strong></div>
              {activeSession
                ? <button className="primary-button action-button" onClick={() => navigate(`/student/attendance?sessionId=${activeSession.id}`)}>Check in to this class</button>
                : <EmptyState title="No active attendance" message="Your lecturer has not opened a check-in session for this course." />}
              <button className="secondary-button full-button" onClick={() => navigate('/student/history')}>View attendance history</button>
            </div>
          ) : (
            <div className="portal-page">
              {error && <p className="form-alert error" role="alert">{error}</p>}
              <div className="section-heading-row"><h2 className="section-title">Courses I’m taking</h2></div>
              {courses.length ? courses.map((course) => (
                <button className="course-row course-card" key={course.id} onClick={() => navigate(`/student/courses/${course.id}`)}>
                  <span className="course-symbol"><BookOpen size={18} /></span>
                  <span className="course-row-text"><strong>{course.code}</strong><small>{course.name}</small><small>{course.enrolled} students</small></span>
                  <ArrowRight size={16} />
                </button>
              )) : <EmptyState title="No courses yet" message="Choose an available course below to add it to your list." />}
              <div className="section-heading-row"><h2 className="section-title">Available courses</h2></div>
              {available.length ? available.map((course) => (
                <article className="course-row course-card available-course" key={course.id}>
                  <span className="course-symbol"><BookOpen size={18} /></span>
                  <span className="course-row-text"><strong>{course.code}</strong><small>{course.name}</small><small>{course.lecturer}</small></span>
                  <button className="add-course-button" disabled={enrolling === course.id} onClick={() => enroll(course.id)} aria-label={`Add ${course.code}`}>
                    {enrolling === course.id ? '...' : <><Plus size={16} /> Add</>}
                  </button>
                </article>
              )) : <EmptyState title="You’re up to date" message="All courses currently available are already on your list." />}
            </div>
          )}
    </AppFrame>
  );
}
