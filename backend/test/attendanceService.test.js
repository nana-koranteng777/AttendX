const assert = require('node:assert/strict');
const test = require('node:test');
const courses = require('../src/data/courses');
const { sessions, submissions } = require('../src/data/attendance');
const users = require('../src/data/users');
const courseService = require('../src/services/courseService');
const attendanceService = require('../src/services/attendanceService');

test('course meetings use session-specific details and classify check-ins by their timers', () => {
  const lecturer = { id: 'lecturer-1', role: 'lecturer', name: 'Dr. Maya Asante' };
  const student = {
    id: 'student-1',
    role: 'student',
    name: 'Ama Mensah',
    identifier: '10022300186',
  };
  const absentStudent = {
    id: 'student-absent-test',
    role: 'student',
    name: 'Absent Student',
    identifier: '10022300999',
  };
  const course = courseService.createCourse(lecturer, {
    code: `TEST${Date.now()}`,
    name: 'Session timing test',
    room: 'B204',
    schedule: 'Monday, 10:00 AM',
  });
  const internalCourse = courses.find((item) => item.id === course.id);
  const createdSessions = [];
  const createdSubmissions = [];
  internalCourse.studentIds.push(student.id);
  internalCourse.studentIds.push(absentStudent.id);
  users.push(absentStudent);

  try {
    assert.equal(course.room, undefined);
    assert.equal(course.schedule, undefined);

    const makeSession = (attendanceWindowMinutes) => {
      const session = attendanceService.createSession(lecturer, {
        courseId: course.id,
        room: 'L1',
        classTime: '10:00',
        attendanceWindowMinutes,
        classDurationMinutes: 60,
        radiusMeters: 35,
        coordinates: { latitude: 5.7612, longitude: -0.2195 },
      });
      createdSessions.push(session.id);
      return sessions.find((item) => item.id === session.id);
    };

    const onTimeSession = makeSession(10);
    onTimeSession.startedAt = new Date(Date.now() - 5 * 60000).toISOString();
    assert.throws(() => attendanceService.updateSession(
      { id: 'another-lecturer', role: 'lecturer' },
      onTimeSession.id,
      {},
    ), /Only active sessions can be edited/);
    const onTime = attendanceService.submitAttendance(
      student,
      onTimeSession.id,
      { latitude: 5.7612, longitude: -0.2195 },
    );
    createdSubmissions.push(onTime.id);
    assert.equal(onTime.status, 'present');

    attendanceService.closeSession(lecturer, onTimeSession.id);
    const lateSession = makeSession(10);
    lateSession.startedAt = new Date(Date.now() - 15 * 60000).toISOString();
    const late = attendanceService.submitAttendance(
      student,
      lateSession.id,
      { latitude: 5.7612, longitude: -0.2195 },
    );
    createdSubmissions.push(late.id);
    assert.equal(late.status, 'late');

    const reportDates = [onTimeSession.startedAt.slice(0, 10), lateSession.startedAt.slice(0, 10)].sort();
    const report = attendanceService.generateReport(lecturer, {
      courseId: course.id,
      fromDate: reportDates[0],
      toDate: reportDates[1],
    });
    assert.equal(report.rows.length, 2);
    const studentReport = report.rows.find((row) => row.studentId === student.id);
    const absentReport = report.rows.find((row) => row.studentId === absentStudent.id);
    assert.equal(report.rows.filter((row) => row.studentName === student.name).length, 1);
    assert.equal(studentReport.sessionsAttended, 2);
    assert.equal(studentReport.totalSessions, 2);
    assert.equal(studentReport.attendancePercentage, 100);
    assert.equal(studentReport.present, 1);
    assert.equal(studentReport.late, 1);
    assert.equal(absentReport.sessionsAttended, 0);
    assert.equal(absentReport.absent, 2);
    assert.equal(absentReport.attendancePercentage, 0);

    lateSession.startedAt = new Date(Date.now() - 61 * 60000).toISOString();
    assert.equal(attendanceService.getActiveSessions(student).some((item) => item.id === lateSession.id), false);
    assert.throws(() => attendanceService.verifyStudentLocation(
      student,
      lateSession.id,
      { latitude: 5.7612, longitude: -0.2195 },
    ), /closed or expired/);
    attendanceService.closeSession(lecturer, lateSession.id);
    assert.throws(() => attendanceService.createSession(lecturer, {
      courseId: course.id,
      room: 'L1',
      classTime: '10:00',
      attendanceWindowMinutes: 20,
      classDurationMinutes: 10,
      radiusMeters: 35,
      coordinates: { latitude: 5.7612, longitude: -0.2195 },
    }), /cannot be longer than the class/);
  } finally {
    for (const id of createdSubmissions) {
      submissions.splice(submissions.findIndex((item) => item.id === id), 1);
    }
    for (const id of createdSessions) {
      sessions.splice(sessions.findIndex((item) => item.id === id), 1);
    }
    courses.splice(courses.findIndex((item) => item.id === course.id), 1);
    users.splice(users.findIndex((item) => item.id === absentStudent.id), 1);
  }
});
