import React, { useState, useEffect } from 'react';
import { BedDouble, AlertCircle, CheckCircle2, Clock, X, Lock } from 'lucide-react';
import './BedModule.css';

const generateInitialBeds = () => {
  const icu = Array.from({ length: 12 }, (_, i) => ({
    id: `ICU-${i + 1}`,
    ward: 'icu',
    status: i < 8 ? 'occupied' : i === 8 ? 'cleaning' : 'available',
    patient: i < 8 ? `Patient ${i + 101}` : ''
  }));
  const general = Array.from({ length: 24 }, (_, i) => ({
    id: `GEN-${i + 1}`,
    ward: 'general',
    status: i < 15 ? 'occupied' : i < 18 ? 'cleaning' : 'available',
    patient: i < 15 ? `Patient ${i + 201}` : ''
  }));
  return [...icu, ...general];
};

const BedModule = () => {
  const [activeWard, setActiveWard] = useState('icu');
  const [beds, setBeds] = useState([]);
  const [stats, setStats] = useState({ total: 36, available: 13, occupied: 20, cleaning: 3 });
  const [currentUser, setCurrentUser] = useState({ name: 'Ward Staff', role: 'Staff' });
  const [selectedBed, setSelectedBed] = useState(null);
  const [editStatus, setEditStatus] = useState('');
  const [editPatient, setEditPatient] = useState('');
  const [refreshCounter, setRefreshCounter] = useState(0);

  // Load user details
  useEffect(() => {
    const saved = localStorage.getItem('currentUser');
    if (saved) setCurrentUser(JSON.parse(saved));
  }, []);

  // Fetch beds from database
  useEffect(() => {
    fetch('http://localhost:5000/api/beds')
      .then(res => res.json())
      .then(data => {
        if (data.beds) {
          setBeds(data.beds);
          setStats({
            total: data.stats.total || data.beds.length,
            available: data.stats.available || 0,
            occupied: data.stats.occupied || 0,
            cleaning: data.stats.cleaning || 0
          });
        }
      })
      .catch(err => {
        console.log('MySQL API offline, maintaining localStorage fallback beds.', err);
        const saved = localStorage.getItem('hospital_beds')
          ? JSON.parse(localStorage.getItem('hospital_beds'))
          : generateInitialBeds();
        setBeds(saved);
        setStats({
          total: saved.length,
          available: saved.filter(b => b.status === 'available').length,
          occupied: saved.filter(b => b.status === 'occupied').length,
          cleaning: saved.filter(b => b.status === 'cleaning').length
        });
      });
  }, [refreshCounter]);

  const currentBeds = beds.filter(b => b.ward === activeWard);

  const getStatusIcon = (status) => {
    switch(status) {
      case 'available': return <CheckCircle2 size={16} />;
      case 'occupied': return <AlertCircle size={16} />;
      case 'cleaning': return <Clock size={16} />;
      default: return null;
    }
  };

  const openModal = (bed) => {
    // Only Staff and Admin roles can update beds
    if (currentUser?.role !== 'Staff' && currentUser?.role !== 'Admin') {
      alert('🔒 Access Denied: Bed allocations can only be updated by Ward Staff members.');
      return;
    }
    setSelectedBed(bed);
    setEditStatus(bed.status);
    setEditPatient(bed.patient || '');
  };

  const handleUpdate = async () => {
    const payload = { status: editStatus, patient: editPatient };

    try {
      const response = await fetch(`http://localhost:5000/api/beds/${selectedBed.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setSelectedBed(null);
        setRefreshCounter(p => p + 1);
      } else {
        alert('Failed to update bed details on database.');
      }
    } catch (err) {
      console.log('Error updating bed on server:', err);
      // Offline fallback saving
      const updatedBeds = beds.map(b => b.id === selectedBed.id ? { ...b, status: editStatus, patient: editStatus === 'occupied' ? editPatient : '' } : b);
      setBeds(updatedBeds);
      localStorage.setItem('hospital_beds', JSON.stringify(updatedBeds));
      setStats({
        total: updatedBeds.length,
        available: updatedBeds.filter(b => b.status === 'available').length,
        occupied: updatedBeds.filter(b => b.status === 'occupied').length,
        cleaning: updatedBeds.filter(b => b.status === 'cleaning').length
      });
      setSelectedBed(null);
    }
  };

  return (
    <div className="module-container animate-fade-in relative">
      <div className="module-header">
        <div>
          <h1 className="module-title">Bed Management</h1>
          <p className="module-subtitle">
            {currentUser?.role === 'Staff' 
              ? 'Real-time bed tracking and allocations (Click a bed to modify status)' 
              : 'Real-time bed availability statistics (Read-Only Portal)'}
          </p>
        </div>
      </div>

      {/* Bed Statistics Grid */}
      <div className="bed-stats-grid">
        <div className="stat-card glass">
          <div className="stat-info">
            <span className="stat-label">Total Ward Beds</span>
            <span className="stat-value">{stats.total}</span>
          </div>
        </div>
        <div className="stat-card glass">
          <div className="stat-info">
            <span className="stat-label" style={{ color: 'var(--success)' }}>Available Beds</span>
            <span className="stat-value">{stats.available}</span>
          </div>
        </div>
        <div className="stat-card glass">
          <div className="stat-info">
            <span className="stat-label" style={{ color: 'var(--danger)' }}>Occupied Beds</span>
            <span className="stat-value">{stats.occupied}</span>
          </div>
        </div>
        <div className="stat-card glass">
          <div className="stat-info">
            <span className="stat-label" style={{ color: 'var(--warning)' }}>Cleaning / Maintenance</span>
            <span className="stat-value">{stats.cleaning}</span>
          </div>
        </div>
      </div>

      {/* Main Grid display */}
      <div className="bed-main-content glass">
        <div className="bed-tabs">
          <button 
            className={`tab-btn ${activeWard === 'icu' ? 'active' : ''}`}
            onClick={() => setActiveWard('icu')}
          >
            ICU Ward
          </button>
          <button 
            className={`tab-btn ${activeWard === 'general' ? 'active' : ''}`}
            onClick={() => setActiveWard('general')}
          >
            General Ward
          </button>
        </div>

        <div className="bed-grid">
          {currentBeds.map((bed) => (
            <div 
              className={`bed-card ${bed.status}`} 
              key={bed.id} 
              onClick={() => openModal(bed)} 
              style={{ cursor: currentUser?.role === 'Staff' || currentUser?.role === 'Admin' ? 'pointer' : 'default' }}
            >
              <div className="bed-icon">
                <BedDouble size={28} />
              </div>
              <div className="bed-details">
                <span className="bed-id">{bed.id}</span>
                <span className="bed-patient">{bed.patient || 'Empty'}</span>
              </div>
              <div className={`bed-status-badge ${bed.status}`}>
                {getStatusIcon(bed.status)}
                {bed.status.charAt(0).toUpperCase() + bed.status.slice(1)}
              </div>
              
              {/* Lock indicator for read-only roles */}
              {currentUser?.role !== 'Staff' && currentUser?.role !== 'Admin' && (
                <div style={{ position: 'absolute', top: 5, right: 5, opacity: 0.3 }} title="Read-Only">
                  <Lock size={12} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Update Bed Modal */}
      {selectedBed && (
        <div className="modal-overlay">
          <div className="modal-content glass">
            <div className="modal-header">
              <h3>Modify Bed Status: {selectedBed.id}</h3>
              <button className="btn-icon" onClick={() => setSelectedBed(null)}><X size={20} /></button>
            </div>
            <div className="modal-body form-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Allocation Status</label>
                <select 
                  value={editStatus} 
                  onChange={(e) => setEditStatus(e.target.value)} 
                  className="form-control"
                  style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', backgroundColor: 'var(--surface)' }}
                >
                  <option value="available">Available</option>
                  <option value="occupied">Occupied</option>
                  <option value="cleaning">Cleaning / Sanitizing</option>
                </select>
              </div>

              {editStatus === 'occupied' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>Admitted Patient Name</label>
                  <input 
                    type="text" 
                    value={editPatient} 
                    onChange={(e) => setEditPatient(e.target.value)} 
                    className="form-control" 
                    placeholder="Enter patient name..." 
                    style={{ padding: '0.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}
                  />
                </div>
              )}
            </div>
            <div className="modal-footer mt-4" style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
              <button className="btn btn-outline" onClick={() => setSelectedBed(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleUpdate}>Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BedModule;
