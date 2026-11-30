import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Clock, Plus, RefreshCw, AlertCircle, FileText, Activity } from 'lucide-react';
import './QueueModule.css';

const QueueModule = () => {
  const navigate = useNavigate();
  const [tokens, setTokens] = useState([]);
  const [doctorsList, setDoctorsList] = useState([]);
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('currentUser');
    return saved ? JSON.parse(saved) : { name: 'Staff Member', role: 'Staff', id: '' };
  });
  const [refreshCounter, setRefreshCounter] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');

  // Receptionist walk-in form state
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    phone: '',
    gender: 'Male',
    issue: '',
    doctorId: ''
  });

  // Load current user session
  useEffect(() => {
    const saved = localStorage.getItem('currentUser');
    if (saved) {
      setCurrentUser(JSON.parse(saved));
    }
  }, []);

  // Fetch doctors
  useEffect(() => {
    fetch('http://localhost:5000/api/doctors')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setDoctorsList(data);
        }
      })
      .catch(err => console.log('Error fetching doctors:', err));
  }, []);

  // Fetch queue / appointments
  useEffect(() => {
    fetch('http://localhost:5000/api/appointments')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          let appointments = data;

          // Filter if logged in as a Doctor
          if (currentUser?.role === 'Doctor') {
            appointments = data.filter(appt => String(appt.doctor_id) === String(currentUser.id));
          }

          // Map database structures to UI representations
          const mapped = appointments.map(appt => {
            const hasVitals = Boolean(appt.weight || appt.height || appt.bp || appt.spo2 || appt.temperature);
            let status = 'Waiting';
            if (!appt.doctor_id) {
              status = 'Awaiting Mapping';
            } else if (hasVitals) {
              status = 'Ready for Doctor';
            } else {
              status = 'Mapped (Awaiting Vitals)';
            }

            return {
              dbId: appt.id,
              bookingId: appt.booking_id,
              token: `Token #${appt.token_number}`,
              patientName: appt.patient_name,
              patientAge: appt.patient_age,
              patientPhone: appt.patient_phone,
              patientGender: appt.patient_gender,
              issue: appt.patient_issue,
              doctorName: appt.doctor_name || 'Unassigned',
              doctorId: appt.doctor_id || '',
              date: appt.appointment_date,
              slot: appt.appointment_slot,
              weight: appt.weight,
              height: appt.height,
              bp: appt.bp,
              spo2: appt.spo2,
              temperature: appt.temperature,
              hasVitals,
              status
            };
          });
          setTokens(mapped);
        }
      })
      .catch(err => {
        console.log('Backend API offline. Loading local seed data.', err);
        const fallback = [
          { bookingId: 'GH-100001', token: 'Token #14', patientName: 'Raj Kumar', patientAge: 42, patientGender: 'Male', patientPhone: '9876543210', issue: 'Chest checkup', status: 'Ready for Doctor', doctorName: 'Dr. Sarah Jenkins', doctorId: 'DR-01', date: 'Today', slot: '09:00 AM', weight: '72', height: '175', bp: '120/80', spo2: '98', temperature: '98.6', hasVitals: true },
          { bookingId: 'GH-100002', token: 'Token #23', patientName: 'Priya Singh', patientAge: 29, patientGender: 'Female', patientPhone: '9876501234', issue: 'Fever and cough', status: 'Awaiting Mapping', doctorName: 'Unassigned', doctorId: '', date: 'Today', slot: '09:30 AM', hasVitals: false }
        ];
        const filtered = currentUser?.role === 'Doctor'
          ? fallback.filter(t => String(t.doctorId) === String(currentUser.id))
          : fallback;
        setTokens(filtered);
      });
  }, [currentUser, refreshCounter]);

  // Handle Receptionist Walk-in Submit
  const handleWalkinSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.age || !formData.phone) {
      alert('Please fill in Name, Age, and Phone number.');
      return;
    }

    const randomId = 'GH-' + Math.floor(100000 + Math.random() * 900000);
    const randomToken = Math.floor(10 + Math.random() * 89);
    const dateFormatted = new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

    const payload = {
      booking_id: randomId,
      patient_name: formData.name,
      patient_age: parseInt(formData.age, 10),
      patient_phone: formData.phone,
      patient_gender: formData.gender,
      patient_issue: formData.issue || 'Walk-in consultation',
      doctor_id: formData.doctorId || null,
      appointment_date: dateFormatted,
      appointment_slot: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      token_number: randomToken
    };

    try {
      const response = await fetch('http://localhost:5000/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setFormData({ name: '', age: '', phone: '', gender: 'Male', issue: '', doctorId: '' });
        setRefreshCounter(prev => prev + 1);
        alert(`Successfully registered! Reference: ${randomId}, Token Assigned: #${randomToken}`);
      } else {
        alert('Server returned an error. Failed to save walk-in.');
      }
    } catch (err) {
      alert('Server is offline. Simulating local walk-in booking.');
      const selectedDoc = doctorsList.find(d => d.id === formData.doctorId);
      setTokens(prev => [
        {
          bookingId: randomId,
          token: `Token #${randomToken}`,
          patientName: formData.name,
          patientAge: formData.age,
          patientGender: formData.gender,
          patientPhone: formData.phone,
          issue: payload.patient_issue,
          status: formData.doctorId ? 'Mapped (Awaiting Vitals)' : 'Awaiting Mapping',
          doctorName: selectedDoc?.name || 'Unassigned',
          doctorId: formData.doctorId || '',
          date: dateFormatted,
          slot: payload.appointment_slot,
          hasVitals: false
        },
        ...prev
      ]);
      setFormData({ name: '', age: '', phone: '', gender: 'Male', issue: '', doctorId: '' });
    }
  };

  // Map / Re-assign Doctor from queue table (persisted to MySQL)
  const handleDoctorReassign = async (bookingId, newDocId) => {
    if (!bookingId) return;
    const selectedDoc = doctorsList.find(d => d.id === newDocId);

    // Optimistic UI update
    setTokens(prev => prev.map(t => {
      if (t.bookingId !== bookingId) return t;
      const nextStatus = !newDocId
        ? 'Awaiting Mapping'
        : t.hasVitals
          ? 'Ready for Doctor'
          : 'Mapped (Awaiting Vitals)';
      return {
        ...t,
        doctorId: newDocId,
        doctorName: selectedDoc?.name || 'Unassigned',
        status: nextStatus
      };
    }));

    try {
      const response = await fetch(`http://localhost:5000/api/appointments/${bookingId}/map-doctor`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doctor_id: newDocId || null })
      });

      if (response.ok) {
        setStatusMessage(
          newDocId
            ? `Mapped ${bookingId} to ${selectedDoc?.name || newDocId}`
            : `Unassigned doctor for ${bookingId}`
        );
        setTimeout(() => setStatusMessage(''), 3500);
      } else {
        alert('Failed to update doctor mapping on server.');
        setRefreshCounter(p => p + 1);
      }
    } catch (err) {
      console.log('Error reassigning doctor:', err);
    }
  };

  const isReceptionistOrAdmin = currentUser?.role === 'Receptionist' || currentUser?.role === 'Admin';

  return (
    <div className="module-container animate-fade-in">
      <div className="module-header">
        <div>
          <h1 className="module-title">
            {currentUser?.role === 'Doctor'
              ? 'My Mapped Patients & Vitals'
              : 'Receptionist Patient Queue & Doctor Mapping'}
          </h1>
          <p className="module-subtitle">
            {currentUser?.role === 'Doctor'
              ? `Showing patients mapped to ${currentUser.name} along with nurse-recorded vitals`
              : 'View all booked patients and map each patient to their respective doctor'}
          </p>
        </div>
        <button className="btn btn-outline" onClick={() => setRefreshCounter(p => p + 1)} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {statusMessage && (
        <div className="glass" style={{ padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--success)', backgroundColor: 'var(--success-light)', color: '#047857', fontWeight: 600 }}>
          {statusMessage}
        </div>
      )}

      <div className="queue-stats-grid">
        <div className="stat-card glass">
          <div className="stat-icon" style={{ backgroundColor: 'var(--primary-light)', color: 'var(--primary)' }}>
            <Users size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">{currentUser?.role === 'Doctor' ? 'My Mapped Patients' : 'Total Booked Patients'}</span>
            <span className="stat-value">{tokens.length}</span>
          </div>
        </div>
        
        <div className="stat-card glass">
          <div className="stat-icon" style={{ backgroundColor: 'var(--warning-light)', color: 'var(--warning)' }}>
            <Clock size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">{isReceptionistOrAdmin ? 'Awaiting Doctor Mapping' : 'Awaiting Nurse Vitals'}</span>
            <span className="stat-value">
              {isReceptionistOrAdmin
                ? tokens.filter(t => !t.doctorId).length
                : tokens.filter(t => !t.hasVitals).length}
            </span>
          </div>
        </div>

        <div className="stat-card glass ai-card">
          <div className="stat-icon" style={{ backgroundColor: 'var(--success-light)', color: 'var(--success)' }}>
            <Activity size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Vitals Recorded (Nurse)</span>
            <span className="stat-value">{tokens.filter(t => t.hasVitals).length}</span>
          </div>
        </div>
      </div>

      <div className="queue-content-grid">
        
        {/* Active Queue Table */}
        <div className="queue-table-container glass" style={{ overflowX: 'auto' }}>
          <div className="table-header">
            <h3>{currentUser?.role === 'Doctor' ? 'My Patient Roster' : 'All Booked Patients'}</h3>
          </div>
          <table className="queue-table">
            <thead>
              <tr>
                <th>Token & Slot</th>
                <th>Patient Details</th>
                <th>{isReceptionistOrAdmin ? 'Map to Doctor' : 'Assigned Doctor'}</th>
                <th>Nurse Vitals (Temp / Wt / Ht / BP / SpO2)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {tokens.length > 0 ? (
                tokens.map((token, index) => (
                  <tr key={token.bookingId || index}>
                    <td>
                      <div className="token-id">{token.token}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{token.date} • {token.slot}</div>
                      {token.bookingId && <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>{token.bookingId}</div>}
                    </td>
                    <td>
                      <div>
                        <strong>{token.patientName}</strong>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginLeft: '0.4rem' }}>
                          ({token.patientAge} yrs, {token.patientGender})
                        </span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>📞 {token.patientPhone}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', marginTop: '0.2rem' }}>
                        <strong>Issue:</strong> {token.issue || 'General consultation'}
                      </div>
                    </td>
                    <td>
                      {isReceptionistOrAdmin ? (
                        <select 
                          value={token.doctorId} 
                          onChange={(e) => handleDoctorReassign(token.bookingId, e.target.value)}
                          style={{
                            padding: '0.45rem 0.75rem',
                            borderRadius: 'var(--radius-sm)',
                            border: `1px solid ${token.doctorId ? 'var(--border-color)' : 'var(--warning)'}`,
                            backgroundColor: 'var(--surface)',
                            fontFamily: 'inherit',
                            fontSize: '0.85rem',
                            fontWeight: token.doctorId ? 500 : 600
                          }}
                        >
                          <option value="">-- Unassigned (Map to Doctor) --</option>
                          {doctorsList.map(doc => (
                            <option key={doc.id} value={doc.id}>{doc.name} ({doc.specialization})</option>
                          ))}
                        </select>
                      ) : (
                        <span>{token.doctorName}</span>
                      )}
                    </td>
                    <td>
                      {token.hasVitals ? (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', fontSize: '0.78rem' }}>
                          <span style={{ padding: '0.15rem 0.45rem', borderRadius: '4px', backgroundColor: 'rgba(0,118,138,0.08)', color: 'var(--primary)', fontWeight: 600 }}>
                            Temp: {token.temperature ? `${token.temperature}°F` : '--'}
                          </span>
                          <span style={{ padding: '0.15rem 0.45rem', borderRadius: '4px', backgroundColor: 'rgba(0,118,138,0.08)', color: 'var(--primary)', fontWeight: 600 }}>
                            Wt: {token.weight ? `${token.weight}kg` : '--'}
                          </span>
                          <span style={{ padding: '0.15rem 0.45rem', borderRadius: '4px', backgroundColor: 'rgba(0,118,138,0.08)', color: 'var(--primary)', fontWeight: 600 }}>
                            Ht: {token.height ? `${token.height}cm` : '--'}
                          </span>
                          <span style={{ padding: '0.15rem 0.45rem', borderRadius: '4px', backgroundColor: 'rgba(0,118,138,0.08)', color: 'var(--primary)', fontWeight: 600 }}>
                            BP: {token.bp || '--'}
                          </span>
                          <span style={{ padding: '0.15rem 0.45rem', borderRadius: '4px', backgroundColor: 'rgba(0,118,138,0.08)', color: 'var(--primary)', fontWeight: 600 }}>
                            SpO2: {token.spo2 ? `${token.spo2}%` : '--'}
                          </span>
                        </div>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>Pending Nurse Vitals</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'flex-start' }}>
                        <span className={`status-badge ${token.hasVitals ? 'in-consultation' : 'waiting'}`}>
                          {token.status}
                        </span>
                        {currentUser?.role === 'Doctor' && token.bookingId && (
                          <button
                            className="btn btn-outline"
                            style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}
                            onClick={() => navigate(`/dashboard/emr?bookingId=${encodeURIComponent(token.bookingId)}`)}
                          >
                            <FileText size={12} /> Open EMR
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-tertiary)' }}>
                    <AlertCircle size={32} style={{ marginBottom: '0.5rem', opacity: 0.5 }} />
                    <p>{currentUser?.role === 'Doctor' ? 'No patients mapped to you yet.' : 'No patients currently in queue.'}</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Sidebar: Receptionist Walk-in Register OR Doctor active counters */}
        <div className="queue-sidebar glass">
          {isReceptionistOrAdmin ? (
            <div>
              <h3 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
                <Plus size={18} style={{ marginRight: '0.25rem', verticalAlign: 'text-bottom' }} /> Register Walk-In
              </h3>
              <form onSubmit={handleWalkinSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Patient Full Name</label>
                  <input 
                    type="text" 
                    placeholder="Enter full name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    style={{ padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Age</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 35"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      style={{ padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                    />
                  </div>

                  <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Gender</label>
                    <select 
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      style={{ padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface)' }}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Phone Number</label>
                  <input 
                    type="tel" 
                    placeholder="Enter phone number"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    style={{ padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                  />
                </div>

                <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Symptom Description</label>
                  <textarea 
                    placeholder="e.g. Cough and throat pain"
                    rows="2"
                    value={formData.issue}
                    onChange={(e) => setFormData({ ...formData, issue: e.target.value })}
                    style={{ padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', resize: 'none', fontFamily: 'inherit' }}
                  />
                </div>

                <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>Map Doctor (Optional)</label>
                  <select 
                    value={formData.doctorId}
                    onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
                    style={{ padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface)' }}
                  >
                    <option value="">-- Map Later --</option>
                    {doctorsList.map(doc => (
                      <option key={doc.id} value={doc.id}>{doc.name} ({doc.specialization})</option>
                    ))}
                  </select>
                </div>

                <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem', width: '100%' }}>
                  <Plus size={16} /> Register Patient
                </button>
              </form>
            </div>
          ) : (
            <div>
              <h3>Active Doctor Counters</h3>
              <div className="counter-list">
                {doctorsList.slice(0, 4).map((doc, idx) => (
                  <div className="counter-item" key={doc.id}>
                    <div className="counter-details">
                      <span className="counter-name">Room {101 + idx} ({doc.specialization})</span>
                      <span className="counter-doctor">{doc.name}</span>
                    </div>
                    <span className="counter-status active">Active</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default QueueModule;
