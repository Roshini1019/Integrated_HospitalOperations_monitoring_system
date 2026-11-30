import React from 'react';
import { Activity, Mail, Phone, MapPin } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col brand-col">
            <div className="footer-logo">
              <Activity size={28} color="var(--primary)" />
              <span className="logo-title">GovHealth</span>
            </div>
            <p className="footer-description">
              Next-generation hospital operations monitoring system designed for government healthcare facilities.
            </p>
            <div className="footer-socials">
              {/* Add social icons if needed */}
            </div>
          </div>
          
          <div className="footer-col">
            <h4 className="footer-heading">Modules</h4>
            <ul className="footer-links">
              <li><a href="#queue">Smart Queue</a></li>
              <li><a href="#emr">Digital EMR</a></li>
              <li><a href="#beds">Bed Management</a></li>
              <li><a href="#pharmacy">Pharmacy</a></li>
            </ul>
          </div>
          
          <div className="footer-col">
            <h4 className="footer-heading">Quick Links</h4>
            <ul className="footer-links">
              <li><a href="#about">About Us</a></li>
              <li><a href="#contact">Contact</a></li>
              <li><a href="#privacy">Privacy Policy</a></li>
              <li><a href="#terms">Terms of Service</a></li>
            </ul>
          </div>
          
          <div className="footer-col">
            <h4 className="footer-heading">Emergency Contact</h4>
            <ul className="footer-contact">
              <li>
                <Phone size={18} />
                <span>108 (Ambulance)</span>
              </li>
              <li>
                <Phone size={18} />
                <span>104 (Health Helpline)</span>
              </li>
              <li>
                <Mail size={18} />
                <span>support@govhealth.in</span>
              </li>
              <li>
                <MapPin size={18} />
                <span>Central District Hospital</span>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} GovHealth Operations System. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
