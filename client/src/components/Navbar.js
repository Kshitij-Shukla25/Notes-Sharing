import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FiBook, FiUpload, FiUser, FiLogOut, FiSettings } from 'react-icons/fi';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/" className="navbar-brand">
            <FiBook className="brand-icon" />
            Notes Platform
          </Link>

          <div className="navbar-menu">
            <Link to="/resources" className="nav-link">
              Browse Resources
            </Link>

            {user ? (
              <>
                <Link to="/upload" className="nav-link">
                  <FiUpload size={16} />
                  Upload
                </Link>
                
                {user.isAdmin && (
                  <Link to="/admin" className="nav-link">
                    <FiSettings size={16} />
                    Admin
                  </Link>
                )}

                <div className="user-menu">
                  <span className="user-email">
                    <FiUser size={16} />
                    {user.email}
                  </span>
                  <button onClick={handleLogout} className="btn btn-secondary">
                    <FiLogOut size={16} />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="auth-buttons">
                <Link to="/login" className="btn btn-secondary">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;