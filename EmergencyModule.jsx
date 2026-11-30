import React from 'react';
import { Ambulance, AlertOctagon, HeartPulse, ShieldAlert, MapPin } from 'lucide-react';
import './EmergencyModule.css';

const EmergencyModule = () => {
  return (
    <div className="module-container animate-fade-in">
      <div className="module-header">
        <div>
          <h1 className="module-title" style={{ color: 'var(--danger)' }}>Emergency Response</h1>
          <p className="module-subtitle">Active crisis coordination and critical resource availability</p>
        </div>
        <button className="btn btn-danger pulse-alert">
          <AlertOctagon size={18} /> Declare Mass Casualty
        </button>
      </div>

      <div className="emergency-grid">
        {/* Active Incoming */}
        <div className="active-incoming glass">
          <div className="table-header">
            <h3><Ambulance size={20} color="var(--danger)" style={{ display: 'inline', marginRight: '0.5rem', verticalAlign: 'text-bottom' }}/> Incoming Ambulances</h3>
          </div>
          <div className="incoming-list">
            <div className="incoming-card critical">
              <div className="incoming-header">
                <span className="eta">ETA: 3 mins</span>
                <span className="status-badge critical">Cardiac Arrest</span>
              </div>
              <div className="incoming-details">
                <p><strong>Ambulance ID:</strong> AMB-104</p>
                <p><strong>Patient Info:</strong> Male, ~55 yrs, Unresponsive</p>
                <p><strong>Paramedic:</strong> Rajesh (En-route CPR)</p>
              </div>
              <button className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>Assign Trauma Bay 1</button>
            </div>

            <div className="incoming-card severe">
              <div className="incoming-header">
                <span className="eta">ETA: 12 mins</span>
                <span className="status-badge severe">RTA (Accident)</span>
              </div>
              <div className="incoming-details">
                <p><strong>Ambulance ID:</strong> AMB-208</p>
                <p><strong>Patient Info:</strong> Female, Multiple fractures</p>
              </div>
              <button className="btn btn-outline" style={{ width: '100%', marginTop: '1rem' }}>Assign General ER</button>
            </div>
          </div>
        </div>

        {/* Resources & Map Placeholder */}
        <div className="emergency-resources">
          <div className="resource-stats glass">
            <h3>Critical Resources</h3>
            <div className="resource-list">
              <div className="resource-item">
                <HeartPulse size={24} color="var(--danger)" />
                <div className="resource-info">
                  <span className="resource-name">Available Ventilators</span>
                  <span className="resource-count">4 / 15</span>
                </div>
              </div>
              <div className="resource-item">
                <ShieldAlert size={24} color="var(--warning)" />
                <div className="resource-info">
                  <span className="resource-name">O+ Blood Units</span>
                  <span className="resource-count warning">12 Units (Low)</span>
                </div>
              </div>
              <div className="resource-item">
                <AlertOctagon size={24} color="var(--primary)" />
                <div className="resource-info">
                  <span className="resource-name">Open Trauma Bays</span>
                  <span className="resource-count">2 / 4</span>
                </div>
              </div>
            </div>
          </div>

          <div className="map-placeholder glass">
            <MapPin size={48} color="var(--text-tertiary)" />
            <h4>Live Ambulance Tracking</h4>
            <p>GPS tracking map module will render here.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmergencyModule;
