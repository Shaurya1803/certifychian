import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import StudentDashboard from '../components/StudentDashboard';
import OrganizationDashboard from '../components/OrganizationDashboard';

const Dashboard = () => {
  const { profile } = useAuth();

  if (!profile) {
    return null; // This should be handled by the route protection
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {profile.role === 'student' ? <StudentDashboard /> : <OrganizationDashboard />}
    </div>
  );
};

export default Dashboard;