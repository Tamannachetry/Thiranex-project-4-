const db = require('../database/db');

exports.getCommentsByPostId = async (req, res) => {
  try {
    const { postId } = req.params;
    
    // Check if post exists
    const post = db.posts.findOne({ id: postId });
    if (!post) {
      return res.status(404).json({ message: 'Blog post not found.' });
    }

    const comments = db.comments.find({ postId });
    return res.status(200).json(comments);
  } catch (error) {
    console.error('Get comments error:', error);
    return res.status(500).json({ message: 'Server error retrieving comments.' });
  }
};

exports.createComment = async (req, res) => {
  try {
    const { postId } = req.params;
    const { content } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Comment content cannot be empty.' });
    }

    // Check if post exists
    const post = db.posts.findOne({ id: postId });
    if (!post) {
      return res.status(404).json({ message: 'Blog post not found.' });
    }

    const newComment = db.comments.create({
      postId,
      authorId: req.user.id,
      content
    });

    return res.status(201).json({
      message: 'Comment added successfully!',
      comment: newComment
    });
  } catch (error) {
    console.error('Create comment error:', error);
    return res.status(500).json({ message: 'Server error adding comment. Please try again.' });
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const { id } = req.params;
    
    const success = db.comments.delete(id, req.user.id);
    if (!success) {
      return res.status(403).json({ message: 'Unauthorized or comment not found.' });
    }

    return res.status(200).json({ message: 'Comment deleted successfully!' });
  } catch (error) {
    console.error('Delete comment error:', error);
    return res.status(500).json({ message: 'Server error deleting comment.' });
  }
};
