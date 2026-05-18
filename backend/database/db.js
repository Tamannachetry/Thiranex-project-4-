const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'db.json');

// Initial state of our database (seeded with beautiful contents)
const initialState = {
  users: [
    {
      id: "author1_id",
      username: "alex_rivera",
      email: "alex@dev.com",
      passwordHash: "$2a$10$tZ2M9K9C3y2FmN/sJ/5lTepNve/rM7pW5ZkQ9FmP.oVnqyv3gQYhG", // password123
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=alex_rivera",
      createdAt: "2026-05-18T08:00:00.000Z"
    },
    {
      id: "author2_id",
      username: "elena_rostova",
      email: "elena@dev.com",
      passwordHash: "$2a$10$tZ2M9K9C3y2FmN/sJ/5lTepNve/rM7pW5ZkQ9FmP.oVnqyv3gQYhG", // password123
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=elena_rostova",
      createdAt: "2026-05-18T08:30:00.000Z"
    }
  ],
  posts: [
    {
      id: "post_1",
      title: "The Future of Frontend Development: Trends in 2026",
      content: "Frontend development is evolving at a breakneck pace. From framework optimizations to AI-assisted coding, the landscape in 2026 is drastically different from what we saw five years ago.\n\n### 1. Server-First Architectures\nFrameworks like Next.js, Remix, and Astro are pushing the boundaries of server-side capabilities. React Server Components (RSCs) have matured, allowing developers to build rich, interactive experiences while shipping virtually zero client-side JavaScript by default.\n\n### 2. AI-Driven Visual Designing\nWe are now seeing design tools that generate production-ready component code from high-fidelity drawings. Visual layouts, glassmorphism designs, and curated color palettes are automatically synchronized across design workspaces and code repositories.\n\n### 3. Micro-Animations and Rich Interaction\nAesthetically pleasing sites with hover transitions, interactive CSS cards, and fluid layouts aren't just for luxury brands anymore; they are the standard expectation for all premium SaaS platforms. Micro-interactions add personality and delight.",
      excerpt: "Explore the key shifts in frontend engineering in 2026, including React Server Components, AI styling generators, and standardizing micro-animations.",
      coverImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60",
      category: "Development",
      tags: ["Frontend", "React", "Design Trends", "AI"],
      readTime: "4 min read",
      authorId: "author1_id",
      createdAt: "2026-05-18T10:00:00.000Z",
      updatedAt: "2026-05-18T10:00:00.000Z"
    },
    {
      id: "post_2",
      title: "Mastering Async Systems with Node.js and SQLite",
      content: "Building lightweight, high-performance backends doesn't always require complex database clusters. Standard file-backed SQLite or highly optimized in-memory architectures can power platforms handling millions of views.\n\n### Why Lightweight Matters\nMost developers over-engineer their stacks from Day 1. A clean, asynchronous file-based ORM or SQLite setup is incredibly fast, easy to test, and highly portable. In this article, we outline best practices for transaction safety, query routing, and relationship hydration in Express.js.",
      excerpt: "Why you probably don't need a heavy database cluster. Learn how to build highly reliable, lightweight asynchronous backends with Node.js.",
      coverImage: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=60",
      category: "Backend",
      tags: ["NodeJS", "Express", "Database", "Architecture"],
      readTime: "3 min read",
      authorId: "author2_id",
      createdAt: "2026-05-18T09:15:00.000Z",
      updatedAt: "2026-05-18T09:15:00.000Z"
    }
  ],
  comments: [
    {
      id: "comment_1",
      postId: "post_1",
      authorId: "author2_id",
      content: "This is incredibly spot on! The shift to server components has fundamentally changed how we manage state in modern React apps.",
      createdAt: "2026-05-18T10:05:00.000Z"
    },
    {
      id: "comment_2",
      postId: "post_1",
      authorId: "author1_id",
      content: "Exactly Elena! Glad you found it useful. State management feels much more natural when unified with backend loaders.",
      createdAt: "2026-05-18T10:12:00.000Z"
    }
  ]
};


// Ensure database file exists
if (!fs.existsSync(DB_FILE)) {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(initialState, null, 2), 'utf-8');
}

// Read database
function readDB() {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading database:', error);
    return initialState;
  }
}

// Write database
function writeDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing database:', error);
  }
}

// Generate unique string ID
function generateId() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

