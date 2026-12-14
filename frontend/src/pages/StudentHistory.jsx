import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import AppFrame from '../components/AppFrame';
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncState';

export default function StudentHistory() {
  const [filters, setFilters] = useState({ courseId: '', date: '' });
  const [courses, setCourses] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
      const [history, courseList] = await Promise.all([
        api.get('/attendance/history', { params }),
        api.get('/courses'),
      ]);
      setRecords(history.data.records); setCourses(courseList.data.courses);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load attendance history.');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filters.courseId, filters.date]);

  return (
    <AppFrame role="student" title="Attendance history">
      <div className="portal-page">
        <div className="stat-grid">
          <div className="stat-card"><strong>{records.length}</strong><span>Check-ins</span></div>
          <div className="stat-card"><strong>{records.length ? '100%' : '—'}</strong><span>Attendance rate</span></div>
        </div>
        <div className="filter-grid">
          <select aria-label="Filter by course" value={filters.courseId} onChange={(event) => setFilters({ ...filters, courseId: event.target.value })}>
            <option value="">All courses</option>{courses.map((course) => <option value={course.id} key={course.id}>{course.code} · {course.name}</option>)}
          </select>
          <input aria-label="Filter by date" type="date" value={filters.date} onChange={(event) => setFilters({ ...filters, date: event.target.value })} />
        </div>
        {loading ? <LoadingState label="Loading history..." />
          : error ? <ErrorState message={error} onRetry={load} />
            : records.length ? records.map((record) => (
              <article className="history-card" key={record.id}>
                <span className="record-icon"><CheckCircle2 size={18} /></span>
                <div className="history-main"><strong>{record.course?.code || 'Course'}</strong><span>{record.course?.name}</span><small>{new Date(record.submittedAt).toLocaleString()}</small></div>
                <span className={`status-pill ${record.status}`}>{record.status}</span>
              </article>
            )) : <EmptyState title="No attendance records" message="Submitted attendance will appear here." />}
      </div>
    </AppFrame>
  );
}
