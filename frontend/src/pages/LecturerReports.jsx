import { useEffect, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import api from '../services/api';
import AppFrame from '../components/AppFrame';
import FormField from '../components/FormField';
import { ErrorState, LoadingState } from '../components/AsyncState';

export default function LecturerReports() {
  const [report, setReport] = useState(null);
  const [courses, setCourses] = useState([]);
  const [filters, setFilters] = useState({ courseId: '', fromDate: '', toDate: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
      const [reportResponse, courseResponse] = await Promise.all([
        api.get('/attendance/reports', { params }),
        api.get('/courses'),
      ]);
      setReport(reportResponse.data.report); setCourses(courseResponse.data.courses);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to generate report.');
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [filters.courseId, filters.fromDate, filters.toDate]);

  const exportCsv = () => {
    if (!report) return;
    const columns = ['Student', 'Student ID', 'Course Code', 'Course Name', 'Sessions Attended', 'Total Sessions', 'Present', 'Late', 'Absent', 'Attendance %'];
    const rows = report.rows.map((row) => [
      row.studentName,
      row.studentIdentifier,
      row.course.code,
      row.course.name,
      row.sessionsAttended,
      row.totalSessions,
      row.present,
      row.late,
      row.absent,
      row.attendancePercentage,
    ]);
    const csv = [columns, ...rows].map((row) => row.map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url; anchor.download = 'attendx-attendance-report.csv'; anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppFrame role="lecturer" title="Reports">
      <div className="portal-page">
        <p className="muted-copy">Generate an attendance summary for a course and date range. Choose the same start and end date for a one-day report. Late check-ins count as attended.</p>
        <FormField label="Course" htmlFor="report-course"><select id="report-course" value={filters.courseId} onChange={(event) => setFilters({ ...filters, courseId: event.target.value })}><option value="">All courses</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.code} · {course.name}</option>)}</select></FormField>
        <FormField label="From date" htmlFor="report-from-date"><input id="report-from-date" type="date" max={filters.toDate || undefined} value={filters.fromDate} onChange={(event) => setFilters({ ...filters, fromDate: event.target.value })} /></FormField>
        <FormField label="To date" htmlFor="report-to-date"><input id="report-to-date" type="date" min={filters.fromDate || undefined} value={filters.toDate} onChange={(event) => setFilters({ ...filters, toDate: event.target.value })} /></FormField>
        {loading ? <LoadingState label="Generating report..." />
          : error ? <ErrorState message={error} onRetry={load} />
            : report && <div className="report-card"><span className="course-symbol large"><FileText size={22} /></span><p className="section-label">ATTENDANCE SUMMARY</p><h2>{report.totalStudents} students · {report.totalSessions} sessions</h2><div className="report-metrics"><span><strong>{report.present}</strong> Present check-ins</span><span><strong>{report.late}</strong> Late check-ins</span></div><p className="demo-note">CSV includes one row per student per course, with attendance percentage.</p><p className="demo-note">Period: {filters.fromDate || 'Any date'} to {filters.toDate || 'Any date'}</p><p className="demo-note">Generated {new Date(report.generatedAt).toLocaleString()}</p><button className="primary-button action-button" onClick={exportCsv}><Download size={17} /> Download CSV report</button></div>}
      </div>
    </AppFrame>
  );
}
