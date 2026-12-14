const sessions = [
  {
    id: 'session-csc303-1',
    courseId: 'csc-303',
    lecturerId: 'lecturer-1',
    status: 'active',
    startedAt: new Date().toISOString(),
    room: 'U1',
    classTime: '10:00',
    attendanceWindowMinutes: 10,
    classDurationMinutes: 60,
    radiusMeters: 35,
    location: { latitude: 5.7612, longitude: -0.2195 },
  },
  {
    id: 'session-csc301-previous',
    courseId: 'csc-301',
    lecturerId: 'lecturer-1',
    status: 'closed',
    startedAt: new Date(Date.now() - 86400000).toISOString(),
    durationMinutes: 60,
    radiusMeters: 35,
    closedAt: new Date(Date.now() - 82800000).toISOString(),
  },
];

const submissions = [
  {
    id: 'attendance-1',
    sessionId: 'session-csc301-previous',
    courseId: 'csc-301',
    studentId: 'student-1',
    studentName: 'Ama Mensah',
    studentIdentifier: '10022300186',
    submittedAt: new Date(Date.now() - 85800000).toISOString(),
    distanceMeters: 8,
    status: 'present',
  },
];

module.exports = { sessions, submissions };
