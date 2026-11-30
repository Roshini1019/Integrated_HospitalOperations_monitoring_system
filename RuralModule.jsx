import React from 'react';
import { Globe, Video, Wifi, RefreshCcw, MonitorSmartphone } from 'lucide-react';
import './RuralModule.css';

const RuralModule = () => {
  return (
    <div className="module-container animate-fade-in">
      <div className="module-header">
        <div>
          <h1 className="module-title">Rural Health Connectivity</h1>
          <p className="module-subtitle">Telemedicine and offline-first data sync for village clinics</p>
        </div>
      </div>

      <div className="rural-grid">
        <div className="telemedicine-panel glass">
          <div className="panel-header">
            <h3><Video size={18} /> Active Tele-Consultation</h3>
            <span className="live-badge">LIVE</span>
          </div>
          
          <div className="video-placeholder">
            <MonitorSmartphone size={64} color="var(--text-tertiary)" />
            <p>Connecting to <strong>Village Clinic #42 (Ramgarh)</strong>...</p>
            <div className="video-controls">
              <button className="btn btn-outline" style={{ borderRadius: '50%', padding: '1rem' }}></button>
              <button className="btn btn-danger" style={{ borderRadius: '50%', padding: '1rem' }}></button>
              <button className="btn btn-outline" style={{ borderRadius: '50%', padding: '1rem' }}></button>
            </div>
          </div>
          
          <div className="patient-info-quick">
            <h4>Patient: Smt. Kamala Devi</h4>
            <p><strong>Chief Complaint:</strong> Persistent cough, low-grade fever.</p>
            <button className="btn btn-primary" style={{ marginTop: '1rem' }}>View Full EMR</button>
          </div>
        </div>

        <div className="sync-status-panel">
          <div className="sync-card glass">
            <div className="sync-icon online">
              <Wifi size={32} />
            </div>
            <div className="sync-info">
              <h3>Main Server Status</h3>
              <p className="status-text online">Online & Synchronized</p>
            </div>
          </div>

          <div className="sync-card glass">
            <div className="sync-icon offline">
              <RefreshCcw size={32} />
            </div>
            <div className="sync-info">
              <h3>Clinic #18 (Offline Mode)</h3>
              <p className="status-text offline">Syncing 42 pending records...</p>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: '45%' }}></div>
              </div>
            </div>
          </div>
          
          <div className="glass" style={{ padding: '1.5rem', borderRadius: 'var(--radius-lg)' }}>
            <h4 style={{ marginBottom: '1rem' }}>Referral System</h4>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem' }}>
              Village clinics can securely transfer critical cases to the district hospital.
            </p>
            <button className="btn btn-outline" style={{ width: '100%' }}>View Pending Referrals (2)</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RuralModule;
