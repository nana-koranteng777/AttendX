const courses = require('../data/courses');
const users = require('../data/users');
const { randomUUID } = require('crypto');

const classroomNames = [
  'U1', 'U2', 'U3',
  ...Array.from({ length: 12 }, (_, index) => `L${index + 1}`),
  'Computer Lab 1', 'Computer Lab 2',
  'A1', 'A2', 'A3',
];

function publicCourse(course) {
  const { studentIds, classroom, room, schedule, ...courseData } = course;
  return { ...courseData, enrolled: (studentIds || []).length };
}

function getRegisteredCourses(user) {
  const registeredCourses = user.role === 'lecturer'
    ? courses.filter((course) => course.lecturerId === user.id)
    : courses.filter((course) => (course.studentIds || []).includes(user.id));
  return registeredCourses.map(publicCourse);
}

function getAvailableCourses(user) {
  if (user.role !== 'student') throw new Error('Student account required');
  return courses
    .filter((course) => !(course.studentIds || []).includes(user.id))
    .map(publicCourse);
}

function enrollStudent(user, courseId) {
  if (user.role !== 'student') throw new Error('Student account required');
  const course = courses.find((item) => item.id === courseId);
  if (!course) throw new Error('Course not found');
  course.studentIds ||= [];
  if (course.studentIds.includes(user.id)) throw new Error('You are already enrolled in this course');
  course.studentIds.push(user.id);
  return publicCourse(course);
}

function removeStudentFromCourse(user, courseId, studentId) {
  if (user.role !== 'lecturer') throw new Error('Lecturer account required');
  const course = courses.find((item) => item.id === courseId && item.lecturerId === user.id);
  if (!course) throw new Error('Course not found');
  const studentIndex = (course.studentIds || []).indexOf(studentId);
  if (studentIndex === -1) throw new Error('Student is not enrolled in this course');
  course.studentIds.splice(studentIndex, 1);
  return getCourse(courseId, user);
}

function createCourse(user, payload) {
  if (user.role !== 'lecturer') throw new Error('Lecturer account required');
  const code = String(payload.code || '').trim().toUpperCase();
  const name = String(payload.name || '').trim();
  if (!code || !name) throw new Error('Course code and name are required');
  if (courses.some((course) => course.code.toUpperCase() === code)) {
    throw new Error('A course with this code already exists');
  }
  const course = {
    id: randomUUID(),
    code,
    name,
    lecturerId: user.id,
    lecturer: user.name,
    studentIds: [],
  };
  courses.push(course);
  return publicCourse(course);
}

function getCourse(courseId, user) {
  const course = courses.find((item) => item.id === courseId);
  if (!course) return null;
  if (user.role === 'lecturer' && course.lecturerId !== user.id) return null;
  if (user.role === 'student' && !(course.studentIds || []).includes(user.id)) return null;
  const courseData = publicCourse(course);
  if (user.role === 'lecturer') {
    courseData.students = (course.studentIds || [])
      .map((studentId) => users.find((item) => item.id === studentId))
      .filter(Boolean)
      .map(({ id, name, identifier }) => ({ id, name, identifier }));
  }
  return courseData;
}

function getCourseInternal(courseId) {
  return courses.find((item) => item.id === courseId) || null;
}

module.exports = {
  getRegisteredCourses,
  getAvailableCourses,
  enrollStudent,
  removeStudentFromCourse,
  createCourse,
  getCourse,
  getCourseInternal,
  classroomNames,
};
