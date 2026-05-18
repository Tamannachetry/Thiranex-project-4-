const db = require('../database/db');

exports.getAllPosts = async (req, res) => {
  try {
    const { category, search, authorId } = req.query;
    
    let filter = {};
    if (category) {
      filter.category = category;
    }
    if (authorId) {
      filter.authorId = authorId;
    }

    let posts = db.posts.find(filter);

    // Filter by search query if present
    if (search) {
      const searchLower = search.toLowerCase();
      posts = posts.filter(post => 
        post.title.toLowerCase().includes(searchLower) || 
        post.content.toLowerCase().includes(searchLower) ||
        (post.excerpt && post.excerpt.toLowerCase().includes(searchLower))
      );
    }

    return res.status(200).json(posts);
  } catch (error) {
    console.error('Get all posts error:', error);
    return res.status(500).json({ message: 'Server error retrieving blog posts.' });
  }
};

exports.getPostById = async (req, res) => {
  try {
    const { id } = req.params;
    const post = db.posts.findOne({ id });

    if (!post) {
      return res.status(404).json({ message: 'Blog post not found.' });
    }

    // Attach comments count
    const commentsCount = db.comments.find({ postId: id }).length;
    
    return res.status(200).json({
      ...post,
      commentsCount
    });
  } catch (error) {
    console.error('Get post by ID error:', error);
    return res.status(500).json({ message: 'Server error retrieving blog post details.' });
  }
};

exports.createPost = async (req, res) => {
  try {
    const { title, content, coverImage, category, tags, readTime } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and Content are required fields.' });
    }

    // Estimate read time if not provided
    const words = content.trim().split(/\s+/).length;
    const computedReadTime = readTime || `${Math.max(1, Math.ceil(words / 200))} min read`;

    // Process tags
    let processedTags = [];
    if (tags) {
      processedTags = Array.isArray(tags) 
        ? tags.map(t => t.trim()) 
        : tags.split(',').map(t => t.trim()).filter(Boolean);
    }

    const newPost = db.posts.create({
      title,
      content,
      coverImage,
      category,
      tags: processedTags,
      readTime: computedReadTime,
      authorId: req.user.id
    });

    return res.status(201).json({
      message: 'Post created successfully!',
      post: newPost
    });

  } catch (error) {
    console.error('Create post error:', error);
    return res.status(500).json({ message: 'Server error creating post. Please try again.' });
  }
};

exports.updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, coverImage, category, tags, readTime } = req.body;

    const post = db.posts.findOne({ id });
    if (!post) {
      return res.status(404).json({ message: 'Blog post not found.' });
    }

    // Check if the current user is the author
    if (post.authorId !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized. You can only update your own posts.' });
    }

    let processedTags = undefined;
    if (tags) {
      processedTags = Array.isArray(tags) 
        ? tags.map(t => t.trim()) 
        : tags.split(',').map(t => t.trim()).filter(Boolean);
    }

    const updatedPost = db.posts.update(id, {
      title: title !== undefined ? title : post.title,
      content: content !== undefined ? content : post.content,
      coverImage: coverImage !== undefined ? coverImage : post.coverImage,
      category: category !== undefined ? category : post.category,
      tags: processedTags !== undefined ? processedTags : post.tags,
      readTime: readTime !== undefined ? readTime : post.readTime
    });

    return res.status(200).json({
      message: 'Post updated successfully!',
      post: updatedPost
    });

  } catch (error) {
    console.error('Update post error:', error);
    return res.status(500).json({ message: 'Server error updating post.' });
  }
};

exports.deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    const post = db.posts.findOne({ id });
    if (!post) {
      return res.status(404).json({ message: 'Blog post not found.' });
    }

    // Check authorization
    if (post.authorId !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized. You can only delete your own posts.' });
    }

    const success = db.posts.delete(id);
    if (!success) {
      return res.status(500).json({ message: 'Failed to delete the blog post.' });
    }

    return res.status(200).json({ message: 'Blog post deleted successfully!' });

  } catch (error) {
    console.error('Delete post error:', error);
    return res.status(500).json({ message: 'Server error deleting post.' });
  }
};
