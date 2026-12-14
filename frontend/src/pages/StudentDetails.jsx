import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import AppFrame from '../components/AppFrame';
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncState';

export default function StudentDetails() {
  const { studentId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try {
      const result = await api.get(`/attendance/students/${studentId}`);
      setData(result.data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load student attendance.');
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [studentId]);

  return (
    <AppFrame role="lecturer" title="Student details">
      {loading ? <LoadingState label="Loading student details..." />
        : error ? <ErrorState message={error} onRetry={load} />
          : data.records.length ? <div className="portal-page"><div className="stat-card wide-stat"><strong>{data.totalPresent}</strong><span>Attendance submissions</span></div>{data.records.map((record) => <article className="history-card" key={record.id}><span className="history-main"><strong>{record.course?.code}</strong><span>{record.course?.name}</span><small>{new Date(record.submittedAt).toLocaleString()}</small></span><span className="status-pill">{record.status}</span></article>)}</div>
            : <EmptyState title="No attendance history" message="There are no submitted records for this student." />}
    </AppFrame>
  );
}
