import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  const isAuthenticated = !!localStorage.getItem('token');

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <nav className="volunteer-navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <span className="logo-text">YSSI <span className="logo-accent">Volunteers</span></span>
        </Link>
        
        <div className={`nav-menu ${isMenuOpen ? 'active' : ''}`} id="navLinks">
          <i className="fa fa-x close-icon" onClick={closeMenu}></i>
          <ul className="nav-list">
            <li className="nav-item">
              <Link 
                to="/" 
                className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
                onClick={closeMenu}
              >
                Home
              </Link>
            </li>
            {isAuthenticated && (
              <>
                <li className="nav-item">
                  <Link 
                    to="/events" 
                    className={`nav-link ${location.pathname === '/events' ? 'active' : ''}`}
                    onClick={closeMenu}
                  >
                    Events
                  </Link>
                </li>
                <li className="nav-item">
                  <Link 
                    to="/browse" 
                    className={`nav-link ${location.pathname === '/browse' ? 'active' : ''}`}
                    onClick={closeMenu}
                  >
                    Browse
                  </Link>
                </li>
                <li className="nav-item">
                  <Link 
                    to="/scheduler" 
                    className={`nav-link ${location.pathname === '/scheduler' ? 'active' : ''}`}
                    onClick={closeMenu}
                  >
                    Schedule
                  </Link>
                </li>
              </>
            )}
            <li className="nav-item">
              <Link 
                to="/leaderboard" 
                className={`nav-link ${location.pathname === '/leaderboard' ? 'active' : ''}`}
                onClick={closeMenu}
              >
                Leaderboard
              </Link>
            </li>
            <li className="nav-item">
              <Link 
                to="/about" 
                className={`nav-link ${location.pathname === '/about' ? 'active' : ''}`}
                onClick={closeMenu}
              >
                About
              </Link>
            </li>
            {isAuthenticated ? (
              <li className="nav-item">
                <button className="nav-link logout-btn" onClick={handleLogout}>
                  Logout
                </button>
              </li>
            ) : (
              <li className="nav-item">
                <Link 
                  to="/login" 
                  className={`nav-link ${location.pathname === '/login' ? 'active' : ''}`}
                  onClick={closeMenu}
                >
                  Login
                </Link>
              </li>
            )}
          </ul>
        </div>
        
        <div className="hamburger" onClick={toggleMenu}>
          <i className="fa fa-bars"></i>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;