import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import PostDetail from './pages/PostDetail';
import CreatePost from './pages/CreatePost';
import EditPost from './pages/EditPost';
import { Sparkles, Heart } from 'lucide-react';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          {/* Header Global Navigation */}
          <Navbar />

          {/* Main Layout Area */}
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/post/:id" element={<PostDetail />} />
              <Route path="/create-post" element={<CreatePost />} />
              <Route path="/edit-post/:id" element={<EditPost />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>

          {/* Premium Modern Footer */}
          <footer style={{
            background: 'var(--bg-secondary)',
            borderTop: '1px solid var(--border-color)',
            padding: '2.5rem 1.5rem',
            textAlign: 'center',
            marginTop: 'auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.75rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-primary)' }}>
              <Sparkles size={16} style={{ color: 'var(--primary)' }} />
              <span style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, letterSpacing: '0.5px' }}>
                ThiraNex Developer Blog
              </span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0, maxWidth: '400px', lineHeight: '1.5' }}>
              Built with an elegant glassmorphism theme, Express REST APIs, custom asynchronous model store, and premium micro-interactions.
            </p>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.25rem', 
              color: 'var(--text-muted)', 
              fontSize: '0.75rem',
              marginTop: '0.5rem'
            }}>
              <span>Made with</span>
              <Heart size={10} fill="var(--primary)" style={{ color: 'var(--primary)' }} />
              <span>for outstanding full-stack experiences. &copy; 2026.</span>
            </div>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
