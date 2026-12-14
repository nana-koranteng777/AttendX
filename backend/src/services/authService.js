const users = require('../data/users');

const sessions = new Map();

function getPublicUser(user) {
  return {
    id: user.id,
    role: user.role,
    name: user.name,
    identifier: user.identifier,
    email: user.email,
  };
}

function register(payload) {
  const email = String(payload.email || '').trim().toLowerCase();
  if (!['student', 'lecturer'].includes(payload.role)) {
    throw new Error('Choose a valid account role');
  }
  if (!email || !payload.password || !payload.name || !payload.identifier) {
    throw new Error('Name, university email, ID and password are required');
  }
  if (!/^.+@acity\.edu\.gh$/i.test(email)) {
    throw new Error('Use a valid Academic City university email');
  }
  if (!/(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}/.test(payload.password)) {
    throw new Error('Password must be 8+ characters and include a number and a symbol');
  }
  if (payload.role === 'student' && !/^\d+$/.test(payload.identifier)) {
    throw new Error('Student ID must contain numbers only');
  }
  if (users.some((user) => user.email === email)) {
    throw new Error('An account with this email already exists');
  }

  const user = {
    id: `${payload.role || 'student'}-${users.length + 1}`,
    role: payload.role || 'student',
    name: payload.name,
    identifier: payload.identifier || '',
    email,
    password: payload.password,
  };
  users.push(user);
  return createSession(user);
}

function login(email, password) {
  const user = users.find((item) => item.email === String(email).trim().toLowerCase());
  if (!user || user.password !== password) {
    throw new Error('Invalid university email or password');
  }
  return createSession(user);
}

function createSession(user) {
  const token = require('crypto').randomUUID();
  sessions.set(token, user.id);
  return { token, user: getPublicUser(user) };
}

function logout(token) {
  sessions.delete(token);
}

function getCurrentUser(token) {
  const userId = sessions.get(token);
  const user = users.find((item) => item.id === userId);
  return user ? getPublicUser(user) : null;
}

function getUserById(userId) {
  return users.find((item) => item.id === userId) || null;
}

function updateProfile(userId, payload) {
  const user = getUserById(userId);
  if (!user) throw new Error('User not found');
  if (payload.name) user.name = String(payload.name).trim();
  if (payload.identifier !== undefined) user.identifier = String(payload.identifier).trim();
  return getPublicUser(user);
}

function changePassword(userId, currentPassword, newPassword) {
  const user = getUserById(userId);
  if (!user) throw new Error('User not found');
  if (user.password !== currentPassword) throw new Error('Current password is incorrect');
  if (!/(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}/.test(newPassword || '')) {
    throw new Error('Password must be 8+ characters and include a number and a symbol');
  }
  user.password = newPassword;
  return { message: 'Password changed successfully' };
}

function resetPassword(email) {
  const exists = users.some((user) => user.email === String(email).trim().toLowerCase());
  if (!exists) throw new Error('No account uses this university email');
  return { message: 'Demo reset link sent', expiresInMinutes: 15 };
}

module.exports = {
  register,
  login,
  logout,
  getCurrentUser,
  getUserById,
  updateProfile,
  changePassword,
  resetPassword,
};
