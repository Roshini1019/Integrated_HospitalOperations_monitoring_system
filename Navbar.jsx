import React, { useState, useEffect } from 'react';
import { Activity, Menu, X, PhoneCall, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ onBookClick }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`navbar ${isScrolled ? 'navbar-scrolled glass' : ''}`}>
      <div className="container navbar-container">
        <a href="/" className="navbar-logo">
          <Activity size={32} color="var(--primary)" />
          <div className="logo-text">
            <span className="logo-title">GovHealth</span>
            <span className="logo-subtitle">Operations System</span>
          </div>
        </a>

        <nav className={`navbar-links ${mobileMenuOpen ? 'open' : ''}`}>
          <a href="#dashboard" className="nav-link">Dashboard</a>
          <a href="#emr" className="nav-link">EMR</a>
          <a href="#beds" className="nav-link">Beds</a>
          <a href="#pharmacy" className="nav-link">Pharmacy</a>
          <a href="#staff" className="nav-link">Staff</a>
          
          <div className="navbar-actions">
            <button className="btn btn-outline book-btn" onClick={onBookClick}>
              <Calendar size={18} />
              <span>Book Appointment</span>
            </button>
            <button className="btn btn-outline emergency-btn">
              <PhoneCall size={18} />
              <span>Emergency</span>
            </button>
            <button className="btn btn-primary" onClick={() => navigate('/login')}>Login</button>
          </div>
        </nav>

        <button 
          className="mobile-menu-btn" 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
