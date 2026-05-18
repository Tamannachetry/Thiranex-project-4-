import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import PostCard from '../components/PostCard';
import { Search, Compass, Sparkles, FilterX } from 'lucide-react';

const CATEGORIES = ['All', 'Development', 'Backend', 'Design', 'Architecture', 'General'];

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [error, setError] = useState('');

  const fetchPosts = async () => {
    setLoading(true);
    try {
      let query = '';
      const params = [];
      if (selectedCategory && selectedCategory !== 'All') {
        params.push(`category=${encodeURIComponent(selectedCategory)}`);
      }
      if (search.trim()) {
        params.push(`search=${encodeURIComponent(search.trim())}`);
      }
      if (params.length > 0) {
        query = `?${params.join('&')}`;
      }

      const data = await api.get(`/posts${query}`);
      setPosts(data);
      setError('');
    } catch (err) {
      console.error('Failed to load posts:', err);
      setError('Could not retrieve blog posts. Please make sure the backend is active.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Debounce search slightly or just update on category changes
    fetchPosts();
  }, [selectedCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchPosts();
  };

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('All');
  };

  // Re-fetch when search is cleared manually
  useEffect(() => {
    if (search === '') {
      fetchPosts();
    }
  }, [search]);

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Hero Section */}
      <header className="glass-panel" style={{
        padding: '3rem 2rem',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
        borderRadius: '24px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1rem'
      }}>
        {/* Glow behind title */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '200px',
          height: '200px',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.2) 0%, transparent 60%)',
          zIndex: -1
        }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent)' }}>
          <Sparkles size={20} />
          <span style={{ fontSize: '0.85rem', fontWeight: 600, letterSpacing: '3px', textTransform: 'uppercase' }}>
            Aesthetic Tech Blog Space
          </span>
        </div>

        <h1 style={{ fontSize: '3rem', margin: 0, letterSpacing: '-1px' }}>
          Code, Architecture & Design
        </h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', fontSize: '1.1rem', margin: 0 }}>
          Dive into elegant articles, modern backend solutions, and interactive discussions written by tech professionals.
        </p>
      </header>

      {/* Toolbar: Search and Filter */}
      <section style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
      }}>
        {/* Search form & pills */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} style={{ position: 'relative', flex: '1', minWidth: '280px', maxWidth: '450px' }}>
            <input 
              id="search-input"
              type="text"
              placeholder="Search posts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input"
              style={{
                width: '100%',
                paddingLeft: '2.75rem',
                borderRadius: '50px',
                height: '45px'
              }}
            />
            <Search 
              size={18} 
              style={{
                position: 'absolute',
                left: '1rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                style={{
                  position: 'absolute',
                  right: '1rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  fontSize: '0.8rem'
                }}
              >
                Clear
              </button>
            )}
          </form>

          {/* Clear Filter Button */}
          {(selectedCategory !== 'All' || search.trim() !== '') && (
            <button 
              id="btn-clear-filters"
              onClick={clearFilters}
              className="btn btn-secondary"
              style={{ 
                padding: '0.5rem 1rem', 
                borderRadius: '50px',
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.4rem',
                fontSize: '0.85rem'
              }}
            >
              <FilterX size={14} />
              <span>Clear Filter</span>
            </button>
          )}
        </div>

        {/* Categories Carousel / Pill list */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          overflowX: 'auto',
          paddingBottom: '0.5rem',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none'
        }}>
          {CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                id={`category-pill-${category.toLowerCase()}`}
                onClick={() => setSelectedCategory(category)}
                style={{
                  background: isSelected 
                    ? 'linear-gradient(135deg, var(--primary) 0%, #7c3aed 100%)' 
                    : 'var(--bg-secondary)',
                  color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                  border: isSelected ? '1px solid transparent' : '1px solid var(--border-color)',
                  borderRadius: '50px',
                  padding: '0.5rem 1.25rem',
                  fontSize: '0.9rem',
                  fontFamily: "'Outfit', sans-serif",
                  fontWeight: 500,
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  whiteSpace: 'nowrap',
                  boxShadow: isSelected ? '0 4px 10px rgba(139, 92, 246, 0.25)' : 'none'
                }}
                onMouseOver={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.borderColor = 'var(--text-muted)';
                    e.currentTarget.style.color = 'var(--text-primary)';
                  }
                }}
                onMouseOut={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.borderColor = 'var(--border-color)';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }
                }}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          color: '#f87171',
          padding: '1.5rem',
          borderRadius: '16px',
          textAlign: 'center',
          margin: '2rem 0'
        }}>
          <h3>Oops! Something went wrong</h3>
          <p style={{ marginTop: '0.5rem' }}>{error}</p>
          <button onClick={fetchPosts} className="btn btn-primary" style={{ marginTop: '1rem', padding: '0.5rem 1.25rem' }}>
            Try Again
          </button>
        </div>
      )}

      {/* Main Grid */}
      {loading ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '2rem',
          padding: '2rem 0'
        }}>
          {[1, 2, 3].map((n) => (
            <div key={n} className="glass-panel" style={{
              height: '380px',
              borderRadius: '16px',
              opacity: 0.5,
              animation: 'pulse 1.5s infinite ease-in-out'
            }} />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="glass-panel" style={{
          padding: '4rem 2rem',
          textAlign: 'center',
          borderRadius: '16px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1rem'
        }}>
          <Compass size={48} style={{ color: 'var(--text-muted)' }} />
          <h3 style={{ fontSize: '1.5rem' }}>No blog posts found</h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '400px' }}>
            We couldn't find any articles matching your search query or selected category.
          </p>
          <button onClick={clearFilters} className="btn btn-primary">
            Clear Filters & Search
          </button>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '2rem'
        }}>
          {posts.map((post) => (
            <div key={post.id}>
              <PostCard post={post} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Home;
