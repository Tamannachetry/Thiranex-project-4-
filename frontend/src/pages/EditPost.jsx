import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { ChevronLeft, Edit3, Image, Tag, AlertCircle } from 'lucide-react';

const CATEGORIES = ['Development', 'Backend', 'Design', 'Architecture', 'General'];

const COVER_PRESETS = [
  { name: 'Coding Neon Workspace', url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=60' },
  { name: 'Cyberpunk Code Screen', url: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=800&auto=format&fit=crop&q=60' },
  { name: 'Minimal Tech Device', url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=60' },
  { name: 'Modern Abstract Design', url: 'https://images.unsplash.com/photo-1508921912186-1d1a45ebb3c1?w=800&auto=format&fit=crop&q=60' }
];

const EditPost = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Fetch current post details
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const post = await api.get(`/posts/${id}`);
        
        // Security check: only allow author to edit
        if (post.authorId !== user?.id) {
          navigate(`/post/${id}`);
          return;
        }

        setTitle(post.title);
        setContent(post.content);
        setCoverImage(post.coverImage);
        setCategory(post.category);
        setTags(post.tags ? post.tags.join(', ') : '');
        setError('');
      } catch (err) {
        console.error('Failed to load post for editing:', err);
        setError('Failed to retrieve post details for editing.');
      } finally {
        setLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchPost();
    } else {
      navigate('/login');
    }
  }, [id, isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('Please fill in both the Title and the Article Content.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const updatedData = {
        title: title.trim(),
        content: content.trim(),
        coverImage,
        category,
        tags
      };

      await api.put(`/posts/${id}`, updatedData);
      navigate(`/post/${id}`);
    } catch (err) {
      console.error('Failed to update post:', err);
      setError(err.message || 'Failed to update post. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 0', color: 'var(--text-secondary)' }}>
        <p style={{ fontSize: '1.2rem' }}>Loading article draft...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ maxWidth: '750px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Back button */}
      <Link 
        to={`/post/${id}`} 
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
        <span>Cancel & Go Back</span>
      </Link>

      <div className="glass-panel" style={{ padding: '2.5rem', borderRadius: '24px' }}>
        <h2 style={{
          fontFamily: "'Outfit', sans-serif",
          fontSize: '2rem',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <Edit3 style={{ color: 'var(--primary)' }} />
          <span>Edit Article Draft</span>
        </h2>

        {error && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            background: 'rgba(239, 68, 68, 0.1)',
            color: '#f87171',
            padding: '1rem',
            borderRadius: '12px',
            marginBottom: '1.5rem',
            border: '1px solid rgba(239, 68, 68, 0.15)'
          }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Post Title */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="edit-title">Article Title</label>
            <input
              id="edit-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Master Clean Architectures in NestJS"
              className="form-input"
            />
          </div>

          {/* Grid for Category and Tags */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {/* Category dropdown */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="edit-category">Category</label>
              <select
                id="edit-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="form-input"
                style={{ appearance: 'none', background: 'rgba(10,11,16,0.8)' }}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Tags comma separated */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="edit-tags">Tags (comma-separated)</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="edit-tags"
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="React, CSS, Frontend"
                  className="form-input"
                  style={{ width: '100%', paddingLeft: '2.5rem' }}
                />
                <Tag 
                  size={16} 
                  style={{
                    position: 'absolute',
                    left: '0.875rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)'
                  }}
                />
              </div>
            </div>
          </div>

          {/* Cover Image Input & Presets */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="edit-cover">Cover Image URL</label>
            <div style={{ position: 'relative', marginBottom: '0.75rem' }}>
              <input
                id="edit-cover"
                type="url"
                required
                value={coverImage}
                onChange={(e) => setCoverImage(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="form-input"
                style={{ width: '100%', paddingLeft: '2.5rem' }}
              />
              <Image 
                size={16} 
                style={{
                  position: 'absolute',
                  left: '0.875rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)'
                }}
              />
            </div>

            {/* Preset Selector */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginRight: '0.25rem' }}>Presets:</span>
              {COVER_PRESETS.map((preset) => {
                const isActive = coverImage === preset.url;
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => setCoverImage(preset.url)}
                    style={{
                      fontSize: '0.75rem',
                      padding: '0.25rem 0.5rem',
                      borderRadius: '6px',
                      background: isActive ? 'rgba(139, 92, 246, 0.15)' : 'var(--bg-tertiary)',
                      border: isActive ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                      color: isActive ? 'var(--primary-hover)' : 'var(--text-secondary)',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    {preset.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Article Content */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label" htmlFor="edit-content">Article Content (supports basic Markdown)</label>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Use ### for subheadings, &gt; for quotes, - for list items
              </span>
            </div>
            <textarea
              id="edit-content"
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Start drafting your article... Support paragraph structures."
              className="form-input"
              style={{ minHeight: '280px', resize: 'vertical', fontFamily: 'inherit', lineHeight: '1.6' }}
            />
          </div>

          {/* Submit Button */}
          <button
            id="btn-edit-submit"
            type="submit"
            disabled={submitting}
            className="btn btn-primary"
            style={{ height: '48px', marginTop: '0.5rem' }}
          >
            {submitting ? 'Saving Changes...' : 'Save Draft & Publish'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditPost;
