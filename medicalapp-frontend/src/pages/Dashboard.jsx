import React, { useState, useEffect } from 'react';
import Cards from '../components/Cards.jsx';
import RecentAppointmentsTable from '../components/RecentAppointmentsTable';
import AppointmentList from '../components/AppointmentList';
import MedicalGraph from '../components/MedicalGraph';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Calendar, FileText, Activity, User, Clock, Heart, AlertCircle } from 'lucide-react';
import { useGetAppointmentsQuery } from '../store/slices/appointmentApi';
import { useGetPrescriptionsQuery } from '../store/slices/prescriptionApi';

const Dashboard = () => {
  const user = useSelector((state) => state.auth.user);
  const userRole = user?.role || 'patient';
  const userId = user?.id;

  // Fetch patient-specific data when user is a patient (without aggressive refetching)
  const {
    data: appointmentsData,
    error: appointmentsError,
  } = useGetAppointmentsQuery({ patientId: userId }, { skip: !userId || userRole !== 'patient' });

  const {
    data: prescriptionsData,
    error: prescriptionsError,
  } = useGetPrescriptionsQuery({ patientId: userId }, { skip: !userId || userRole !== 'patient' });

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-gray-500 font-normal">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Patient Dashboard Content
  if (userRole === 'patient') {
    const upcomingAppointments = appointmentsData?.results || [];
    const recentPrescriptions = prescriptionsData?.results || [];

    if (appointmentsError || prescriptionsError) {
      return (
        <div className="p-4 md:p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center">
            <AlertCircle className="h-5 w-5 text-red-600 mr-3" />
            <p className="text-red-800">Error loading dashboard data. Please try again later.</p>
          </div>
        </div>
      );
    }

    return (
      <div className="p-0 animate-fade-in">
        <div className="space-y-2">
          {/* Welcome Header */}
          <div className="bg-white rounded-lg shadow-sm p-4 px-6 text-gray-900 border border-gray-200">
            <h1 className="text-base font-semibold">
              Welcome back, {user?.first_name || user?.username}
            </h1>
            <p className="text-gray-600 text-sm">Here's your health overview for today</p>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link 
              to="/dashboard/appointment" 
              className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md hover:no-underline transition-shadow border border-gray-100"
            >
              <div className="flex items-center">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-medium text-gray-900">Book Appointment</h3>
                  <p className="text-sm text-gray-600">Schedule a new visit</p>
                </div>
              </div>
            </Link>

            <Link 
              to="/dashboard/prescription" 
              className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md hover:no-underline transition-shadow border border-gray-100"
            >
              <div className="flex items-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <FileText className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-medium text-gray-900">Prescriptions</h3>
                  <p className="text-sm text-gray-600">View your medications</p>
                </div>
              </div>
            </Link>

            <Link 
              to="/dashboard/lab-result" 
              className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md hover:no-underline transition-shadow border border-gray-100"
            >
              <div className="flex items-center">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Activity className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-medium text-gray-900">Lab Results</h3>
                  <p className="text-sm text-gray-600">Check your results</p>
                </div>
              </div>
            </Link>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Upcoming Appointments */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-medium text-gray-900 flex items-center">
                    <Calendar className="h-5 w-5 text-blue-600 mr-2" />
                    Upcoming Appointments
                  </h2>
                  <Link 
                    to="/dashboard/appointment" 
                    className="text-sm text-blue-600 hover:text-blue-700 hover:no-underline"
                  >
                    View all
                  </Link>
                </div>
              </div>
              <div className="p-6">
                {upcomingAppointments.length > 0 ? (
                  <div className="space-y-4">
                    {upcomingAppointments.slice(0, 3).map(appointment => (
                      <div key={appointment.id} className="flex items-center p-3 bg-gray-50 rounded-lg">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                          <User className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">
                            {appointment.doctor_name || 'Doctor TBA'}
                          </p>
                          <p className="text-sm text-gray-600 flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {appointment.date} {appointment.start_time_display ? `at ${appointment.start_time_display}` : ''}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No upcoming appointments</p>
                    <Link 
                      to="/dashboard/appointment" 
                      className="text-blue-600 hover:text-blue-700 hover:no-underline text-sm mt-2 inline-block"
                    >
                      Schedule your first appointment
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Prescriptions */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-100">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-medium text-gray-900 flex items-center">
                    <FileText className="h-5 w-5 text-green-600 mr-2" />
                    Recent Prescriptions
                  </h2>
                  <Link 
                    to="/dashboard/prescription" 
                    className="text-sm text-green-600 hover:text-green-700 hover:no-underline"
                  >
                    View all
                  </Link>
                </div>
              </div>
              <div className="p-6">
                {recentPrescriptions.length > 0 ? (
                  <div className="space-y-4">
                    {recentPrescriptions.slice(0, 3).map(prescription => (
                      <div key={prescription.id} className="flex items-center p-3 bg-gray-50 rounded-lg">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mr-3">
                          <Heart className="h-5 w-5 text-green-600" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">
                            {prescription.medications && prescription.medications.length > 0 
                              ? prescription.medications[0].name 
                              : 'Prescription'}
                          </p>
                          <p className="text-sm text-gray-600">
                            Prescribed on {new Date(prescription.prescription_date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No recent prescriptions</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Doctor/Admin Dashboard Content
  return (
    <div className="p-0 animate-fade-in">
      <div className="space-y-6">
        <Cards />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentAppointmentsTable />
          <MedicalGraph />
        </div>
        <AppointmentList />
      </div>
    </div>
  );
};

export default React.memo(Dashboard);