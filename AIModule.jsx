import React from 'react';
import { BrainCircuit, Activity, Stethoscope, LineChart } from 'lucide-react';
import './AIModule.css';

const AIModule = () => {
  return (
    <div className="module-container animate-fade-in">
      <div className="module-header">
        <div>
          <h1 className="module-title" style={{ color: '#8b5cf6' }}>AI Intelligence Hub</h1>
          <p className="module-subtitle">Advanced machine learning tools for proactive healthcare</p>
        </div>
      </div>

      <div className="ai-grid">
        {/* Disease Prediction Tool */}
        <div className="ai-card glass">
          <div className="ai-card-header">
            <Stethoscope size={24} color="#8b5cf6" />
            <h3>Symptom-to-Disease Predictor</h3>
          </div>
          <p className="ai-card-desc">Enter patient symptoms to receive a probabilistic diagnosis model.</p>
          
          <div className="ai-input-group">
            <textarea placeholder="e.g., Patient presents with severe headache, mild fever, and nausea lasting 48 hours..."></textarea>
            <button className="btn btn-primary" style={{ backgroundColor: '#8b5cf6', width: '100%' }}>
              Run Analysis
            </button>
          </div>

          <div className="ai-results">
            <h4>Prediction Results</h4>
            <div className="prediction-item">
              <div className="pred-info">
                <span>Migraine</span>
                <span>85%</span>
              </div>
              <div className="progress-bar"><div className="progress-fill" style={{ width: '85%', backgroundColor: '#8b5cf6' }}></div></div>
            </div>
            <div className="prediction-item">
              <div className="pred-info">
                <span>Viral Infection</span>
                <span>12%</span>
              </div>
              <div className="progress-bar"><div className="progress-fill" style={{ width: '12%', backgroundColor: '#a78bfa' }}></div></div>
            </div>
          </div>
        </div>

        <div className="ai-right-column">
          {/* Demand Forecasting */}
          <div className="ai-card glass">
            <div className="ai-card-header">
              <LineChart size={24} color="#0ea5e9" />
              <h3>Medicine Demand Forecasting</h3>
            </div>
            <p className="ai-card-desc" style={{ marginBottom: '1.5rem' }}>Predictive modeling for pharmacy stock based on seasonal trends.</p>
            
            <div className="forecast-alert">
              <Activity size={20} />
              <div>
                <strong>High Demand Alert: Antihistamines</strong>
                <p>Predicted 40% spike in demand over the next 14 days due to local pollen index.</p>
              </div>
            </div>
          </div>

          {/* OCR Processing */}
          <div className="ai-card glass" style={{ marginTop: '2rem' }}>
            <div className="ai-card-header">
              <BrainCircuit size={24} color="#10b981" />
              <h3>Handwriting OCR Status</h3>
            </div>
            <p className="ai-card-desc">Automatic digitization of handwritten doctor notes.</p>
            
            <div className="ocr-stats">
              <div className="ocr-stat-item">
                <span className="ocr-value">9,420</span>
                <span className="ocr-label">Documents Processed</span>
              </div>
              <div className="ocr-stat-item">
                <span className="ocr-value">98.2%</span>
                <span className="ocr-label">Accuracy Rate</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIModule;
