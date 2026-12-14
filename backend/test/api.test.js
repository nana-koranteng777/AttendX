const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

async function request(method, path, token, body) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const payload = await response.json();
  return { response, payload };
}

test('student and lecturer workflows use authenticated API contracts', async () => {
  const unauthenticated = await request('GET', '/courses');
  assert.equal(unauthenticated.response.status, 401);

  const badLogin = await request('POST', '/auth/login', null, {
    email: 'ama.mensah@acity.edu.gh',
    password: 'wrong-password',
  });
  assert.equal(badLogin.response.status, 401);

  const studentLogin = await request('POST', '/auth/login', null, {
    email: 'ama.mensah@acity.edu.gh',
    password: 'Student1!',
  });
  assert.equal(studentLogin.response.status, 200);
  assert.equal(studentLogin.payload.user.role, 'student');
  const studentToken = studentLogin.payload.token;

  const courses = await request('GET', '/courses', studentToken);
  assert.equal(courses.response.status, 200);
  assert.equal(courses.payload.courses.length, 2);
  assert.ok(courses.payload.courses.every((course) => course.code !== 'CSC 303'));
  const unregisteredCourse = await request('GET', '/courses/csc-303', studentToken);
  assert.equal(unregisteredCourse.response.status, 404);

  const availableCourses = await request('GET', '/courses/available', studentToken);
  assert.equal(availableCourses.response.status, 200);
  assert.ok(availableCourses.payload.courses.some((course) => course.code === 'CSC 303'));
  const classrooms = await request('GET', '/courses/classrooms', studentToken);
  assert.ok(classrooms.payload.classrooms.includes('L12'));
  assert.ok(classrooms.payload.classrooms.includes('Computer Lab 2'));

  const active = await request('GET', '/attendance/sessions/active', studentToken);
  assert.equal(active.response.status, 200);
  assert.ok(active.payload.sessions.every((session) => session.id !== 'session-csc303-1'));

  const unregisteredLocation = await request('POST', '/attendance/sessions/session-csc303-1/verify-location', studentToken, {
    coordinates: { latitude: 5.7612, longitude: -0.2195 },
  });
  assert.equal(unregisteredLocation.response.status, 400);
  assert.match(unregisteredLocation.payload.message, /not enrolled/);

  const deniedSessionCreation = await request('POST', '/attendance/sessions', studentToken, {
    courseId: 'csc-301',
  });
  assert.equal(deniedSessionCreation.response.status, 403);

  const lecturerLogin = await request('POST', '/auth/login', null, {
    email: 'maya.asante@acity.edu.gh',
    password: 'Lecturer1!',
  });
  assert.equal(lecturerLogin.response.status, 200);
  const lecturerToken = lecturerLogin.payload.token;
  const initialLecturerCourses = await request('GET', '/courses', lecturerToken);
  assert.deepEqual(initialLecturerCourses.payload.courses.map(({ code, enrolled }) => [code, enrolled]), [
    ['CSC 303', 0],
    ['CSC 301', 1],
    ['CSC 305', 1],
  ]);

  const badStudentId = await request('POST', '/auth/register/student', null, {
    name: 'Invalid ID Student',
    identifier: 'ACU/123',
    email: 'invalid.id@acity.edu.gh',
    password: 'Test123!',
  });
  assert.equal(badStudentId.response.status, 400);
  assert.match(badStudentId.payload.message, /numbers only/);

  const numericStudent = await request('POST', '/auth/register/student', null, {
    name: 'Numeric ID Student',
    identifier: '10022300187',
    email: 'numeric.id@acity.edu.gh',
    password: 'Test123!',
  });
  assert.equal(numericStudent.response.status, 201);
  assert.equal(numericStudent.payload.user.identifier, '10022300187');

  const createdCourse = await request('POST', '/courses', lecturerToken, {
    code: 'CSC 399',
    name: 'Test Enrollment Course',
  });
  assert.equal(createdCourse.response.status, 201);
  assert.equal(createdCourse.payload.course.enrolled, 0);
  assert.equal(createdCourse.payload.course.room, undefined);
  assert.equal(createdCourse.payload.course.schedule, undefined);

  const studentAvailable = await request('GET', '/courses/available', studentToken);
  assert.ok(studentAvailable.payload.courses.some((course) => course.id === createdCourse.payload.course.id));
  const enrollment = await request('POST', `/courses/${createdCourse.payload.course.id}/enroll`, studentToken);
  assert.equal(enrollment.response.status, 201);
  assert.equal(enrollment.payload.course.enrolled, 1);
  const enrolledCourses = await request('GET', '/courses', studentToken);
  assert.ok(enrolledCourses.payload.courses.some((course) => course.id === createdCourse.payload.course.id));

  const duplicateEnrollment = await request('POST', `/courses/${createdCourse.payload.course.id}/enroll`, studentToken);
  assert.equal(duplicateEnrollment.response.status, 400);

  const lecturerCourse = await request('GET', `/courses/${createdCourse.payload.course.id}`, lecturerToken);
  assert.deepEqual(lecturerCourse.payload.course.students, [{
    id: 'student-1',
    name: 'Ama Mensah',
    identifier: '10022300186',
  }]);

  const studentRemoval = await request(
    'DELETE',
    `/courses/${createdCourse.payload.course.id}/students/student-1`,
    studentToken,
  );
  assert.equal(studentRemoval.response.status, 403);

  const otherLecturer = await request('POST', '/auth/register/lecturer', null, {
    name: 'Other Lecturer',
    identifier: 'ACU/LECT/0002',
    email: 'other.lecturer@acity.edu.gh',
    password: 'Other123!',
  });
  assert.equal(otherLecturer.response.status, 201);
  const otherLecturerRemoval = await request(
    'DELETE',
    `/courses/${createdCourse.payload.course.id}/students/student-1`,
    otherLecturer.payload.token,
  );
  assert.equal(otherLecturerRemoval.response.status, 404);

  const removedStudent = await request(
    'DELETE',
    `/courses/${createdCourse.payload.course.id}/students/student-1`,
    lecturerToken,
  );
  assert.equal(removedStudent.response.status, 200);
  assert.equal(removedStudent.payload.course.enrolled, 0);
  assert.deepEqual(removedStudent.payload.course.students, []);
  const coursesAfterRemoval = await request('GET', '/courses', studentToken);
  assert.ok(coursesAfterRemoval.payload.courses.every((item) => item.id !== createdCourse.payload.course.id));
  const availableAfterRemoval = await request('GET', '/courses/available', studentToken);
  assert.ok(availableAfterRemoval.payload.courses.some((item) => item.id === createdCourse.payload.course.id));

  const missingLecturerLocation = await request('POST', '/attendance/sessions', lecturerToken, {
    courseId: 'csc-301',
    room: 'Computer Lab 1',
    classTime: '11:00',
    attendanceWindowMinutes: 10,
    classDurationMinutes: 45,
    radiusMeters: 35,
  });
  assert.equal(missingLecturerLocation.response.status, 400);
  assert.match(missingLecturerLocation.payload.message, /Valid latitude and longitude/);

  const sessionLocation = { latitude: 5.762, longitude: -0.219 };
  const createdSession = await request('POST', '/attendance/sessions', lecturerToken, {
    courseId: 'csc-301',
    room: 'Computer Lab 1',
    classTime: '11:00',
    attendanceWindowMinutes: 10,
    classDurationMinutes: 45,
    radiusMeters: 35,
    coordinates: sessionLocation,
  });
  assert.equal(createdSession.response.status, 201);
  assert.equal(createdSession.payload.session.room, 'Computer Lab 1');
  assert.equal(createdSession.payload.session.classTime, '11:00');
  const sessionId = createdSession.payload.session.id;
  assert.equal(createdSession.payload.session.location, undefined);
  const activationTime = createdSession.payload.session.startedAt;
  const updatedSession = await request('PUT', `/attendance/sessions/${sessionId}`, lecturerToken, {
    room: 'L1',
    classTime: '12:00',
    attendanceWindowMinutes: 12,
    classDurationMinutes: 45,
    radiusMeters: 40,
  });
  assert.equal(updatedSession.response.status, 200);
  assert.equal(updatedSession.payload.session.room, 'L1');
  assert.equal(updatedSession.payload.session.classTime, '12:00');
  assert.equal(updatedSession.payload.session.startedAt, activationTime);
  const studentEdit = await request('PUT', `/attendance/sessions/${sessionId}`, studentToken, {
    room: 'L1',
    classTime: '12:00',
    attendanceWindowMinutes: 12,
    classDurationMinutes: 45,
    radiusMeters: 40,
  });
  assert.equal(studentEdit.response.status, 403);

  const studentSessions = await request('GET', '/attendance/sessions/active', studentToken);
  assert.ok(studentSessions.payload.sessions.some((session) => session.id === sessionId));
  assert.ok(studentSessions.payload.sessions.every((session) => session.id !== 'session-csc303-1'));
  assert.equal(studentSessions.payload.sessions.find((session) => session.id === sessionId).location, undefined);
  const otherStudentSessions = await request('GET', '/attendance/sessions/active', numericStudent.payload.token);
  assert.deepEqual(otherStudentSessions.payload.sessions, []);
  const otherStudentCheckIn = await request('POST', `/attendance/sessions/${sessionId}/submit`, numericStudent.payload.token, { coordinates: sessionLocation });
  assert.equal(otherStudentCheckIn.response.status, 400);
  assert.match(otherStudentCheckIn.payload.message, /not enrolled/);

  const location = await request('POST', `/attendance/sessions/${sessionId}/verify-location`, studentToken, { coordinates: sessionLocation });
  assert.equal(location.response.status, 200);
  assert.equal(location.payload.verified, true);
  const outsideRadius = await request('POST', `/attendance/sessions/${sessionId}/verify-location`, studentToken, {
    coordinates: { latitude: sessionLocation.latitude + 0.01, longitude: sessionLocation.longitude },
  });
  assert.equal(outsideRadius.response.status, 200);
  assert.equal(outsideRadius.payload.verified, false);
  assert.ok(outsideRadius.payload.distanceMeters > outsideRadius.payload.radiusMeters);
  const attendance = await request('POST', `/attendance/sessions/${sessionId}/submit`, studentToken, { coordinates: sessionLocation });
  assert.equal(attendance.response.status, 201);
  assert.equal(attendance.payload.attendance.status, 'present');
  const duplicate = await request('POST', `/attendance/sessions/${sessionId}/submit`, studentToken, { coordinates: sessionLocation });
  assert.equal(duplicate.response.status, 409);

  const history = await request('GET', '/attendance/history', studentToken);
  assert.equal(history.response.status, 200);
  assert.ok(history.payload.records.some((record) => record.id === attendance.payload.attendance.id));

  const lecturerSubmissions = await request('GET', `/attendance/sessions/${sessionId}/submissions`, lecturerToken);
  assert.equal(lecturerSubmissions.response.status, 200);
  assert.equal(lecturerSubmissions.payload.records.length, 1);

  const reportDate = attendance.payload.attendance.submittedAt.slice(0, 10);
  const report = await request(
    'GET',
    `/attendance/reports?courseId=csc-301&fromDate=${reportDate}&toDate=${reportDate}`,
    lecturerToken,
  );
  assert.equal(report.response.status, 200);
  assert.ok(report.payload.report.records.some((record) => record.id === attendance.payload.attendance.id));
  const invalidDateRange = await request(
    'GET',
    `/attendance/reports?fromDate=${reportDate}&toDate=2020-01-01`,
    lecturerToken,
  );
  assert.equal(invalidDateRange.response.status, 400);

  const closed = await request('POST', `/attendance/sessions/${sessionId}/close`, lecturerToken);
  assert.equal(closed.response.status, 200);
  assert.equal(closed.payload.session.status, 'closed');
  const editClosedSession = await request('PUT', `/attendance/sessions/${sessionId}`, lecturerToken, {
    room: 'L1',
    classTime: '12:00',
    attendanceWindowMinutes: 12,
    classDurationMinutes: 45,
    radiusMeters: 40,
  });
  assert.equal(editClosedSession.response.status, 400);

  const profile = await request('GET', '/auth/profile', studentToken);
  assert.equal(profile.response.status, 200);
  assert.equal(profile.payload.profile.password, undefined);

  const profileUpdate = await request('PUT', '/auth/profile', studentToken, { name: 'Ama K. Mensah' });
  assert.equal(profileUpdate.response.status, 200);
  assert.equal(profileUpdate.payload.user.name, 'Ama K. Mensah');

  const logout = await request('POST', '/auth/logout', studentToken);
  assert.equal(logout.response.status, 200);
  const expiredSession = await request('GET', '/auth/me', studentToken);
  assert.equal(expiredSession.response.status, 401);
});
