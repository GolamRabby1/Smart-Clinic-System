import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

// Icons
const icons = {
  calendar: (
    <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  ),
  notes: (
    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  ),
  lab: (
    <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
    </svg>
  ),
  surgery: (
    <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  ),
};

const DoctorDashboard = () => {
  const [stats, setStats] = useState({
    appointments: 0,
    consultations: 0,
    surgeries: 0
  });
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Removed recent-activities API call
      const [apptRes, consultRes, surgRes] = await Promise.all([
        api.get('/doctor/appointments'),
        api.get('/doctor/consultations'),
        api.get('/doctor/surgeries')
      ]);
      setStats({
        appointments: apptRes.data.length,
        consultations: consultRes.data.length,
        surgeries: surgRes.data.length
      });
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="bg-gray-50 min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
         
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Doctor Dashboard</h1>
            <p className="text-lg text-gray-600">Welcome back. Here's your real-time overview.</p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
         
            {/* Appointments */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 flex items-center justify-between transform transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
              <div>
                <p className="text-sm font-semibold text-gray-500 mb-2">Total Appointments</p>
                {loading ? (
                  <div className="h-8 w-16 bg-gray-200 animate-pulse rounded"></div>
                ) : (
                  <p className="text-4xl font-bold text-gray-800">{stats.appointments}</p>
                )}
              </div>
              <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
                {icons.calendar}
              </div>
            </div>

            {/* Consultations */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 flex items-center justify-between transform transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
              <div>
                <p className="text-sm font-semibold text-gray-500 mb-2">Consultations</p>
                {loading ? (
                  <div className="h-8 w-16 bg-gray-200 animate-pulse rounded"></div>
                ) : (
                  <p className="text-4xl font-bold text-gray-800">{stats.consultations}</p>
                )}
              </div>
              <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
                {icons.notes}
              </div>
            </div>

            {/* Surgeries */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 flex items-center justify-between transform transition-all duration-300 hover:shadow-2xl hover:-translate-y-1">
              <div>
                <p className="text-sm font-semibold text-gray-500 mb-2">Surgeries</p>
                {loading ? (
                  <div className="h-8 w-16 bg-gray-200 animate-pulse rounded"></div>
                ) : (
                  <p className="text-4xl font-bold text-gray-800">{stats.surgeries}</p>
                )}
              </div>
              <div className="p-4 bg-gradient-to-br from-red-50 to-red-100 rounded-xl">
                {icons.surgery}
              </div>
            </div>
          </div>

          {/* Quick Access */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Access</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
           
              <Link to="/doctor/appointments" className="group bg-white rounded-2xl shadow-xl hover:shadow-2xl border border-gray-100 p-6 transition-all duration-300 transform hover:-translate-y-1">
                <div className="flex items-center space-x-4">
                  <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl group-hover:from-blue-100 group-hover:to-blue-200 transition-all duration-300">
                    {icons.calendar}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">Appointments</h3>
                    <p className="text-sm text-gray-500">Manage schedule</p>
                  </div>
                </div>
              </Link>

              <Link to="/doctor/consultations" className="group bg-white rounded-2xl shadow-xl hover:shadow-2xl border border-gray-100 p-6 transition-all duration-300 transform hover:-translate-y-1">
                <div className="flex items-center space-x-4">
                  <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl group-hover:from-green-100 group-hover:to-green-200 transition-all duration-300">
                    {icons.notes}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 group-hover:text-green-600 transition-colors duration-300">Consultations</h3>
                    <p className="text-sm text-gray-500">Patient notes</p>
                  </div>
                </div>
              </Link>

              <Link to="/doctor/lab-tests" className="group bg-white rounded-2xl shadow-xl hover:shadow-2xl border border-gray-100 p-6 transition-all duration-300 transform hover:-translate-y-1">
                <div className="flex items-center space-x-4">
                  <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl group-hover:from-purple-100 group-hover:to-purple-200 transition-all duration-300">
                    {icons.lab}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 group-hover:text-purple-600 transition-colors duration-300">Lab Tests</h3>
                    <p className="text-sm text-gray-500">Results & requests</p>
                  </div>
                </div>
              </Link>

              <Link to="/doctor/surgeries" className="group bg-white rounded-2xl shadow-xl hover:shadow-2xl border border-gray-100 p-6 transition-all duration-300 transform hover:-translate-y-1">
                <div className="flex items-center space-x-4">
                  <div className="p-4 bg-gradient-to-br from-red-50 to-red-100 rounded-xl group-hover:from-red-100 group-hover:to-red-200 transition-all duration-300">
                    {icons.surgery}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 group-hover:text-red-600 transition-colors duration-300">Surgeries</h3>
                    <p className="text-sm text-gray-500">Procedures</p>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default DoctorDashboard;