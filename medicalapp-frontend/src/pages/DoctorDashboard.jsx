
import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { getUserRoleDisplayName } from '../utils/roleUtils';
import { Calendar, Users, CreditCard, FileText, Hospital, Building, Shield } from 'lucide-react';
import Cards from '../components/Cards.jsx';
import RecentAppointmentsTable from '../components/RecentAppointmentsTable';
import AppointmentList from '../components/AppointmentList';
import MedicalGraph from '../components/MedicalGraph';

const DoctorDashboard = () => {
  const user = useSelector((state) => state.auth.user);
  const userRole = ((user?.role || user?.user_type || '') + '').toLowerCase();
  const roleDisplayName = getUserRoleDisplayName(user);

  // Determine the welcome message prefix based on role
  const getWelcomePrefix = () => {
    switch (userRole) {
      case 'doctor':
        return 'Dr.';
      case 'secretary':
        return '';
      case 'admin':
        return '';
      case 'employee':
        return '';
      default:
        return '';
    }
  };

  const welcomePrefix = getWelcomePrefix();
  const displayName = welcomePrefix 
    ? `${welcomePrefix} ${user?.first_name || user?.username}`
    : user?.first_name || user?.username;

  return (
    <div className="p-0 animate-fade-in">
      <div className="space-y-2">
        <div className="bg-white rounded-lg shadow-sm py-2 px-4">
          <h1 className="text-base font-bold text-gray-900 uppercase">
            Welcome back, {displayName}
          </h1>
          <p className="text-sm text-gray-600">
            {roleDisplayName} Dashboard
            {userRole === 'secretary' && (
              <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                Limited Access Mode
              </span>
            )}
          </p>
        </div>
        
        {/* Secretary Quick Links Section */}
        {userRole === 'secretary' && (
          <div className="bg-white rounded-lg shadow-sm p-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Access</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
              <Link 
                to="/dashboard/appointment"
                className="flex flex-col items-center p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors duration-200 text-center group"
              >
                <Calendar className="h-6 w-6 text-blue-600 mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium text-blue-800">Appointments</span>
              </Link>
              
              <Link 
                to="/dashboard/patient"
                className="flex flex-col items-center p-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors duration-200 text-center group"
              >
                <Users className="h-6 w-6 text-green-600 mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium text-green-800">Patients</span>
              </Link>
              
              <Link 
                to="/dashboard/billing"
                className="flex flex-col items-center p-3 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors duration-200 text-center group"
              >
                <FileText className="h-6 w-6 text-orange-600 mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium text-orange-800">Billing</span>
              </Link>
              
              <Link 
                to="/dashboard/payment"
                className="flex flex-col items-center p-3 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors duration-200 text-center group"
              >
                <CreditCard className="h-6 w-6 text-indigo-600 mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium text-indigo-800">Payments</span>
              </Link>
              
              <Link 
                to="/dashboard/hospital"
                className="flex flex-col items-center p-3 bg-red-50 hover:bg-red-100 rounded-lg transition-colors duration-200 text-center group"
              >
                <Hospital className="h-6 w-6 text-red-600 mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium text-red-800">Hospital</span>
              </Link>
              
              <Link 
                to="/dashboard/insurance"
                className="flex flex-col items-center p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors duration-200 text-center group"
              >
                <Shield className="h-6 w-6 text-purple-600 mb-2 group-hover:scale-110 transition-transform" />
                <span className="text-sm font-medium text-purple-800">Insurance</span>
              </Link>
            </div>
          </div>
        )}
        
        <Cards />
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <RecentAppointmentsTable />
          <MedicalGraph />
        </div>
        
        <AppointmentList />
      </div>
    </div>
  );
};

export default React.memo(DoctorDashboard);
