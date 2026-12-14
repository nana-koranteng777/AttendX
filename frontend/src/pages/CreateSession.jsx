import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import AppFrame from '../components/AppFrame';
import FormField from '../components/FormField';
import { ErrorState, LoadingState } from '../components/AsyncState';
import SplashScreen from '../components/SplashScreen';

const currentTime = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};

export default function CreateSession() {
  const navigate = useNavigate();
  const [search] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [form, setForm] = useState({
    courseId: search.get('courseId') || '',
    room: '',
    classTime: currentTime(),
    attendanceWindowMinutes: 10,
    classDurationMinutes: 60,
    radiusMeters: 35,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [locationStatus, setLocationStatus] = useState('');

  useEffect(() => {
    Promise.all([api.get('/courses'), api.get('/courses/classrooms')]).then(([courseResponse, classroomResponse]) => {
      setCourses(courseResponse.data.courses);
      setClassrooms(classroomResponse.data.classrooms);
      setForm((current) => ({
        ...current,
        courseId: courseResponse.data.courses.some((course) => course.id === current.courseId)
          ? current.courseId
          : courseResponse.data.courses[0]?.id || '',
      }));
    }).catch((requestError) => setError(requestError.response?.data?.message || 'Unable to load courses.'))
      .finally(() => setLoading(false));
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    if (!navigator.geolocation) {
      setError('Location services are unavailable in this browser.');
      return;
    }
    setSaving(true); setError(''); setLocationStatus('Requesting your current location...');
    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 0,
        });
      });
      setLocationStatus('Creating the attendance session...');
      const { data } = await api.post('/attendance/sessions', {
        ...form,
        attendanceWindowMinutes: Number(form.attendanceWindowMinutes),
        classDurationMinutes: Number(form.classDurationMinutes),
        radiusMeters: Number(form.radiusMeters),
        coordinates: {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracyMeters: position.coords.accuracy,
        },
      });
      navigate(`/lecturer/sessions/${data.session.id}`);
    } catch (requestError) {
      const locationError = typeof requestError.code === 'number'
        ? requestError.code === 1
          ? 'Location permission was denied. Allow location access in your browser and try again.'
          : 'Your location could not be determined. Check device location settings and retry.'
        : '';
      setError(locationError || requestError.response?.data?.message || 'Could not create session.');
      setLocationStatus('');
    } finally { setSaving(false); }
  };

  return (
    <AppFrame role="lecturer" title="Create session">
      {saving && <SplashScreen label="Creating session..." />}
      {loading ? <LoadingState label="Loading courses..." /> : (
        <form className="portal-page portal-form" onSubmit={submit}>
          <p className="muted-copy">Set the room and class time for this meeting. Timers begin when you activate the session.</p>
          <FormField label="Course"><select value={form.courseId} onChange={(event) => setForm({ ...form, courseId: event.target.value })}>{courses.map((course) => <option value={course.id} key={course.id}>{course.code} · {course.name}</option>)}</select></FormField>
          <FormField label="Classroom"><select required value={form.room} onChange={(event) => setForm({ ...form, room: event.target.value })}><option value="">Select a classroom</option>{classrooms.map((room) => <option value={room} key={room}>{room}</option>)}</select></FormField>
          <FormField label="Class time"><input type="time" required value={form.classTime} onChange={(event) => setForm({ ...form, classTime: event.target.value })} /></FormField>
          <FormField label="Present check-in window (minutes)"><input type="number" min="1" max="240" required value={form.attendanceWindowMinutes} onChange={(event) => setForm({ ...form, attendanceWindowMinutes: event.target.value })} /></FormField>
          <FormField label="Class duration (minutes)"><input type="number" min="1" max="480" required value={form.classDurationMinutes} onChange={(event) => setForm({ ...form, classDurationMinutes: event.target.value })} /></FormField>
          <FormField label="Permitted session radius (metres)"><input type="number" min="5" max="500" required value={form.radiusMeters} onChange={(event) => setForm({ ...form, radiusMeters: event.target.value })} /></FormField>
          <p className="demo-note">Students checking in during the present window are marked present; later check-ins are marked late until the class ends. Starting the session requests your location once.</p>
          {error && <p className="form-alert error" role="alert">{error}</p>}
          {locationStatus && <p className="form-alert" role="status">{locationStatus}</p>}
          <button className="primary-button" disabled={saving || !courses.length}>{saving ? locationStatus.startsWith('Creating') ? 'Creating session...' : 'Getting location...' : 'Start attendance session'}</button>
          {!courses.length && <ErrorState message="There are no courses assigned to your account." />}
        </form>
      )}
    </AppFrame>
  );
}
