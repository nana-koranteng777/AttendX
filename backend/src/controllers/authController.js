const auth = require('../services/authService');

function register(request, response) {
  try {
    response.status(201).json(auth.register(request.body));
  } catch (error) {
    response.status(400).json({ message: error.message });
  }
}

function login(request, response) {
  try {
    response.json(auth.login(request.body.email, request.body.password));
  } catch (error) {
    response.status(401).json({ message: error.message });
  }
}

function logout(request, response) {
  auth.logout(request.token);
  response.json({ message: 'Logged out successfully' });
}

function current(request, response) {
  const user = auth.getCurrentUser(request.token);
  if (!user) return response.status(401).json({ message: 'Not authenticated' });
  response.json({ user });
}

function profile(request, response) {
  const user = auth.getUserById(request.user.id);
  if (!user) return response.status(404).json({ message: 'User not found' });
  const { password, ...profileData } = user;
  response.json({ profile: profileData });
}

function updateProfile(request, response) {
  try {
    response.json({ user: auth.updateProfile(request.user.id, request.body) });
  } catch (error) {
    response.status(400).json({ message: error.message });
  }
}

function changePassword(request, response) {
  try {
    response.json(auth.changePassword(
      request.user.id,
      request.body.currentPassword,
      request.body.newPassword,
    ));
  } catch (error) {
    response.status(400).json({ message: error.message });
  }
}

function resetPassword(request, response) {
  try {
    response.json(auth.resetPassword(request.body.email));
  } catch (error) {
    response.status(404).json({ message: error.message });
  }
}

module.exports = {
  register, login, logout, current, resetPassword, profile, updateProfile, changePassword,
};
