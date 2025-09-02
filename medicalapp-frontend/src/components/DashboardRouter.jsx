
import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import DoctorDashboard from '../pages/DoctorDashboard';
import Dashboard from '../pages/Dashboard';

const DashboardRouter = () => {
  const user = useSelector((state) => state.auth.user);
  
  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  // Determine role (support both role and user_type) and normalize
  const role = ((user?.role || user?.user_type || '') + '').toLowerCase();

  // Route to appropriate dashboard based on user role
  switch (role) {
    case 'patient':
      return <Dashboard />;
    case 'doctor':
    case 'admin':
    case 'employee':
    case 'secretary':
      return <DoctorDashboard />;
    default:
      // Fallback for unknown roles
      return <Navigate to="/signin" replace />;
  }
};

export default DashboardRouter;
