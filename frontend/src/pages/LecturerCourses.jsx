import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Plus, UserMinus, UserRound, Users } from 'lucide-react';
import api from '../services/api';
import AppFrame from '../components/AppFrame';
import FormField from '../components/FormField';
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncState';

const blankCourse = { code: '', name: '' };

export default function LecturerCourses() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [course, setCourse] = useState(null);
  const [form, setForm] = useState(blankCourse);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [removingStudentId, setRemovingStudentId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [courseNotice, setCourseNotice] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try {
      if (courseId) {
        const { data } = await api.get(`/courses/${courseId}`);
        setCourse(data.course);
      } else {
        const { data: courseResponse } = await api.get('/courses');
        setCourses(courseResponse.courses);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load courses.');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [courseId]);

  const createCourse = async (event) => {
    event.preventDefault(); setSaving(true); setError(''); setSuccess('');
    try {
      await api.post('/courses', form);
      setForm(blankCourse);
      setShowForm(false);
      setSuccess('Course created. Students can now add it from their Courses tab.');
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create course.');
    } finally { setSaving(false); }
  };

  const removeStudent = async (student) => {
    if (!window.confirm(`Remove ${student.name} (${student.identifier}) from ${course.code}? They will lose access to future attendance check-ins for this course.`)) return;
    setRemovingStudentId(student.id); setError(''); setCourseNotice('');
    try {
      const { data } = await api.delete(`/courses/${course.id}/students/${student.id}`);
      setCourse(data.course);
      setCourseNotice(`${student.name} was removed from ${course.code}.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to remove this student.');
    } finally { setRemovingStudentId(''); }
  };

  return (
    <AppFrame role="lecturer" title={courseId ? 'Course management' : 'My courses'}>
      {loading ? <LoadingState label="Loading courses..." />
        : error && !courses.length && !course ? <ErrorState message={error} onRetry={load} />
          : courseId && course ? (
            <div className="portal-page">
              {error && <p className="form-alert error" role="alert">{error}</p>}
              {courseNotice && <p className="form-alert success" role="status">{courseNotice}</p>}
              <div className="course-detail-card"><span className="course-symbol large"><BookOpen size={22} /></span><p className="section-label">{course.code}</p><h2 className="section-title">{course.name}</h2></div>
              <div className="info-card"><span>Enrolled students</span><strong><Users size={16} /> {course.enrolled}</strong></div>
              <section className="student-roster" aria-labelledby="student-roster-title">
                <div className="section-heading-row"><h2 className="section-title" id="student-roster-title">Enrolled students</h2></div>
                {course.students?.length ? course.students.map((student) => (
                  <article className="course-row student-roster-row" key={student.id}>
                    <span className="course-symbol"><UserRound size={18} /></span>
                    <span className="course-row-text"><strong>{student.name}</strong><small>Student ID: {student.identifier}</small></span>
                    <button
                      className="danger-button roster-remove-button"
                      type="button"
                      disabled={removingStudentId === student.id}
                      onClick={() => removeStudent(student)}
                      aria-label={`Remove ${student.name} from ${course.code}`}
                    >
                      <UserMinus size={15} /> {removingStudentId === student.id ? 'Removing...' : 'Remove'}
                    </button>
                  </article>
                )) : <EmptyState title="No students enrolled" message="Students who add this course will appear here." />}
              </section>
              <button className="primary-button action-button" onClick={() => navigate(`/lecturer/sessions/new?courseId=${course.id}`)}>Start attendance session</button>
              <button className="secondary-button full-button" onClick={() => navigate('/lecturer/records')}>View attendance records</button>
            </div>
          ) : (
            <div className={`portal-page lecturer-courses-page${showForm ? ' with-course-form' : ''}`}>
              {success && <p className="form-alert success" role="status">{success}</p>}
              {error && <p className="form-alert error" role="alert">{error}</p>}
              <div className="section-heading-row"><h2 className="section-title">Courses you teach</h2><button className="primary-button compact-button" onClick={() => { setShowForm(!showForm); setError(''); }}><Plus size={16} /> Add a course</button></div>
              {showForm && (
                <form className="course-create-card" onSubmit={createCourse}>
                  <h2 className="section-title">Add a course</h2>
                  <div className="course-form-grid">
                    <FormField label="Course code"><input required maxLength={20} value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} placeholder="CSC 310" /></FormField>
                    <FormField label="Course name"><input required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Introduction to AI" /></FormField>
                  </div>
                  <div className="button-grid"><button className="primary-button" disabled={saving}>{saving ? 'Saving...' : 'Create course'}</button><button type="button" className="secondary-button" onClick={() => { setShowForm(false); setForm(blankCourse); }}>Cancel</button></div>
                </form>
              )}
              {courses.length ? courses.map((item) => <button className="course-row course-card" key={item.id} onClick={() => navigate(`/lecturer/courses/${item.id}`)}>
                <span className="course-symbol"><BookOpen size={18} /></span><span className="course-row-text"><strong>{item.code}</strong><small>{item.name}</small><small>{item.enrolled} students</small></span><ArrowRight size={16} />
              </button>) : <EmptyState title="No courses yet" message="Add a course. Students can then find and add it in their course list." />}
            </div>
          )}
    </AppFrame>
  );
}
