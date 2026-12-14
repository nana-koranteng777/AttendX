const { randomUUID } = require('crypto');
const courses = require('../data/courses');
const users = require('../data/users');
const { sessions, submissions } = require('../data/attendance');
const { classroomNames } = require('./courseService');
const { validateCoordinates, validateLocationAccuracy, verifyLocation } = require('./locationService');

function sessionIsActive(session) {
  if (session.status !== 'active') return false;
  const ageMinutes = (Date.now() - new Date(session.startedAt).getTime()) / 60000;
  return ageMinutes < (session.classDurationMinutes || session.durationMinutes);
}

function getActiveSessions(user) {
  return sessions
    .filter((session) => sessionIsActive(session))
    .filter((session) => user.role !== 'lecturer' || session.lecturerId === user.id)
    .filter((session) => {
      if (user.role !== 'student') return true;
      const course = courses.find((item) => item.id === session.courseId);
      return (course?.studentIds || []).includes(user.id);
    })
    .map((session) => ({
      ...session,
      course: courses.find((course) => course.id === session.courseId),
    }))
    .map(({ course, location, ...session }) => ({
      ...session,
      lateCheckIn: (Date.now() - new Date(session.startedAt).getTime()) / 60000 > session.attendanceWindowMinutes,
      course: course ? {
        id: course.id,
        code: course.code,
        name: course.name,
        lecturer: course.lecturer,
      } : null,
    }));
}

function validateSessionSettings(payload) {
  const room = String(payload.room || '').trim();
  if (!classroomNames.includes(room)) throw new Error('Select a classroom from the available classrooms');
  const classTime = String(payload.classTime || '').trim();
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(classTime)) {
    throw new Error('Enter a valid class time');
  }
  const attendanceWindowMinutes = Number(payload.attendanceWindowMinutes);
  if (!Number.isInteger(attendanceWindowMinutes) || attendanceWindowMinutes < 1 || attendanceWindowMinutes > 240) {
    throw new Error('Attendance check-in window must be between 1 and 240 minutes');
  }
  const classDurationMinutes = Number(payload.classDurationMinutes);
  if (!Number.isInteger(classDurationMinutes) || classDurationMinutes < 1 || classDurationMinutes > 480) {
    throw new Error('Class duration must be between 1 and 480 minutes');
  }
  if (attendanceWindowMinutes > classDurationMinutes) {
    throw new Error('Attendance check-in window cannot be longer than the class');
  }
  const radiusMeters = Number(payload.radiusMeters || 35);
  if (!Number.isFinite(radiusMeters) || radiusMeters < 5 || radiusMeters > 500) {
    throw new Error('Attendance radius must be between 5 and 500 metres');
  }
  return { room, classTime, attendanceWindowMinutes, classDurationMinutes, radiusMeters };
}

function createSession(user, payload) {
  const course = courses.find((item) => item.id === payload.courseId && item.lecturerId === user.id);
  if (!course) throw new Error('Choose a course assigned to your account');
  if (sessions.some((session) => session.courseId === course.id && sessionIsActive(session))) {
    throw new Error('An active attendance session already exists for this course');
  }
  const settings = validateSessionSettings(payload);
  validateLocationAccuracy(payload.coordinates);
  const location = validateCoordinates(payload.coordinates);
  const session = {
    id: randomUUID(),
    courseId: course.id,
    lecturerId: user.id,
    status: 'active',
    startedAt: new Date().toISOString(),
    ...settings,
    location,
  };
  sessions.push(session);
  const { location: sessionLocation, ...publicSession } = session;
  return { ...publicSession, course: { id: course.id, code: course.code, name: course.name } };
}

function updateSession(user, sessionId, payload) {
  const session = sessions.find((item) => item.id === sessionId && item.lecturerId === user.id);
  if (!session || !sessionIsActive(session)) throw new Error('Only active sessions can be edited');
  const settings = validateSessionSettings(payload);
  const elapsedMinutes = (Date.now() - new Date(session.startedAt).getTime()) / 60000;
  if (settings.classDurationMinutes <= elapsedMinutes) {
    throw new Error('Class duration must be longer than the time already elapsed');
  }
  Object.assign(session, settings);
  const course = courses.find((item) => item.id === session.courseId);
  const { location, ...publicSession } = session;
  return {
    ...publicSession,
    course: course ? { id: course.id, code: course.code, name: course.name } : null,
  };
}

function verifyStudentLocation(user, sessionId, coordinates) {
  if (user.role !== 'student') throw new Error('Only students can verify attendance location');
  const session = sessions.find((item) => item.id === sessionId);
  if (!session) throw new Error('Attendance session not found');
  if (!sessionIsActive(session)) throw new Error('This attendance session is closed or expired');
  const course = courses.find((item) => item.id === session.courseId);
  if (!course || !(course.studentIds || []).includes(user.id)) {
    throw new Error('You are not enrolled in this course');
  }
  if (!session.location) throw new Error('The lecturer location is unavailable for this session');
  const location = verifyLocation(coordinates, session.location, session.radiusMeters);
  return { ...location, sessionId, courseId: course.id, studentId: user.id };
}

function submitAttendance(user, sessionId, coordinates) {
  if (user.role !== 'student') throw new Error('Only students can submit attendance');
  const duplicate = submissions.find((item) => item.sessionId === sessionId && item.studentId === user.id);
  if (duplicate) throw new Error('Attendance has already been submitted for this session');
  const location = verifyStudentLocation(user, sessionId, coordinates);
  if (!location.verified) throw new Error(`You are outside the attendance radius (${location.distanceMeters} m away)`);
  const course = courses.find((item) => item.id === location.courseId);
  const session = sessions.find((item) => item.id === sessionId);
  const submittedAt = new Date();
  const submission = {
    id: randomUUID(),
    sessionId,
    courseId: course.id,
    studentId: user.id,
    studentName: user.name,
    studentIdentifier: user.identifier,
    submittedAt: submittedAt.toISOString(),
    distanceMeters: location.distanceMeters,
    status: submittedAt.getTime() - new Date(session.startedAt).getTime()
      <= session.attendanceWindowMinutes * 60000 ? 'present' : 'late',
  };
  submissions.push(submission);
  return submission;
}

