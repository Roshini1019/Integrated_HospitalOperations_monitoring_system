import React from 'react';
import { ArrowRight, ActivitySquare } from 'lucide-react';
import './Hero.css';

const Hero = () => {
  return (
    <section className="hero">
      <div className="hero-background">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>
      
      <div className="container hero-container relative z-10">
        <div className="hero-content animate-fade-in">
          <div className="badge">
            <ActivitySquare size={16} />
            <span>Next-Generation Healthcare</span>
          </div>
          
          <h1 className="hero-title">
            Integrated Government Hospital <br/>
            <span className="text-primary">Operations Monitoring</span> System
          </h1>
          
          <p className="hero-description">
            A comprehensive, AI-powered platform to manage patient queues, track hospital beds in real-time, monitor medicine stock, and digitize medical records for a smarter, more efficient healthcare ecosystem.
          </p>
          
          <div className="hero-actions">
            <button className="btn btn-primary btn-lg">
              Explore Modules <ArrowRight size={20} />
            </button>
            <button className="btn btn-outline btn-lg glass">
              View Live Dashboard
            </button>
          </div>
          
          <div className="hero-stats">
            <div className="stat-item glass">
              <div className="stat-value">8+</div>
              <div className="stat-label">Core Modules</div>
            </div>
            <div className="stat-item glass">
              <div className="stat-value">AI</div>
              <div className="stat-label">Powered</div>
            </div>
            <div className="stat-item glass">
              <div className="stat-value">24/7</div>
              <div className="stat-label">Monitoring</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
