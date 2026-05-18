const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const authMiddleware = require('../middleware/authMiddleware');

// Public routes
router.get('/post/:postId', commentController.getCommentsByPostId);

// Protected routes
router.post('/post/:postId', authMiddleware, commentController.createComment);
router.delete('/:id', authMiddleware, commentController.deleteComment);

module.exports = router;
