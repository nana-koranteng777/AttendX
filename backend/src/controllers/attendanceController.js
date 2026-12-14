const attendanceService = require('../services/attendanceService');

function active(request, response) {
  response.json({ sessions: attendanceService.getActiveSessions(request.user) });
}

function create(request, response) {
  try {
    response.status(201).json({ session: attendanceService.createSession(request.user, request.body) });
  } catch (error) {
    response.status(400).json({ message: error.message });
  }
}

function update(request, response) {
  try {
    response.json({
      session: attendanceService.updateSession(
        request.user,
        request.params.sessionId,
        request.body,
      ),
    });
  } catch (error) {
    response.status(400).json({ message: error.message });
  }
}

function verify(request, response) {
  try {
    response.json(attendanceService.verifyStudentLocation(
      request.user,
      request.params.sessionId,
      request.body.coordinates,
    ));
  } catch (error) {
    response.status(400).json({ message: error.message });
  }
}

function submit(request, response) {
  try {
    response.status(201).json({
      attendance: attendanceService.submitAttendance(
        request.user,
        request.params.sessionId,
        request.body.coordinates,
      ),
    });
  } catch (error) {
    const status = error.message.includes('already been submitted') ? 409 : 400;
    response.status(status).json({ message: error.message });
  }
}

function history(request, response) {
  try {
    response.json({ records: attendanceService.getHistory(request.user, request.query) });
  } catch (error) {
    response.status(400).json({ message: error.message });
  }
}

function close(request, response) {
  try {
    response.json({ session: attendanceService.closeSession(request.user, request.params.sessionId) });
  } catch (error) {
    response.status(400).json({ message: error.message });
  }
}

function submissions(request, response) {
  try {
    response.json({
      records: attendanceService.getSubmissions(request.user, request.params.sessionId, request.query),
    });
  } catch (error) {
    response.status(404).json({ message: error.message });
  }
}

function studentDetails(request, response) {
  try {
    response.json(attendanceService.getStudentAttendance(request.user, request.params.studentId));
  } catch (error) {
    response.status(400).json({ message: error.message });
  }
}

function report(request, response) {
  try {
    response.json({ report: attendanceService.generateReport(request.user, request.query) });
  } catch (error) {
    response.status(400).json({ message: error.message });
  }
}

module.exports = { active, create, update, verify, submit, history, close, submissions, studentDetails, report };
