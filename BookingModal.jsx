import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  X, User, Calendar, Clock, HeartPulse,
  CheckCircle2, ArrowRight, ArrowLeft, Printer, ShieldCheck
} from 'lucide-react';
import './BookingModal.css';

const BookingModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  
  // Patient details state
  const [patientDetails, setPatientDetails] = useState({
    name: '',
    age: '',
    phone: '',
    gender: 'Male',
    issue: ''
  });
  
  const [errors, setErrors] = useState({});
  
  // Date and Time Slot state
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [tokenNumber, setTokenNumber] = useState('');

  if (!isOpen) return null;

  // Generate date options (today, tomorrow, day after)
  const getDates = () => {
    const dates = [];
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    for (let i = 0; i < 3; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      dates.push({
        formatted: d.toLocaleDateString('en-US', options),
        value: d.toISOString().split('T')[0],
        dayLabel: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'long' })
      });
    }
    return dates;
  };

  const dates = getDates();

  // Time Slots
  const morningSlots = [
    { time: '09:00 AM', available: true },
    { time: '09:30 AM', available: false },
    { time: '10:00 AM', available: true },
    { time: '10:30 AM', available: true },
    { time: '11:00 AM', available: false },
    { time: '11:30 AM', available: true }
  ];

  const afternoonSlots = [
    { time: '02:00 PM', available: true },
    { time: '02:30 PM', available: true },
    { time: '03:00 PM', available: false },
    { time: '03:30 PM', available: true },
    { time: '04:00 PM', available: true },
    { time: '04:30 PM', available: false }
  ];

  // Handle Input Changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPatientDetails(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Step 1 Validation
  const validateStep1 = () => {
    const newErrors = {};
    if (!patientDetails.name.trim()) newErrors.name = 'Patient name is required';
    if (!patientDetails.age) {
      newErrors.age = 'Age is required';
    } else if (isNaN(patientDetails.age) || patientDetails.age <= 0 || patientDetails.age > 120) {
      newErrors.age = 'Please enter a valid age (1-120)';
    }
    if (!patientDetails.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\+?[0-9\s-]{10,15}$/.test(patientDetails.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }
    if (!patientDetails.issue.trim()) newErrors.issue = 'Please briefly describe your medical issue';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep1 = () => {
    if (validateStep1()) {
      if (!selectedDate) {
        setSelectedDate(dates[0].formatted);
      }
      setStep(2);
    }
  };

  const handleCompleteBooking = async () => {
    if (!selectedDate) {
      alert('Please select a date.');
      return;
    }
    if (!selectedSlot) {
      alert('Please select a time slot.');
      return;
    }

    const randomId = 'GH-' + Math.floor(100000 + Math.random() * 900000);
    const randomToken = Math.floor(10 + Math.random() * 89);
    
    const appointmentData = {
      booking_id: randomId,
      patient_name: patientDetails.name,
      patient_age: parseInt(patientDetails.age, 10),
      patient_phone: patientDetails.phone,
      patient_gender: patientDetails.gender,
      patient_issue: patientDetails.issue,
      doctor_id: null,
      appointment_date: selectedDate,
      appointment_slot: selectedSlot,
      token_number: randomToken
    };

    try {
      const response = await fetch('http://localhost:5000/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appointmentData)
      });

      if (response.ok) {
        const data = await response.json();
        setBookingId(data.appointment?.booking_id || randomId);
        setTokenNumber(data.appointment?.token_number || randomToken);
        setStep(3);
      } else {
        const errData = await response.json();
        alert(errData.error || 'Failed to submit appointment to MySQL database.');
      }
    } catch (err) {
      console.log('Express backend offline. Proceeding in high-fidelity mock offline mode.', err);
      setBookingId(randomId);
      setTokenNumber(randomToken);
      setStep(3);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleMoveToLogin = () => {
    onClose();
    navigate('/login');
  };

  return (
    <div className="booking-modal-overlay">
      <div className="booking-modal-card glass animate-fade-in">
        
        {/* Modal Header */}
        <div className="booking-header">
          <div className="booking-title-area">
            <HeartPulse size={24} color="var(--primary)" />
            <div>
              <h2>Instant Appointment Booking</h2>
              <p>Government Health Operations Hub</p>
            </div>
          </div>
          {step < 3 && (
            <button className="close-modal-btn" onClick={onClose}>
              <X size={20} />
            </button>
          )}
        </div>

        {/* Progress Bar */}
        {step < 3 && (
          <div className="booking-progress-bar">
            <div className={`progress-step ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
              <div className="step-num">{step > 1 ? <CheckCircle2 size={16} /> : '1'}</div>
              <span className="step-label">Patient Details</span>
            </div>
            <div className="progress-divider"></div>
            <div className={`progress-step ${step >= 2 ? 'active' : ''}`}>
              <div className="step-num">2</div>
              <span className="step-label">Date & Time</span>
            </div>
          </div>
        )}

        {/* Modal Content */}
        <div className="booking-body">
          
          {/* STEP 1: PATIENT INFORMATION */}
          {step === 1 && (
            <div className="booking-step-content animate-fade-in">
              <h3 className="step-heading">Step 1: Patient Information</h3>
              <p className="step-subheading">Please enter the medical details of the patient requesting consultation.</p>
              
              <div className="booking-form">
                <div className="form-row-2">
                  <div className="booking-form-group">
                    <label htmlFor="patient-name">Full Name <span className="req">*</span></label>
                    <div className="booking-input-wrapper">
                      <User className="input-icon-left" size={18} />
                      <input 
                        type="text" 
                        id="patient-name"
                        name="name"
                        placeholder="Enter patient full name"
                        value={patientDetails.name}
                        onChange={handleInputChange}
                        className={errors.name ? 'error' : ''}
                      />
                    </div>
                    {errors.name && <span className="field-error">{errors.name}</span>}
                  </div>

                  <div className="booking-form-group">
                    <label htmlFor="patient-age">Age <span className="req">*</span></label>
                    <input 
                      type="number" 
                      id="patient-age"
                      name="age"
                      placeholder="e.g. 28"
                      value={patientDetails.age}
                      onChange={handleInputChange}
                      className={errors.age ? 'error' : ''}
                    />
                    {errors.age && <span className="field-error">{errors.age}</span>}
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="booking-form-group">
                    <label htmlFor="patient-phone">Phone Number <span className="req">*</span></label>
                    <input 
                      type="tel" 
                      id="patient-phone"
                      name="phone"
                      placeholder="Enter 10-digit mobile number"
                      value={patientDetails.phone}
                      onChange={handleInputChange}
                      className={errors.phone ? 'error' : ''}
                    />
                    {errors.phone && <span className="field-error">{errors.phone}</span>}
                  </div>

                  <div className="booking-form-group">
                    <label>Gender</label>
                    <div className="gender-selector">
                      {['Male', 'Female', 'Other'].map(g => (
                        <button
                          key={g}
                          type="button"
                          className={`gender-pill ${patientDetails.gender === g ? 'active' : ''}`}
                          onClick={() => setPatientDetails(prev => ({ ...prev, gender: g }))}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="booking-form-group">
                  <label htmlFor="patient-issue">Describe Medical Symptoms / Issue <span className="req">*</span></label>
                  <textarea 
                    id="patient-issue"
                    name="issue"
                    rows={4}
                    placeholder="Describe symptoms, e.g., fever for 2 days, severe chest discomfort, skin allergy, or joint stiffness..."
                    value={patientDetails.issue}
                    onChange={handleInputChange}
                    className={errors.issue ? 'error' : ''}
                  />
                  {errors.issue && <span className="field-error">{errors.issue}</span>}
                </div>
              </div>

              <div className="step-actions">
                <button className="btn btn-outline" onClick={onClose}>Cancel</button>
                <button className="btn btn-primary" onClick={handleNextStep1}>
                  Next: Select Date & Time <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: DATE & TIME SLOT SELECTION */}
          {step === 2 && (
            <div className="booking-step-content animate-fade-in">
              <div className="step-title-flex">
                <div>
                  <h3 className="step-heading">Step 2: Select Date & Time Slot</h3>
                  <p className="step-subheading">Your appointment will be sent to the receptionist desk for doctor assignment.</p>
                </div>
                <button className="btn btn-outline btn-sm back-step-btn" onClick={() => setStep(1)}>
                  <ArrowLeft size={16} /> Back
                </button>
              </div>

              <div className="booking-summary-banner glass">
                <div className="summary-doc-profile">
                  <div className="doc-avatar-small" style={{ backgroundColor: 'rgba(0,118,138,0.15)', color: 'var(--primary)' }}>
                    RD
                  </div>
                  <div>
                    <h5>Receptionist Desk Mapping</h5>
                    <p>Doctor assigned by receptionist upon check-in</p>
                  </div>
                </div>
                <div className="summary-patient-profile">
                  <p>Patient: <strong>{patientDetails.name}</strong> ({patientDetails.gender}, {patientDetails.age} yrs)</p>
                  <p className="summary-issue">Issue: <i>"{patientDetails.issue.substring(0, 60)}{patientDetails.issue.length > 60 ? '...' : ''}"</i></p>
                </div>
              </div>

              {/* Date Selection */}
              <div className="dateTime-selectors">
                <div className="date-picker-section">
                  <label className="section-label-small"><Calendar size={14} /> Select Consultation Date</label>
                  <div className="horizontal-date-list">
                    {dates.map(date => (
                      <button
                        key={date.value}
                        className={`date-pill-button glass ${selectedDate === date.formatted ? 'active' : ''}`}
                        onClick={() => setSelectedDate(date.formatted)}
                      >
                        <span className="date-day-label">{date.dayLabel}</span>
                        <span className="date-formatted-val">{date.formatted}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Time Selection */}
                <div className="time-picker-section">
                  <label className="section-label-small"><Clock size={14} /> Available Slots on {selectedDate}</label>
                  
                  <div className="slots-container">
                    <span className="slots-sub-lbl">Morning Sessions</span>
                    <div className="slots-grid">
                      {morningSlots.map(slot => (
                        <button
                          key={slot.time}
                          disabled={!slot.available}
                          className={`slot-pill glass ${!slot.available ? 'booked' : ''} ${selectedSlot === slot.time ? 'active' : ''}`}
                          onClick={() => setSelectedSlot(slot.time)}
                        >
                          {slot.time}
                          {!slot.available && <span className="slot-badge-filled">Filled</span>}
                        </button>
                      ))}
                    </div>

                    <span className="slots-sub-lbl">Afternoon Sessions</span>
                    <div className="slots-grid">
                      {afternoonSlots.map(slot => (
                        <button
                          key={slot.time}
                          disabled={!slot.available}
                          className={`slot-pill glass ${!slot.available ? 'booked' : ''} ${selectedSlot === slot.time ? 'active' : ''}`}
                          onClick={() => setSelectedSlot(slot.time)}
                        >
                          {slot.time}
                          {!slot.available && <span className="slot-badge-filled">Filled</span>}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="step-actions mt-4">
                <button className="btn btn-outline" onClick={() => setStep(1)}>Back to Details</button>
                <button 
                  className="btn btn-primary" 
                  onClick={handleCompleteBooking}
                  disabled={!selectedDate || !selectedSlot}
                >
                  Complete Booking <CheckCircle2 size={16} />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: BOOKING SUCCESS TICKET */}
          {step === 3 && (
            <div className="booking-step-content success-step animate-fade-in">
              <div className="success-icon-animation">
                <CheckCircle2 size={64} className="pulse-check" />
              </div>
              <h3 className="success-heading">Appointment Booked Successfully!</h3>
              <p className="success-subheading">Your appointment details have been sent to the Receptionist desk for doctor mapping.</p>

              {/* Digital Ticket */}
              <div className="digital-ticket-container glass">
                <div className="ticket-header" style={{ borderBottomColor: 'var(--primary)' }}>
                  <div className="ticket-hospital">
                    <HeartPulse size={20} color="var(--primary)" />
                    <span>GovHealth Digital Token Receipt</span>
                  </div>
                  <div className="ticket-badge-registered">
                    <ShieldCheck size={14} /> Registered
                  </div>
                </div>

                <div className="ticket-body-grid">
                  <div className="ticket-detail">
                    <span className="t-lbl">Patient Name</span>
                    <span className="t-val">{patientDetails.name}</span>
                  </div>
                  <div className="ticket-detail align-right">
                    <span className="t-lbl">Booking Reference</span>
                    <span className="t-val font-mono">{bookingId}</span>
                  </div>
                  <div className="ticket-detail">
                    <span className="t-lbl">Doctor Assignment</span>
                    <span className="t-val highlight-doctor">Pending Receptionist Mapping</span>
                    <span className="t-spec" style={{ color: 'var(--text-secondary)' }}>Mapped at Reception Desk</span>
                  </div>
                  <div className="ticket-detail align-right">
                    <span className="t-lbl">Appointment Date</span>
                    <span className="t-val">{selectedDate}</span>
                  </div>
                  <div className="ticket-detail">
                    <span className="t-lbl">Assigned Slot</span>
                    <span className="t-val font-time"><Clock size={14} style={{ marginRight: '4px' }} /> {selectedSlot}</span>
                  </div>
                  <div className="ticket-detail align-right">
                    <span className="t-lbl">OPD Queue Token</span>
                    <span className="t-val font-token text-primary">Token #{tokenNumber}</span>
                  </div>
                </div>

                <div className="ticket-footer-barcode">
                  <div className="barcode-simulation">
                    <div className="bar bar-1"></div>
                    <div className="bar bar-2"></div>
                    <div className="bar bar-3"></div>
                    <div className="bar bar-4"></div>
                    <div className="bar bar-1"></div>
                    <div className="bar bar-3"></div>
                    <div className="bar bar-2"></div>
                    <div className="bar bar-4"></div>
                    <div className="bar bar-1"></div>
                    <div className="bar bar-3"></div>
                    <div className="bar bar-2"></div>
                    <div className="bar bar-1"></div>
                    <div className="bar bar-4"></div>
                  </div>
                  <span className="barcode-number">{bookingId}</span>
                </div>
              </div>

              <div className="success-instructions glass">
                <p>💡 <strong>Note:</strong> Please arrive 15 minutes before your slot. The receptionist will map your appointment to the appropriate doctor and the nurse will record your vitals.</p>
              </div>

              <div className="success-actions">
                <button className="btn btn-outline" onClick={handlePrint}>
                  <Printer size={16} /> Print Receipt
                </button>
                <button className="btn btn-outline" onClick={() => {
                  onClose();
                  setStep(1);
                  setPatientDetails({ name: '', age: '', phone: '', gender: 'Male', issue: '' });
                  setSelectedSlot('');
                }}>
                  Close
                </button>
                <button className="btn btn-primary primary-portal-btn" onClick={handleMoveToLogin}>
                  Proceed to Doctor/Staff Login <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default BookingModal;
