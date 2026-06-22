const jwt = require('jsonwebtoken');
const env = require('../../config/env');

const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1]; // Format: Bearer <token>

  if (!token) {
    return res.status(401).json({ status: 'error', message: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    req.user = decoded; // { id, role, iat, exp }
    next();
  } catch (error) {
    res.status(400).json({ status: 'error', message: 'Invalid token.' });
  }
};

module.exports = authMiddleware;
