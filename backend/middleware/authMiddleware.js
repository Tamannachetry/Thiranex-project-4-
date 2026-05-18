const jwt = require('jsonwebtoken');
const db = require('../database/db');

module.exports = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'Authentication failed. Token is missing.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_key_for_jwt_thiranex_blog_platform');
    
    // Verify user still exists
    const user = db.users.findOne({ id: decoded.userId });
    if (!user) {
      return res.status(401).json({ message: 'Authentication failed. User no longer exists.' });
    }

    // Attach user information to request
    req.user = {
      id: user.id,
      username: user.username,
      email: user.email
    };

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(401).json({ message: 'Invalid or expired authentication token.' });
  }
};
