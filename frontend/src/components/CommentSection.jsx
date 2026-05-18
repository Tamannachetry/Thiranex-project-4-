import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { Send, Trash2, MessageSquare, AlertCircle } from 'lucide-react';

const CommentSection = ({ postId, onCommentChange }) => {
  const { user, isAuthenticated } = useAuth();
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Fetch comments
  const fetchComments = async () => {
    try {
      const data = await api.get(`/comments/post/${postId}`);
      setComments(data);
      setError('');
    } catch (err) {
      console.error('Failed to load comments:', err);
      setError('Could not load comments. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setSubmitting(true);
    try {
      const data = await api.post(`/comments/post/${postId}`, { content });
      setComments((prev) => [data.comment, ...prev]);
      setContent('');
      if (onCommentChange) onCommentChange(); // Notify parent to refresh comments count if needed
    } catch (err) {
      console.error('Failed to post comment:', err);
      setError(err.message || 'Failed to submit comment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Are you sure you want to delete this comment?')) return;

    try {
      await api.delete(`/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      if (onCommentChange) onCommentChange();
    } catch (err) {
      console.error('Failed to delete comment:', err);
      alert(err.message || 'Failed to delete comment.');
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '2rem', marginTop: '2.5rem', borderRadius: '16px' }}>
      <h3 style={{
        fontFamily: "'Outfit', sans-serif",
        fontSize: '1.4rem',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem'
      }}>
        <MessageSquare style={{ color: 'var(--primary)' }} />
        <span>Discussion ({comments.length})</span>
      </h3>

      {error && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: 'rgba(239, 68, 68, 0.1)',
          color: '#f87171',
          padding: '1rem',
          borderRadius: '8px',
          marginBottom: '1.5rem',
          border: '1px solid rgba(239, 68, 68, 0.2)'
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Comment Form */}
      {isAuthenticated ? (
        <form onSubmit={handleSubmit} style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
            <img 
              src={user.avatarUrl} 
              alt={user.username} 
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                border: '2px solid var(--primary)',
                background: 'var(--bg-tertiary)'
              }}
            />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <textarea
                id="comment-input"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Share your thoughts on this post..."
                style={{
                  width: '100%',
                  minHeight: '80px',
                  background: 'rgba(10, 11, 16, 0.8)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '12px',
                  padding: '0.875rem 1rem',
                  fontSize: '0.95rem',
                  color: 'var(--text-primary)',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  transition: 'border-color 0.2s, box-shadow 0.2s'
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--primary)';
                  e.target.style.boxShadow = '0 0 12px 1px var(--primary-glow)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = 'var(--border-color)';
                  e.target.style.boxShadow = 'none';
                }}
              />
              <button
                id="btn-submit-comment"
                type="submit"
                disabled={submitting || !content.trim()}
                className="btn btn-primary"
                style={{
                  alignSelf: 'flex-end',
                  padding: '0.5rem 1.25rem',
                  fontSize: '0.85rem'
                }}
              >
                {submitting ? 'Posting...' : 'Post Comment'}
                <Send size={14} />
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div style={{
          background: 'rgba(255, 255, 255, 0.02)',
          border: '1px dashed var(--border-color)',
          borderRadius: '12px',
          padding: '1.5rem',
          textAlign: 'center',
          marginBottom: '2rem'
        }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', fontSize: '0.95rem' }}>
            Join the discussion! Please sign in or register to write comments.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/login" className="btn btn-secondary" style={{ padding: '0.45rem 1.2rem', fontSize: '0.85rem' }}>
              Sign In
            </Link>
            <Link to="/register" className="btn btn-primary" style={{ padding: '0.45rem 1.2rem', fontSize: '0.85rem' }}>
              Create Account
            </Link>
          </div>
        </div>
      )}

      {/* Comments List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
          Loading conversation thread...
        </div>
      ) : comments.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          No comments yet. Start the conversation!
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {comments.map((comment) => {
            const dateStr = new Date(comment.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });

            return (
              <div 
                key={comment.id} 
                style={{
                  display: 'flex',
                  gap: '1rem',
                  alignItems: 'flex-start',
                  paddingBottom: '1.5rem',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.04)'
                }}
              >
                {comment.author && (
                  <img 
                    src={comment.author.avatarUrl} 
                    alt={comment.author.username} 
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      border: '1px solid var(--border-color)',
                      background: 'var(--bg-tertiary)'
                    }}
                  />
                )}
                <div style={{ flex: 1 }}>
                  {/* Comment header */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '0.4rem'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                        {comment.author?.username || 'Unknown Author'}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {dateStr}
                      </span>
                    </div>
                    
                    {/* Delete button if current user is comment author */}
                    {isAuthenticated && comment.authorId === user.id && (
                      <button
                        onClick={() => handleDelete(comment.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--text-muted)',
                          cursor: 'pointer',
                          padding: '0.2rem',
                          transition: 'color 0.2s'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.color = '#ef4444'}
                        onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                        title="Delete Comment"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  {/* Comment text */}
                  <p style={{
                    fontSize: '0.95rem',
                    color: 'var(--text-secondary)',
                    lineHeight: '1.5',
                    whiteSpace: 'pre-wrap'
                  }}>
                    {comment.content}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CommentSection;
