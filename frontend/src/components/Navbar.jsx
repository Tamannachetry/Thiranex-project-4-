import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, PenSquare, Home, User, Compass } from 'lucide-react';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="glass-panel" style={{
      margin: '1rem auto 0 auto',
      width: 'calc(100% - 2rem)',
      maxWidth: '1200px',
      padding: '0.75rem 2rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: '1rem',
      zIndex: 50,
      borderRadius: '20px'
    }}>
      {/* Branding */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Compass size={28} className="animate-spin-slow" style={{ color: 'var(--primary)' }} />
        <span style={{
          fontFamily: "'Outfit', sans-serif",
          fontWeight: 800,
          fontSize: '1.4rem',
          background: 'linear-gradient(135deg, #ffffff 40%, var(--primary) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '-0.5px'
        }}>
          ThiraNex
        </span>
        <span style={{
          fontSize: '0.7rem',
          textTransform: 'uppercase',
          letterSpacing: '2px',
          fontWeight: 700,
          color: 'var(--accent)',
          background: 'rgba(6, 182, 212, 0.1)',
          padding: '0.2rem 0.5rem',
          borderRadius: '6px',
          marginLeft: '0.25rem'
        }}>
          Blog
        </span>
      </Link>

      {/* Navigation Links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <Link to="/" id="nav-home-link" style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.4rem', 
          fontWeight: 500,
          color: 'var(--text-secondary)'
        }}>
          <Home size={18} />
          <span>Feed</span>
        </Link>

        {isAuthenticated ? (
          <>
            <Link to="/create-post" id="nav-create-link" style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.4rem', 
              fontWeight: 500,
              color: 'var(--text-secondary)'
            }}>
              <PenSquare size={18} />
              <span>Create Post</span>
            </Link>

            {/* User Profile & Logout */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '1rem',
              borderLeft: '1px solid var(--border-color)',
              paddingLeft: '1rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <img 
                  src={user.avatarUrl} 
                  alt={user.username} 
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    border: '2px solid var(--primary)',
                    background: 'var(--bg-tertiary)'
                  }}
                />
                <span style={{ 
                  fontWeight: 600, 
                  fontSize: '0.9rem', 
                  color: 'var(--text-primary)' 
                }}>
                  {user.username}
                </span>
              </div>

              <button 
                id="btn-logout"
                onClick={handleLogout}
                className="btn btn-secondary" 
                style={{ 
                  padding: '0.4rem 0.75rem', 
                  fontSize: '0.85rem',
                  display: 'flex',
                  gap: '0.3rem',
                  alignItems: 'center'
                }}
              >
                <LogOut size={14} />
                <span>Sign Out</span>
              </button>
            </div>
          </>
        ) : (
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem',
            borderLeft: '1px solid var(--border-color)',
            paddingLeft: '1rem'
          }}>
            <Link to="/login" id="nav-login-link" className="btn btn-secondary" style={{ padding: '0.45rem 1rem', fontSize: '0.85rem' }}>
              Sign In
            </Link>
            <Link to="/register" id="nav-register-link" className="btn btn-primary" style={{ padding: '0.45rem 1.2rem', fontSize: '0.85rem' }}>
              Get Started
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
