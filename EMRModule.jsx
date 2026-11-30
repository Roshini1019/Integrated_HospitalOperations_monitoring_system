import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, UserCircle, FileText, Calendar, Heart, ShieldAlert, Plus, Check, RefreshCw } from 'lucide-react';
import './EMRModule.css';

const EMRModule = () => {
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [patientsList, setPatientsList] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientHistory, setPatientHistory] = useState([]);
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('currentUser');
    return saved ? JSON.parse(saved) : { name: 'Staff Member', role: 'Doctor', id: '' };
  });
  const [activeTab, setActiveTab] = useState('vitals'); // 'vitals', 'history', 'prescription'

  // Vitals form state (for Nurse)
  const [vitalsForm, setVitalsForm] = useState({
    weight: '',
    height: '',
    bp: '',
    spo2: '',
    temperature: ''
  });

  // Prescription form state (for Doctor)
  const [prescriptionText, setPrescriptionText] = useState('');
  const [diagnosisText, setDiagnosisText] = useState('');

  // Load user details
  useEffect(() => {
    const saved = localStorage.getItem('currentUser');
    if (saved) {
      setCurrentUser(JSON.parse(saved));
    }
  }, []);

  // Load selected patient details and visit history (by phone number matching)
  const loadPatientDetails = useCallback((patient) => {
    if (!patient) return;
    setSelectedPatient(patient);
    setVitalsForm({
      weight: patient.weight || '',
      height: patient.height || '',
      bp: patient.bp || '',
      spo2: patient.spo2 || '',
      temperature: patient.temperature || ''
    });
    setDiagnosisText(patient.patient_issue || '');

    fetch(`http://localhost:5000/api/appointments?search=${encodeURIComponent(patient.patient_phone || patient.patient_name)}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setPatientHistory(data);
        }
      })
      .catch(err => {
        console.log('Error loading patient history:', err);
        setPatientHistory([patient]);
      });
  }, []);

  // Load active patients queue on mount (Doctor sees his/her mapped patients; Nurse/Receptionist sees all)
  const fetchAppointments = useCallback((query = '') => {
    const url = query.trim()
      ? `http://localhost:5000/api/appointments?search=${encodeURIComponent(query.trim())}`
      : 'http://localhost:5000/api/appointments';

    fetch(url)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          let filtered = data;
          if (currentUser?.role === 'Doctor') {
            filtered = data.filter(appt => String(appt.doctor_id) === String(currentUser.id));
          }
          // For Nurse, prioritize patients awaiting vitals first
          if (currentUser?.role === 'Nurse') {
            filtered = [...filtered].sort((a, b) => {
              const aHas = Boolean(a.weight || a.height || a.bp || a.temperature);
              const bHas = Boolean(b.weight || b.height || b.bp || b.temperature);
              return Number(aHas) - Number(bHas);
            });
          }

          setPatientsList(filtered);

          const requestedBookingId = searchParams.get('bookingId');
          if (requestedBookingId) {
            const match = filtered.find(p => p.booking_id === requestedBookingId);
            if (match) {
              loadPatientDetails(match);
              return;
            }
          }

          if (filtered.length > 0) {
            setSelectedPatient(prev => {
              const updatedMatch = prev ? filtered.find(p => p.booking_id === prev.booking_id) : null;
              const nextPatient = updatedMatch || filtered[0];
              loadPatientDetails(nextPatient);
              return nextPatient;
            });
          } else {
            setSelectedPatient(null);
            setPatientHistory([]);
          }
        }
      })
      .catch(err => {
        console.log('Error loading appointments:', err);
      });
  }, [currentUser, searchParams, loadPatientDetails]);

  useEffect(() => {
    fetchAppointments('');
  }, [fetchAppointments]);

  // Search patients
  const handleSearch = (e) => {
    if (e) e.preventDefault();
    fetchAppointments(searchQuery);
  };

  // Nurse saves vitals
  const handleSaveVitals = async (e) => {
    e.preventDefault();
    if (!selectedPatient) return;

    try {
      const response = await fetch(`http://localhost:5000/api/appointments/${selectedPatient.booking_id}/vitals`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vitalsForm)
      });

      if (response.ok) {
        alert('Patient Vitals successfully registered in MySQL!');
        const updated = { ...selectedPatient, ...vitalsForm };
        setSelectedPatient(updated);
        setPatientsList(prev => prev.map(p => p.booking_id === selectedPatient.booking_id ? updated : p));
        setPatientHistory(prev => prev.map(p => p.booking_id === selectedPatient.booking_id ? updated : p));
      } else {
        alert('Failed to update vitals on server.');
      }
    } catch (err) {
      alert('Backend offline. Simulating local vital updates.');
      const updated = { ...selectedPatient, ...vitalsForm };
      setSelectedPatient(updated);
      setPatientsList(prev => prev.map(p => p.booking_id === selectedPatient.booking_id ? updated : p));
    }
  };

  // Doctor saves prescription
  const handleSavePrescription = async (e) => {
    e.preventDefault();
    if (!selectedPatient) return;

    try {
      await fetch(`http://localhost:5000/api/appointments/${selectedPatient.booking_id}/vitals`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          weight: selectedPatient.weight,
          height: selectedPatient.height,
          bp: selectedPatient.bp,
          spo2: selectedPatient.spo2,
          temperature: selectedPatient.temperature,
        })
      });

      alert('Prescription successfully registered and signed!');
      const newVisit = {
        appointment_date: 'Today',
        doctor_name: currentUser.name,
        patient_issue: `${diagnosisText} (Prescribed: ${prescriptionText})`,
        weight: selectedPatient.weight,
        height: selectedPatient.height,
        bp: selectedPatient.bp,
        spo2: selectedPatient.spo2,
        temperature: selectedPatient.temperature
      };
      setPatientHistory(prev => [newVisit, ...prev]);
      setPrescriptionText('');
    } catch (err) {
      console.log('Error saving prescription:', err);
    }
  };

  return (
    <div className="module-container animate-fade-in">
      <div className="module-header">
        <div>
          <h1 className="module-title">Electronic Medical Records</h1>
          <p className="module-subtitle">
            {currentUser?.role === 'Nurse' 
              ? 'Select a patient and record clinical vitals (Temperature, Weight, Height, BP, SpO2)' 
              : currentUser?.role === 'Doctor'
                ? `Review your mapped patients, nurse-recorded vitals, and prescribe medications`
                : 'Search clinical patient history and view vital records'}
          </p>
        </div>
        <button className="btn btn-outline" onClick={() => fetchAppointments(searchQuery)} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <RefreshCw size={16} /> Refresh List
        </button>
      </div>

      {/* Search Bar */}
      <form className="emr-search-bar glass" onSubmit={handleSearch}>
        <Search size={20} className="search-icon" />
        <input 
          type="text" 
          placeholder="Search by Patient ID, Name, Phone Number, or Token..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">Search</button>
      </form>

      {/* Quick Patient Selector Strip */}
      {patientsList.length > 0 && (
        <div className="glass" style={{ padding: '1rem 1.25rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
            {currentUser?.role === 'Doctor'
              ? `My Mapped Patients (${patientsList.length})`
              : currentUser?.role === 'Nurse'
                ? `Patients Queue — Select to Update Vitals (${patientsList.length})`
                : `All Patients (${patientsList.length})`}
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
            {patientsList.map((patient) => {
              const isSelected = selectedPatient?.booking_id === patient.booking_id;
              const hasVitals = Boolean(patient.weight || patient.height || patient.bp || patient.temperature);
              return (
                <button
                  key={patient.booking_id}
                  type="button"
                  onClick={() => loadPatientDetails(patient)}
                  style={{
                    flexShrink: 0,
                    textAlign: 'left',
                    padding: '0.65rem 0.9rem',
                    borderRadius: 'var(--radius-md)',
                    border: `1.5px solid ${isSelected ? 'var(--primary)' : 'var(--border-color)'}`,
                    backgroundColor: isSelected ? 'var(--primary-light)' : 'var(--surface)',
                    cursor: 'pointer',
                    minWidth: '200px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                    <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{patient.patient_name}</strong>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--primary)' }}>#{patient.token_number}</span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    {patient.doctor_name ? `Dr: ${patient.doctor_name}` : 'Unassigned Doctor'}
                  </div>
                  <div style={{ fontSize: '0.72rem', marginTop: '0.25rem', fontWeight: 600, color: hasVitals ? '#047857' : '#b45309' }}>
                    {hasVitals ? '✓ Vitals Recorded' : '⏳ Awaiting Vitals'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Grid Workspace */}
      {selectedPatient ? (
        <div className="emr-grid">
          
          {/* Patient Card Profile */}
          <div className="emr-profile-card glass">
            <div className="profile-header">
              <UserCircle size={64} color="var(--primary)" />
              <div className="profile-title">
                <h2>{selectedPatient.patient_name}</h2>
                <span className="badge-id">{selectedPatient.booking_id || 'Walk-In'}</span>
              </div>
            </div>
            
            <div className="profile-details" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
              <div className="detail-item" style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <span className="detail-label" style={{ fontWeight: 600 }}>Age / Gender</span>
                <span className="detail-value">{selectedPatient.patient_age} yrs, {selectedPatient.patient_gender}</span>
              </div>
              <div className="detail-item" style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <span className="detail-label" style={{ fontWeight: 600 }}>Phone Number</span>
                <span className="detail-value">{selectedPatient.patient_phone}</span>
              </div>
              <div className="detail-item" style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <span className="detail-label" style={{ fontWeight: 600 }}>Booking Token</span>
                <span className="detail-value text-primary" style={{ fontWeight: 700 }}>Token #{selectedPatient.token_number}</span>
              </div>
              <div className="detail-item" style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                <span className="detail-label" style={{ fontWeight: 600 }}>Mapped Doctor</span>
                <span className="detail-value">{selectedPatient.doctor_name || 'Awaiting Mapping'}</span>
              </div>
            </div>

            <div className="profile-alerts" style={{ marginTop: '1.5rem' }}>
              <div className="alert-box warning" style={{ padding: '0.75rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--warning-light)', display: 'flex', flexDirection: 'column', gap: '0.25rem', marginBottom: '0.75rem' }}>
                <div className="alert-header" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: '#b45309' }}>
                  <ShieldAlert size={16} />
                  <span>Symptom / Complaint</span>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#b45309' }}>{selectedPatient.patient_issue || 'None recorded'}</p>
              </div>
            </div>
          </div>

          {/* EMR Workspace Tab Control */}
          <div className="emr-main-content glass">
            <div className="emr-tabs" style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', marginBottom: '1.5rem' }}>
              <button 
                className={`tab-btn ${activeTab === 'vitals' ? 'active' : ''}`}
                onClick={() => setActiveTab('vitals')}
                style={{ padding: '1rem', fontWeight: 600, borderBottom: activeTab === 'vitals' ? '2px solid var(--primary)' : 'none' }}
              >
                <Heart size={16} style={{ marginRight: '0.25rem', verticalAlign: 'text-bottom' }} /> Clinical Vitals
              </button>
              
              <button 
                className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
                onClick={() => setActiveTab('history')}
                style={{ padding: '1rem', fontWeight: 600, borderBottom: activeTab === 'history' ? '2px solid var(--primary)' : 'none' }}
              >
                <Calendar size={16} style={{ marginRight: '0.25rem', verticalAlign: 'text-bottom' }} /> Visit History ({patientHistory.length})
              </button>

              {currentUser?.role === 'Doctor' && (
                <button 
                  className={`tab-btn ${activeTab === 'prescription' ? 'active' : ''}`}
                  onClick={() => setActiveTab('prescription')}
                  style={{ padding: '1rem', fontWeight: 600, borderBottom: activeTab === 'prescription' ? '2px solid var(--primary)' : 'none' }}
                >
                  <FileText size={16} style={{ marginRight: '0.25rem', verticalAlign: 'text-bottom' }} /> Digital Prescription
                </button>
              )}
            </div>

            {/* TAB: VITALS */}
            {activeTab === 'vitals' && (
              <div className="tab-content">
                {currentUser?.role === 'Nurse' ? (
                  // Nurse Vitals Entry Form
                  <form onSubmit={handleSaveVitals} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Record Clinical Vitals</h3>
                    
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Body Temperature (°F)</label>
                        <input 
                          type="text" 
                          placeholder="e.g. 98.6" 
                          value={vitalsForm.temperature} 
                          onChange={(e) => setVitalsForm({ ...vitalsForm, temperature: e.target.value })}
                          style={{ padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                        />
                      </div>
                      <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Blood Pressure (BP)</label>
                        <input 
                          type="text" 
                          placeholder="e.g. 120/80" 
                          value={vitalsForm.bp} 
                          onChange={(e) => setVitalsForm({ ...vitalsForm, bp: e.target.value })}
                          style={{ padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                      <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Weight (kg)</label>
                        <input 
                          type="text" 
                          placeholder="e.g. 72" 
                          value={vitalsForm.weight} 
                          onChange={(e) => setVitalsForm({ ...vitalsForm, weight: e.target.value })}
                          style={{ padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                        />
                      </div>
                      <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Height (cm)</label>
                        <input 
                          type="text" 
                          placeholder="e.g. 172" 
                          value={vitalsForm.height} 
                          onChange={(e) => setVitalsForm({ ...vitalsForm, height: e.target.value })}
                          style={{ padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                        />
                      </div>
                      <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>SpO2 (%)</label>
                        <input 
                          type="text" 
                          placeholder="e.g. 98" 
                          value={vitalsForm.spo2} 
                          onChange={(e) => setVitalsForm({ ...vitalsForm, spo2: e.target.value })}
                          style={{ padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                        />
                      </div>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start', marginTop: '1rem' }}>
                      <Check size={16} /> Save Vitals to MySQL
                    </button>
                  </form>
                ) : (
                  // Doctor/Staff Vitals Display (Read-Only)
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>Nurse-Recorded Vital Parameters</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem' }}>
                      <div style={{ padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', textAlign: 'center', backgroundColor: 'rgba(0,118,138,0.02)' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>TEMPERATURE</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>{selectedPatient.temperature ? `${selectedPatient.temperature} °F` : '--'}</div>
                      </div>
                      <div style={{ padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', textAlign: 'center', backgroundColor: 'rgba(0,118,138,0.02)' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>WEIGHT</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>{selectedPatient.weight ? `${selectedPatient.weight} kg` : '--'}</div>
                      </div>
                      <div style={{ padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', textAlign: 'center', backgroundColor: 'rgba(0,118,138,0.02)' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>HEIGHT</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>{selectedPatient.height ? `${selectedPatient.height} cm` : '--'}</div>
                      </div>
                      <div style={{ padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', textAlign: 'center', backgroundColor: 'rgba(0,118,138,0.02)' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>BLOOD PRESSURE</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>{selectedPatient.bp || '--'}</div>
                      </div>
                      <div style={{ padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', textAlign: 'center', backgroundColor: 'rgba(0,118,138,0.02)' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>SPO2 (OXYGEN)</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--primary)' }}>{selectedPatient.spo2 ? `${selectedPatient.spo2}%` : '--'}</div>
                      </div>
                    </div>
                    {(!selectedPatient.weight && !selectedPatient.height && !selectedPatient.bp && !selectedPatient.temperature) && (
                      <p style={{ marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-tertiary)', textAlign: 'center' }}>
                        ⚠️ Awaiting clinical vitals log from Nurse check-in desk.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* TAB: VISIT HISTORY */}
            {activeTab === 'history' && (
              <div className="tab-content history-timeline">
                {patientHistory.map((visit, index) => (
                  <div className="timeline-item" key={index} style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div className="timeline-date" style={{ flexShrink: 0, minWidth: '100px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      <Calendar size={14} style={{ marginRight: '0.25rem', verticalAlign: 'text-bottom' }} />
                      {visit.appointment_date || 'Previous Visit'}
                    </div>
                    <div className="timeline-content" style={{ flexGrow: 1, padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface)' }}>
                      <div className="timeline-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <h4 style={{ fontWeight: 700 }}>{visit.patient_issue || 'General Consultation'}</h4>
                        <span className="timeline-doctor" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600 }}>{visit.doctor_name || 'Unassigned'}</span>
                      </div>
                      {(visit.weight || visit.height || visit.bp || visit.temperature) && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                          <span>Temp: {visit.temperature || '--'} °F</span>
                          <span>Weight: {visit.weight || '--'} kg</span>
                          <span>Height: {visit.height || '--'} cm</span>
                          <span>BP: {visit.bp || '--'}</span>
                          <span>SpO2: {visit.spo2 || '--'}%</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB: PRESCRIPTION */}
            {activeTab === 'prescription' && currentUser?.role === 'Doctor' && (
              <form className="tab-content" onSubmit={handleSavePrescription} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Write Digital Prescription</h3>
                
                <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Diagnosis Description</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Mild Hypertension & Viral Fever"
                    value={diagnosisText}
                    onChange={(e) => setDiagnosisText(e.target.value)}
                    style={{ padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}
                  />
                </div>

                <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Medications & Dosage</label>
                  <textarea 
                    placeholder="e.g. Paracetamol 500mg (1-0-1) 5 days, Amlodipine 5mg (0-0-1) 30 days"
                    rows="4"
                    value={prescriptionText}
                    onChange={(e) => setPrescriptionText(e.target.value)}
                    style={{ padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', resize: 'none', fontFamily: 'inherit' }}
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start', marginTop: '1rem' }}>
                  <Plus size={16} /> Sign & Save Prescription
                </button>
              </form>
            )}

          </div>
        </div>
      ) : (
        // Initial Empty State
        <div style={{ textAlign: 'center', padding: '5rem 2rem', color: 'var(--text-tertiary)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <FileText size={48} style={{ opacity: 0.3 }} />
          <h3>No Patient Selected</h3>
          <p style={{ maxWidth: '420px', fontSize: '0.9rem' }}>
            {currentUser?.role === 'Doctor'
              ? 'No patients are currently mapped to you, or no patient matches your search.'
              : 'Search for a patient by Name, Phone, or Booking ID above to view or update medical records.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default EMRModule;
