import React from 'react';
import { Users, FileText, Bed, Pill, UserCheck, Ambulance, Globe, Brain } from 'lucide-react';
import './FeaturesGrid.css';

const features = [
  {
    id: 1,
    title: 'Smart Queue System',
    description: 'Live queue display and token management with AI waiting-time prediction.',
    icon: <Users size={32} />,
    color: 'var(--primary)'
  },
  {
    id: 2,
    title: 'Digital EMR',
    description: 'Centralized electronic medical records, scan prescriptions, and full patient history.',
    icon: <FileText size={32} />,
    color: 'var(--secondary)'
  },
  {
    id: 3,
    title: 'Bed Management',
    description: 'Real-time dashboard for ICU and general ward tracking and allocation.',
    icon: <Bed size={32} />,
    color: 'var(--warning)'
  },
  {
    id: 4,
    title: 'Pharmacy Inventory',
    description: 'Stock monitoring, auto-reorder alerts, and intelligent demand forecasting.',
    icon: <Pill size={32} />,
    color: 'var(--success)'
  },
  {
    id: 5,
    title: 'Staff Monitoring',
    description: 'Smart staff management, duty allocation, and workload analytics.',
    icon: <UserCheck size={32} />,
    color: 'var(--accent)'
  },
  {
    id: 6,
    title: 'Emergency Workflow',
    description: 'Fast registration, critical resource tracking, and ambulance coordination.',
    icon: <Ambulance size={32} />,
    color: 'var(--danger)'
  },
  {
    id: 7,
    title: 'Rural Connectivity',
    description: 'Telemedicine, remote consultation, and offline-first data sync for village clinics.',
    icon: <Globe size={32} />,
    color: 'var(--primary-hover)'
  },
  {
    id: 8,
    title: 'AI Diagnostics',
    description: 'Disease prediction, OCR for prescriptions, and intelligent patient chatbots.',
    icon: <Brain size={32} />,
    color: '#8b5cf6'
  }
];

const FeaturesGrid = () => {
  return (
    <section className="features-section" id="modules">
      <div className="container">
        <h2 className="section-title">Core Modules</h2>
        <p className="section-subtitle">
          An integrated approach to solving high-impact problems in government hospitals.
        </p>
        
        <div className="features-grid">
          {features.map((feature, index) => (
            <div 
              className="feature-card glass" 
              key={feature.id}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div 
                className="feature-icon-wrapper"
                style={{ color: feature.color, backgroundColor: `${feature.color}20` }}
              >
                {feature.icon}
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
              
              <button className="feature-link">
                Learn more &rarr;
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesGrid;
