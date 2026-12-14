const authService = require('../services/authService');

function requireAuth(request, response, next) {
  const authorization = request.get('authorization') || '';
  const [scheme, token] = authorization.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return response.status(401).json({ message: 'Authentication required' });
  }
  const user = authService.getCurrentUser(token);
  if (!user) return response.status(401).json({ message: 'Session expired; please log in again' });
  request.token = token;
  request.user = user;
  return next();
}

function requireRole(role) {
  return (request, response, next) => {
    if (request.user.role !== role) {
      return response.status(403).json({ message: `This action requires a ${role} account` });
    }
    return next();
  };
}

module.exports = requireAuth;
module.exports.requireRole = requireRole;
