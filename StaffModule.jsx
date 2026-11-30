import React from 'react';
import { UserCheck, Clock, Briefcase, Calendar } from 'lucide-react';
import './StaffModule.css';

const StaffModule = () => {
  const staffData = [
    { id: 'DR-01', name: 'Dr. Sarah Jenkins', role: 'Chief Medical Officer', status: 'On Duty', shift: '08:00 AM - 04:00 PM', department: 'Administration' },
    { id: 'DR-15', name: 'Dr. Rajesh Kumar', role: 'Senior Surgeon', status: 'In Surgery', shift: '10:00 AM - 08:00 PM', department: 'Surgery' },
    { id: 'NR-42', name: 'Nurse Priya M.', role: 'Head Nurse', status: 'On Duty', shift: '06:00 AM - 02:00 PM', department: 'ICU' },
    { id: 'ST-88', name: 'Amit Patel', role: 'Lab Technician', status: 'Off Duty', shift: '10:00 PM - 06:00 AM', department: 'Pathology' },
  ];

  return (
    <div className="module-container animate-fade-in">
      <div className="module-header">
        <div>
          <h1 className="module-title">Staff Monitoring</h1>
          <p className="module-subtitle">Track attendance, shifts, and duty allocation</p>
        </div>
      </div>

      <div className="staff-stats-grid">
        <div className="stat-card glass">
          <div className="stat-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
            <UserCheck size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Staff Present</span>
            <span className="stat-value">142 / 180</span>
          </div>
        </div>
        <div className="stat-card glass">
          <div className="stat-icon" style={{ backgroundColor: 'var(--success-light)', color: 'var(--success)' }}>
            <Clock size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">On-Time Arrival Rate</span>
            <span className="stat-value">94%</span>
          </div>
        </div>
      </div>

      <div className="staff-table-container glass">
        <div className="table-header">
          <h3>Active Duty Roster</h3>
          <button className="btn btn-outline" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <Calendar size={16} /> Manage Schedule
          </button>
        </div>
        
        <table className="staff-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Role</th>
              <th>Department</th>
              <th>Shift</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {staffData.map((staff) => (
              <tr key={staff.id}>
                <td className="staff-id">{staff.id}</td>
                <td className="staff-name">{staff.name}</td>
                <td>{staff.role}</td>
                <td>{staff.department}</td>
                <td>{staff.shift}</td>
                <td>
                  <span className={`status-badge ${staff.status.replace(' ', '-').toLowerCase()}`}>
                    {staff.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StaffModule;