const db = {
  users: {
    find: (filter = {}) => {
      const dbData = readDB();
      return dbData.users.filter(user => {
        return Object.keys(filter).every(key => user[key] === filter[key]);
      });
    },
    findOne: (filter = {}) => {
      const dbData = readDB();
      return dbData.users.find(user => {
        return Object.keys(filter).every(key => user[key] === filter[key]);
      });
    },
    create: (userData) => {
      const dbData = readDB();
      const newUser = {
        id: generateId(),
        username: userData.username,
        email: userData.email,
        passwordHash: userData.passwordHash,
        avatarUrl: userData.avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${userData.username}`,
        createdAt: new Date().toISOString()
      };
      dbData.users.push(newUser);
      writeDB(dbData);
      return newUser;
    },
    update: (id, updateData) => {
      const dbData = readDB();
      const index = dbData.users.findIndex(u => u.id === id);
      if (index === -1) return null;
      dbData.users[index] = { ...dbData.users[index], ...updateData };
      writeDB(dbData);
      return dbData.users[index];
    }
  },

  posts: {
    find: (filter = {}, options = {}) => {
      const dbData = readDB();
      let results = dbData.posts.filter(post => {
        return Object.keys(filter).every(key => post[key] === filter[key]);
      });

      // Sort by createdAt descending by default
      results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      // Hydrate with author info and comments count
      return results.map(post => {
        const author = dbData.users.find(u => u.id === post.authorId);
        const commentsCount = dbData.comments.filter(c => c.postId === post.id).length;
        
        // Remove password hash from author object
        const authorSafe = author ? {
          id: author.id,
          username: author.username,
          avatarUrl: author.avatarUrl
        } : null;

        return {
          ...post,
          author: authorSafe,
          commentsCount
        };
      });
    },
    findOne: (filter = {}) => {
      const dbData = readDB();
      const post = dbData.posts.find(post => {
        return Object.keys(filter).every(key => post[key] === filter[key]);
      });

      if (!post) return null;

      const author = dbData.users.find(u => u.id === post.authorId);
      const authorSafe = author ? {
        id: author.id,
        username: author.username,
        avatarUrl: author.avatarUrl
      } : null;

      return {
        ...post,
        author: authorSafe
      };
    },
    create: (postData) => {
      const dbData = readDB();
      const newPost = {
        id: generateId(),
        title: postData.title,
        content: postData.content,
        excerpt: postData.excerpt || postData.content.substring(0, 150) + '...',
        coverImage: postData.coverImage || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&auto=format&fit=crop&q=60',
        category: postData.category || 'General',
        tags: postData.tags || [],
        readTime: postData.readTime || '3 min read',
        authorId: postData.authorId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      dbData.posts.push(newPost);
      writeDB(dbData);
      
      // Hydrate the newly created post
      const author = dbData.users.find(u => u.id === newPost.authorId);
      return {
        ...newPost,
        author: author ? { id: author.id, username: author.username, avatarUrl: author.avatarUrl } : null,
        commentsCount: 0
      };
    },
    update: (id, updateData) => {
      const dbData = readDB();
      const index = dbData.posts.findIndex(p => p.id === id);
      if (index === -1) return null;

      const updatedPost = {
        ...dbData.posts[index],
        ...updateData,
        updatedAt: new Date().toISOString()
      };

      // Recalculate excerpt if content changed and no excerpt was provided
      if (updateData.content && !updateData.excerpt) {
        updatedPost.excerpt = updateData.content.substring(0, 150) + '...';
      }

      dbData.posts[index] = updatedPost;
      writeDB(dbData);

      const author = dbData.users.find(u => u.id === updatedPost.authorId);
      const commentsCount = dbData.comments.filter(c => c.postId === id).length;

      return {
        ...updatedPost,
        author: author ? { id: author.id, username: author.username, avatarUrl: author.avatarUrl } : null,
        commentsCount
      };
    },
    delete: (id) => {
      const dbData = readDB();
      const postIndex = dbData.posts.findIndex(p => p.id === id);
      if (postIndex === -1) return false;

      // Delete the post
      dbData.posts.splice(postIndex, 1);

      // Cascade delete comments related to the post
      dbData.comments = dbData.comments.filter(c => c.postId !== id);

      writeDB(dbData);
      return true;
    }
  },

  comments: {
    find: (filter = {}) => {
      const dbData = readDB();
      const results = dbData.comments.filter(comment => {
        return Object.keys(filter).every(key => comment[key] === filter[key]);
      });

      // Sort by createdAt descending
      results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      // Hydrate with author info
      return results.map(comment => {
        const author = dbData.users.find(u => u.id === comment.authorId);
        return {
          ...comment,
          author: author ? {
            id: author.id,
            username: author.username,
            avatarUrl: author.avatarUrl
          } : null
        };
      });
    },
    create: (commentData) => {
      const dbData = readDB();
      const newComment = {
        id: generateId(),
        postId: commentData.postId,
        authorId: commentData.authorId,
        content: commentData.content,
        createdAt: new Date().toISOString()
      };
      dbData.comments.push(newComment);
      writeDB(dbData);

      const author = dbData.users.find(u => u.id === newComment.authorId);
      return {
        ...newComment,
        author: author ? { id: author.id, username: author.username, avatarUrl: author.avatarUrl } : null
      };
    },
    delete: (id, authorId) => {
      const dbData = readDB();
      const commentIndex = dbData.comments.findIndex(c => c.id === id);
      if (commentIndex === -1) return false;

      // Check author authorization
      if (dbData.comments[commentIndex].authorId !== authorId) return false;

      dbData.comments.splice(commentIndex, 1);
      writeDB(dbData);
      return true;
    }
  }
};

module.exports = db;
