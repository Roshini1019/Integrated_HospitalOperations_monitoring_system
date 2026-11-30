import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ActivitySquare, LayoutDashboard, Users, FileText, ArrowRight } from 'lucide-react';

const DashboardOverview = () => {
  const navigate = useNavigate();
  const savedUser = localStorage.getItem('currentUser');
  const user = savedUser ? JSON.parse(savedUser) : null;

  return (
    <div className="animate-fade-in">
      <div className="badge mb-4">
        <LayoutDashboard size={16} />
        <span>Dashboard Home</span>
      </div>
      <h1 className="section-title" style={{ textAlign: 'left', marginBottom: '2rem' }}>
        {user ? `Welcome back, ${user.name}` : 'Welcome back'}
      </h1>
      
      <div className="glass" style={{ 
        padding: '3rem', 
        textAlign: 'center', 
        borderRadius: 'var(--radius-xl)',
        border: '1px dashed var(--primary)'
      }}>
        <ActivitySquare size={64} color="var(--primary-light)" style={{ margin: '0 auto 1.5rem auto' }} />
        <h2 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>
          {user?.role ? `${user.role} Quick Start` : 'Quick start'}
        </h2>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '560px', margin: '0 auto 2rem auto' }}>
          {user?.role === 'Receptionist' && 'View all booked patients and map them to their respective doctors in Smart Queue.'}
          {user?.role === 'Nurse' && 'Select patients in Digital EMR to record and update clinical vitals (temperature, weight, height, BP, SpO2).'}
          {user?.role === 'Doctor' && 'View your mapped patients along with nurse-recorded vitals in Smart Queue or open Digital EMR to write prescriptions.'}
          {(!user?.role || (user.role !== 'Receptionist' && user.role !== 'Nurse' && user.role !== 'Doctor')) &&
            'Use the sidebar to open your assigned workflow. Receptionists can map patients, nurses record vitals, and doctors consult their queue.'}
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          {(user?.role === 'Receptionist' || user?.role === 'Doctor' || user?.role === 'Admin') && (
            <button className="btn btn-primary" onClick={() => navigate('/dashboard/queue')}>
              <Users size={18} />
              {user?.role === 'Receptionist' ? 'Open Patient Mapping Queue' : 'View My Mapped Patients'}
              <ArrowRight size={16} />
            </button>
          )}
          <button className="btn btn-outline" onClick={() => navigate('/dashboard/emr')}>
            <FileText size={18} />
            {user?.role === 'Nurse' ? 'Record Patient Vitals (EMR)' : 'Open Digital EMR'}
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
