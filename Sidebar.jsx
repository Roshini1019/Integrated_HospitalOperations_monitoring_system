import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Users, 
  FileText, 
  Bed, 
  Pill, 
  UserCheck, 
  Ambulance, 
  Globe, 
  Brain,
  LayoutDashboard,
  LogOut,
  Activity
} from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
  const user = JSON.parse(localStorage.getItem('currentUser') || '{"role":"Doctor"}');

  const allNavItems = [
    { path: '/dashboard', label: 'Overview', icon: <LayoutDashboard size={20} />, exact: true, roles: ['Doctor', 'Receptionist', 'Nurse', 'Staff', 'Admin'] },
    { path: '/dashboard/queue', label: 'Smart Queue', icon: <Users size={20} />, roles: ['Doctor', 'Receptionist', 'Admin'] },
    { path: '/dashboard/emr', label: 'Digital EMR', icon: <FileText size={20} />, roles: ['Doctor', 'Receptionist', 'Nurse', 'Admin'] },
    { path: '/dashboard/beds', label: 'Bed Management', icon: <Bed size={20} />, roles: ['Doctor', 'Staff', 'Admin'] },
    { path: '/dashboard/pharmacy', label: 'Pharmacy', icon: <Pill size={20} />, roles: ['Admin'] },
    { path: '/dashboard/staff', label: 'Staff Monitor', icon: <UserCheck size={20} />, roles: ['Admin'] },
    { path: '/dashboard/emergency', label: 'Emergency', icon: <Ambulance size={20} />, roles: ['Doctor', 'Admin'] },
    { path: '/dashboard/rural', label: 'Rural Connect', icon: <Globe size={20} />, roles: ['Doctor', 'Admin'] },
    { path: '/dashboard/ai', label: 'AI Features', icon: <Brain size={20} />, roles: ['Doctor', 'Admin'] },
  ];

  const navItems = allNavItems.filter(item => item.roles.includes(user.role));

  return (
    <aside className="sidebar glass">
      <div className="sidebar-header">
        <Activity size={28} color="var(--primary)" />
        <div className="logo-text">
          <span className="logo-title">GovHealth</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink 
            key={item.path}
            to={item.path}
            end={item.exact}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <NavLink to="/login" className="sidebar-link logout-link">
          <LogOut size={20} />
          <span>Logout</span>
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;
