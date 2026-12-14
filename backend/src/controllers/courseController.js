const courseService = require('../services/courseService');

function list(request, response) {
  response.json({ courses: courseService.getRegisteredCourses(request.user) });
}

function classrooms(request, response) {
  response.json({ classrooms: courseService.classroomNames });
}

function available(request, response) {
  try {
    response.json({ courses: courseService.getAvailableCourses(request.user) });
  } catch (error) {
    response.status(403).json({ message: error.message });
  }
}

function create(request, response) {
  try {
    response.status(201).json({ course: courseService.createCourse(request.user, request.body) });
  } catch (error) {
    response.status(400).json({ message: error.message });
  }
}

function enroll(request, response) {
  try {
    response.status(201).json({ course: courseService.enrollStudent(request.user, request.params.courseId) });
  } catch (error) {
    response.status(error.message === 'Course not found' ? 404 : 400).json({ message: error.message });
  }
}

function removeStudent(request, response) {
  try {
    response.json({
      course: courseService.removeStudentFromCourse(
        request.user,
        request.params.courseId,
        request.params.studentId,
      ),
    });
  } catch (error) {
    const status = ['Course not found', 'Student is not enrolled in this course'].includes(error.message) ? 404 : 400;
    response.status(status).json({ message: error.message });
  }
}

function details(request, response) {
  const course = courseService.getCourse(request.params.courseId, request.user);
  if (!course) return response.status(404).json({ message: 'Course not found' });
  return response.json({ course });
}

module.exports = { list, classrooms, available, create, enroll, removeStudent, details };