function closeSession(user, sessionId) {
  const session = sessions.find((item) => item.id === sessionId && item.lecturerId === user.id);
  if (!session) throw new Error('Attendance session not found');
  if (session.status !== 'active') throw new Error('Attendance session is already closed');
  session.status = 'closed';
  session.closedAt = new Date().toISOString();
  return session;
}

function validateDateRange(filters) {
  for (const field of ['fromDate', 'toDate']) {
    const date = filters[field];
    if (date === undefined || date === '') continue;
    const timestamp = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
      ? Date.parse(`${date}T00:00:00.000Z`)
      : Number.NaN;
    if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== date) {
      throw new Error(`Enter a valid ${field === 'fromDate' ? 'start' : 'end'} date`);
    }
  }
  if (filters.fromDate && filters.toDate && filters.fromDate > filters.toDate) {
    throw new Error('Start date must be on or before end date');
  }
}

function getHistory(user, filters = {}) {
  validateDateRange(filters);
  return submissions
    .filter((record) => user.role === 'lecturer' || record.studentId === user.id)
    .filter((record) => !filters.courseId || record.courseId === filters.courseId)
    .filter((record) => !filters.status || record.status === filters.status)
    .filter((record) => !filters.date || record.submittedAt.startsWith(filters.date))
    .filter((record) => !filters.fromDate || record.submittedAt.slice(0, 10) >= filters.fromDate)
    .filter((record) => !filters.toDate || record.submittedAt.slice(0, 10) <= filters.toDate)
    .filter((record) => !filters.search || `${record.studentName} ${record.studentIdentifier}`.toLowerCase().includes(filters.search.toLowerCase()))
    .map((record) => ({
      ...record,
      course: courses.find((course) => course.id === record.courseId),
    }))
    .map(({ course, ...record }) => ({
      ...record,
      course: course ? { code: course.code, name: course.name } : null,
    }))
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
}

function getSubmissions(user, sessionId, filters = {}) {
  const session = sessions.find((item) => item.id === sessionId && item.lecturerId === user.id);
  if (!session) throw new Error('Attendance session not found');
  return submissions
    .filter((record) => record.sessionId === sessionId)
    .filter((record) => !filters.search || `${record.studentName} ${record.studentIdentifier}`.toLowerCase().includes(filters.search.toLowerCase()))
    .filter((record) => !filters.status || record.status === filters.status);
}

function getStudentAttendance(user, studentId) {
  if (user.role !== 'lecturer') throw new Error('Lecturer account required');
  const matching = submissions.filter((record) => record.studentId === studentId);
  return {
    studentId,
    records: matching.map((record) => ({
      ...record,
      course: courses.find((course) => course.id === record.courseId),
    })),
    totalPresent: matching.filter((record) => record.status === 'present').length,
    totalLate: matching.filter((record) => record.status === 'late').length,
  };
}

function generateReport(user, filters = {}) {
  validateDateRange(filters);
  const matchingSessions = sessions.filter((session) => {
    if (user.role === 'lecturer' && session.lecturerId !== user.id) return false;
    if (filters.courseId && session.courseId !== filters.courseId) return false;
    const sessionDate = session.startedAt.slice(0, 10);
    return (!filters.fromDate || sessionDate >= filters.fromDate)
      && (!filters.toDate || sessionDate <= filters.toDate);
  });
  const sessionIds = new Set(matchingSessions.map((session) => session.id));
  const records = getHistory(user, {
    courseId: filters.courseId,
    status: filters.status,
    search: filters.search,
  }).filter((record) => sessionIds.has(record.sessionId));
  const rows = courses
    .filter((course) => !filters.courseId || course.id === filters.courseId)
    .flatMap((course) => {
      const courseSessions = matchingSessions.filter((session) => session.courseId === course.id);
      if (!courseSessions.length) return [];
      const courseSessionIds = new Set(courseSessions.map((session) => session.id));
      return (course.studentIds || [])
        .map((studentId) => users.find((item) => item.id === studentId))
        .filter(Boolean)
        .map((student) => {
          const studentRecords = records.filter((record) => (
            record.courseId === course.id
            && record.studentId === student.id
            && courseSessionIds.has(record.sessionId)
          ));
          const present = studentRecords.filter((record) => record.status === 'present').length;
          const late = studentRecords.filter((record) => record.status === 'late').length;
          const sessionsAttended = present + late;
          return {
            studentId: student.id,
            studentName: student.name,
            studentIdentifier: student.identifier,
            courseId: course.id,
            course: { code: course.code, name: course.name },
            sessionsAttended,
            totalSessions: courseSessions.length,
            present,
            late,
            absent: courseSessions.length - sessionsAttended,
            attendancePercentage: Math.round((sessionsAttended / courseSessions.length) * 100),
          };
        });
    });
  return {
    generatedAt: new Date().toISOString(),
    totalSubmissions: records.length,
    totalStudents: rows.length,
    totalSessions: matchingSessions.length,
    present: records.filter((record) => record.status === 'present').length,
    late: records.filter((record) => record.status === 'late').length,
    rows,
    records,
  };
}

module.exports = {
  getActiveSessions,
  createSession,
  updateSession,
  verifyStudentLocation,
  submitAttendance,
  closeSession,
  getHistory,
  getSubmissions,
  getStudentAttendance,
  generateReport,
};
