import React from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Clock, Calendar, ChevronRight } from 'lucide-react';

const PostCard = ({ post }) => {
  const formattedDate = new Date(post.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <article className="glass-panel animate-slide-up" style={{
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      borderRadius: '16px',
      height: '100%'
    }}>
      {/* Cover Image */}
      <div style={{ position: 'relative', width: '100%', height: '200px', overflow: 'hidden' }}>
        <img 
          src={post.coverImage} 
          alt={post.title} 
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.5s ease'
          }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
        />
        {/* Category Badge */}
        <span 
          className="badge badge-primary" 
          style={{
            position: 'absolute',
            top: '1rem',
            left: '1rem',
            boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
            backdropFilter: 'blur(4px)'
          }}
        >
          {post.category}
        </span>
      </div>

      {/* Content Area */}
      <div style={{
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        flex: 1
      }}>
        {/* Meta Info */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          fontSize: '0.8rem',
          color: 'var(--text-secondary)',
          marginBottom: '0.75rem'
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Calendar size={12} />
            {formattedDate}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Clock size={12} />
            {post.readTime}
          </span>
        </div>

        {/* Title */}
        <h3 style={{
          fontSize: '1.3rem',
          marginBottom: '0.75rem',
          lineHeight: '1.3',
          fontFamily: "'Outfit', sans-serif"
        }}>
          <Link to={`/post/${post.id}`} style={{ color: 'var(--text-primary)', transition: 'color 0.2s' }}
                onMouseOver={(e) => e.currentTarget.style.color = 'var(--primary-hover)'}
                onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-primary)'}>
            {post.title}
          </Link>
        </h3>

        {/* Excerpt */}
        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '0.9rem',
          marginBottom: '1.5rem',
          lineHeight: '1.5',
          flex: 1
        }}>
          {post.excerpt}
        </p>

        {/* Footer */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: '1px solid var(--border-color)',
          paddingTop: '1rem',
          marginTop: 'auto'
        }}>
          {/* Author */}
          {post.author && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <img 
                src={post.author.avatarUrl} 
                alt={post.author.username} 
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-tertiary)'
                }}
              />
              <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                {post.author.username}
              </span>
            </div>
          )}

          {/* Comments Count / Read More */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.25rem', 
              fontSize: '0.85rem', 
              color: 'var(--text-muted)' 
            }}>
              <MessageSquare size={14} />
              {post.commentsCount}
            </span>
            <Link 
              to={`/post/${post.id}`} 
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.1rem',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: 'var(--accent)'
              }}
            >
              <span>Read</span>
              <ChevronRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};

export default PostCard;
