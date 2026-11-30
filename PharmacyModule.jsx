import React from 'react';
import { Pill, AlertTriangle, Check, Search, TrendingUp } from 'lucide-react';
import './PharmacyModule.css';

const PharmacyModule = () => {
  const inventory = [
    { id: 'MED-001', name: 'Paracetamol 500mg', stock: 1250, unit: 'Tablets', status: 'optimal', autoReorder: true },
    { id: 'MED-002', name: 'Amoxicillin 250mg', stock: 45, unit: 'Bottles', status: 'low', autoReorder: true },
    { id: 'MED-003', name: 'Ibuprofen 400mg', stock: 850, unit: 'Tablets', status: 'optimal', autoReorder: false },
    { id: 'MED-004', name: 'Insulin Glargine', stock: 12, unit: 'Vials', status: 'critical', autoReorder: true },
    { id: 'MED-005', name: 'Azithromycin 500mg', stock: 320, unit: 'Tablets', status: 'optimal', autoReorder: true },
  ];

  return (
    <div className="module-container animate-fade-in">
      <div className="module-header">
        <div>
          <h1 className="module-title">Pharmacy Inventory</h1>
          <p className="module-subtitle">Intelligent stock monitoring and automated reordering</p>
        </div>
      </div>

      <div className="pharmacy-stats-grid">
        <div className="stat-card glass ai-card">
          <div className="stat-icon" style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)', color: '#8b5cf6' }}>
            <TrendingUp size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">AI Demand Forecast</span>
            <span className="stat-value" style={{ fontSize: '1.125rem', marginTop: '0.25rem' }}>+15% Amoxicillin (Flu Season)</span>
          </div>
        </div>
      </div>

      <div className="inventory-table-container glass">
        <div className="table-header">
          <h3>Current Stock</h3>
          <div className="search-bar-small">
            <Search size={16} />
            <input type="text" placeholder="Search medicines..." />
          </div>
        </div>

        <table className="inventory-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Medicine Name</th>
              <th>Current Stock</th>
              <th>Status</th>
              <th>Auto-Reorder</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map((item) => (
              <tr key={item.id}>
                <td className="med-id">{item.id}</td>
                <td className="med-name">{item.name}</td>
                <td>
                  <span className={`stock-count ${item.status}`}>
                    {item.stock} {item.unit}
                  </span>
                </td>
                <td>
                  <div className={`status-badge ${item.status}`}>
                    {item.status === 'optimal' && <Check size={14} />}
                    {(item.status === 'low' || item.status === 'critical') && <AlertTriangle size={14} />}
                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                  </div>
                </td>
                <td>
                  <label className="toggle-switch">
                    <input type="checkbox" defaultChecked={item.autoReorder} />
                    <span className="slider"></span>
                  </label>
                </td>
                <td>
                  <button className="btn btn-outline" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem' }}>
                    Order
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PharmacyModule;
