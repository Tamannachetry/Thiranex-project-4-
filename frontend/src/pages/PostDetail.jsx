import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import CommentSection from '../components/CommentSection';
import { Clock, Calendar, ChevronLeft, Edit3, Trash2, ArrowLeft, Heart, MessageSquare } from 'lucide-react';

// Custom lightweight Markdown-to-HTML parser component
const MarkdownContent = ({ content }) => {
  if (!content) return null;
  
  // Split into lines to parse basic Markdown structures
  const lines = content.split('\n');
  const renderedElements = [];
  
  let keyIndex = 0;
  let inList = false;
  let listItems = [];

  const flushList = () => {
    if (inList && listItems.length > 0) {
      renderedElements.push(
        <ul key={`ul-${keyIndex++}`} style={{ marginBottom: '1.5rem', paddingLeft: '1.5rem' }}>
          {listItems}
        </ul>
      );
      listItems = [];
      inList = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Check headers
    if (line.startsWith('### ')) {
      flushList();
      renderedElements.push(
        <h3 key={keyIndex++} style={{ fontSize: '1.4rem', marginTop: '1.75rem', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>
          {line.replace('### ', '')}
        </h3>
      );
    } else if (line.startsWith('## ')) {
      flushList();
      renderedElements.push(
        <h2 key={keyIndex++} style={{ fontSize: '1.8rem', marginTop: '2rem', marginBottom: '1rem', color: 'var(--text-primary)', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.25rem' }}>
          {line.replace('## ', '')}
        </h2>
      );
    } else if (line.startsWith('# ')) {
      flushList();
      renderedElements.push(
        <h1 key={keyIndex++} style={{ fontSize: '2.2rem', marginTop: '2.5rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>
          {line.replace('# ', '')}
        </h1>
      );
    }
    // Check blockquotes
    else if (line.startsWith('> ')) {
      flushList();
      renderedElements.push(
        <blockquote key={keyIndex++} style={{
          borderLeft: '4px solid var(--primary)',
          background: 'rgba(255, 255, 255, 0.02)',
          padding: '1rem 1.5rem',
          margin: '0 0 1.5rem 0',
          borderRadius: '0 12px 12px 0',
          fontStyle: 'italic',
          color: 'var(--text-secondary)'
        }}>
          {line.replace('> ', '')}
        </blockquote>
      );
    }
    // Check bullet points
    else if (line.startsWith('- ') || line.startsWith('* ')) {
      inList = true;
      listItems.push(
        <li key={`li-${keyIndex++}`} style={{ marginBottom: '0.5rem', color: '#e2e8f0' }}>
          {line.substring(2)}
        </li>
      );
    }
    // Check empty lines
    else if (line === '') {
      flushList();
    }
    // Plain paragraphs
    else {
      flushList();
      renderedElements.push(
        <p key={keyIndex++} style={{ marginBottom: '1.25rem', color: '#e2e8f0', fontSize: '1.05rem', lineHeight: '1.75' }}>
          {line}
        </p>
      );
    }
  }

  flushList(); // Flush any remaining list elements
  return <div className="blog-markdown">{renderedElements}</div>;
};

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [likes, setLikes] = useState(12);
  const [liked, setLiked] = useState(false);

  const fetchPost = async () => {
    try {
      const data = await api.get(`/posts/${id}`);
      setPost(data);
      setError('');
    } catch (err) {
      console.error('Failed to load post details:', err);
      setError('Failed to retrieve post details. Post might not exist or the server could be offline.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPost();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to permanently delete this blog post?')) return;

    try {
      await api.delete(`/posts/${id}`);
      navigate('/');
    } catch (err) {
      console.error('Failed to delete post:', err);
      alert(err.message || 'Failed to delete blog post.');
    }
  };

  const handleLike = () => {
    if (liked) {
      setLikes((l) => l - 1);
      setLiked(false);
    } else {
      setLikes((l) => l + 1);
      setLiked(true);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 0', color: 'var(--text-secondary)' }}>
        <p style={{ fontSize: '1.2rem' }}>Loading article content...</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="glass-panel" style={{
        padding: '3rem 2rem',
        textAlign: 'center',
        borderRadius: '16px',
        maxWidth: '600px',
        margin: '3rem auto'
      }}>
        <h3 style={{ color: '#f87171', fontSize: '1.5rem', marginBottom: '1rem' }}>Article Not Found</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{error || 'The requested article could not be loaded.'}</p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} />
          <span>Back to Feed</span>
        </Link>
      </div>
    );
  }

  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const isAuthor = isAuthenticated && post.authorId === user.id;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Back button */}
      <Link 
        to="/" 
        id="link-back-feed"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          color: 'var(--text-secondary)',
          fontSize: '0.9rem',
          alignSelf: 'flex-start',
          transition: 'color 0.2s'
        }}
        onMouseOver={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
        onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
      >
        <ChevronLeft size={18} />
        <span>Back to Feed</span>
      </Link>

      {/* Main Cover Section */}
      <header style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <span className="badge badge-accent" style={{ alignSelf: 'flex-start' }}>{post.category}</span>
        
        <h1 style={{ 
          fontSize: '2.5rem', 
          lineHeight: '1.2', 
          fontFamily: "'Outfit', sans-serif",
          background: 'none',
          WebkitTextFillColor: 'initial' 
        }}>
          {post.title}
        </h1>

        {/* Post Metadata Card */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: '1.5rem',
          marginTop: '0.5rem'
        }}>
          {/* Author */}
          {post.author && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <img 
                src={post.author.avatarUrl} 
                alt={post.author.username} 
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  border: '2px solid var(--primary)',
                  background: 'var(--bg-tertiary)'
                }}
              />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                  {post.author.username}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Published Author
                </div>
              </div>
            </div>
          )}

          {/* Time metrics */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            fontSize: '0.85rem',
            color: 'var(--text-secondary)'
          }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Calendar size={14} />
              {formattedDate}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <Clock size={14} />
              {post.readTime}
            </span>
          </div>
        </div>
      </header>

      {/* Hero Image */}
      <div style={{
        width: '100%',
        height: '350px',
        borderRadius: '20px',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-md)'
      }}>
        <img 
          src={post.coverImage} 
          alt={post.title} 
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>

      {/* Article Content */}
      <article className="glass-panel" style={{ padding: '2.5rem', borderRadius: '20px' }}>
        <MarkdownContent content={post.content} />

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '2.5rem', paddingTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
            {post.tags.map((tag) => (
              <span 
                key={tag} 
                style={{
                  fontSize: '0.8rem',
                  padding: '0.25rem 0.75rem',
                  background: 'var(--bg-tertiary)',
                  borderRadius: '6px',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-color)'
                }}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </article>

      {/* Interactions Toolbar: Likes / Admin Controls */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '1rem 2rem',
        borderRadius: '16px',
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)'
      }}>
        {/* Like Button */}
        <button 
          onClick={handleLike}
          style={{
            background: 'none',
            border: 'none',
            color: liked ? '#f43f5e' : 'var(--text-secondary)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.95rem',
            fontWeight: 500,
            transition: 'color 0.2s'
          }}
        >
          <Heart size={20} fill={liked ? '#f43f5e' : 'none'} style={{ transition: 'transform 0.1s' }} />
          <span>{likes} Appreciations</span>
        </button>

        {/* Admin Actions */}
        {isAuthor && (
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link 
              id="link-edit-post"
              to={`/edit-post/${post.id}`} 
              className="btn btn-secondary" 
              style={{ 
                padding: '0.45rem 1rem', 
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem'
              }}
            >
              <Edit3 size={14} />
              <span>Edit</span>
            </Link>
            <button 
              id="btn-delete-post"
              onClick={handleDelete}
              className="btn btn-danger" 
              style={{ 
                padding: '0.45rem 1rem', 
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem'
              }}
            >
              <Trash2 size={14} />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>

      {/* Comments Area */}
      <CommentSection postId={post.id} />
    </div>
  );
};

export default PostDetail;
