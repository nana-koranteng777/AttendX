import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import AppFrame from '../components/AppFrame';
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncState';

export default function LecturerRecords() {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [courses, setCourses] = useState([]);
  const [filters, setFilters] = useState({ courseId: '', status: '', date: '' });
  const [search, setSearch] = useState('');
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
      setError(requestError.response?.data?.message || 'Unable to load attendance records.');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filters.courseId, filters.status, filters.date]);
  const visibleRecords = records.filter((record) => `${record.studentName} ${record.studentIdentifier} ${record.course?.code}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <AppFrame role="lecturer" title="Attendance records">
      <div className="portal-page">
        <div className="filter-grid">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search students" aria-label="Search students" />
          <select aria-label="Filter by course" value={filters.courseId} onChange={(event) => setFilters({ ...filters, courseId: event.target.value })}><option value="">All courses</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.code} · {course.name}</option>)}</select>
          <select aria-label="Filter by attendance status" value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}><option value="">All statuses</option><option value="present">Present</option><option value="late">Late</option><option value="absent">Absent</option></select>
          <input aria-label="Filter by date" type="date" value={filters.date} onChange={(event) => setFilters({ ...filters, date: event.target.value })} />
        </div>
        {loading ? <LoadingState label="Loading records..." />
          : error ? <ErrorState message={error} onRetry={load} />
            : visibleRecords.length ? visibleRecords.map((record) => (
              <button className="history-card record-button" key={record.id} onClick={() => navigate(`/lecturer/students/${record.studentId}`)}>
                <span className="record-icon"><CheckCircle2 size={18} /></span><span className="history-main"><strong>{record.studentName}</strong><span>{record.studentIdentifier} · {record.course?.code}</span><small>{new Date(record.submittedAt).toLocaleString()}</small></span><span className={`status-pill ${record.status}`}>{record.status}</span>
              </button>
            )) : <EmptyState title="No matching records" message="Try adjusting the selected filters." />}
      </div>
    </AppFrame>
  );
}
