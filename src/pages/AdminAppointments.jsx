import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const AdminAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('date-desc'); // Default: newest first
  const [dateFilter, setDateFilter] = useState('all'); // New state for date filtering
  const [specificDate, setSpecificDate] = useState(''); // New state for specific date picker
  const appointmentsPerPage = 20;

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/admin/appointments');
      setAppointments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleComplete = async (id) => {
    try {
      await api.put(`/admin/appointments/${id}/complete`);
      fetchAppointments();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancel = async (id) => {
    try {
      await api.put(`/admin/appointments/${id}/cancel`);
      fetchAppointments();
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  // Helper function to apply Date Filtering logic
  const applyDateFilter = (appointmentList) => {
    const today = new Date();
    // Reset time part for accurate date comparison
    today.setHours(0, 0, 0, 0); 

    if (dateFilter === 'all') return appointmentList;

    return appointmentList.filter(app => {
      const appDate = new Date(app.date);
      appDate.setHours(0, 0, 0, 0); // Normalize app date

      if (dateFilter === 'last-7') {
        const last7Days = new Date(today);
        last7Days.setDate(today.getDate() - 7);
        return appDate >= last7Days && appDate <= today;
      }

      if (dateFilter === 'last-30') {
        const last30Days = new Date(today);
        last30Days.setDate(today.getDate() - 30);
        return appDate >= last30Days && appDate <= today;
      }

      if (dateFilter === 'last-month') {
        // Logic for "Previous Calendar Month"
        const firstDayLastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        const lastDayLastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
        return appDate >= firstDayLastMonth && appDate <= lastDayLastMonth;
      }

      if (dateFilter === 'specific' && specificDate) {
        // Compare YYYY-MM-DD strings to avoid timezone issues
        return app.date.startsWith(specificDate);
      }

      return true;
    });
  };

  // 1. Filter by Search Term (Text)
  let filteredAppointments = appointments.filter(app => {
    const patientName = app.patientId?.name?.toLowerCase() || '';
    const doctorName = app.doctorId?.name?.toLowerCase() || '';
    const searchLower = searchTerm.toLowerCase();
    return patientName.includes(searchLower) || doctorName.includes(searchLower);
  });

  // 2. Filter by Date Range
  filteredAppointments = applyDateFilter(filteredAppointments);

  // 3. Sort the final result
  const sortedAppointments = [...filteredAppointments].sort((a, b) => {
    switch(sortBy) {
      case 'date-desc': return new Date(b.date) - new Date(a.date);
      case 'date-asc': return new Date(a.date) - new Date(b.date);
      case 'patient-asc': return (a.patientId?.name || '').localeCompare(b.patientId?.name || '');
      case 'patient-desc': return (b.patientId?.name || '').localeCompare(a.patientId?.name || '');
      case 'doctor-asc': return (a.doctorId?.name || '').localeCompare(b.doctorId?.name || '');
      case 'doctor-desc': return (b.doctorId?.name || '').localeCompare(a.doctorId?.name || '');
      default: return 0;
    }
  });

  // Pagination Logic
  const indexOfLastAppointment = currentPage * appointmentsPerPage;
  const indexOfFirstAppointment = indexOfLastAppointment - appointmentsPerPage;
  const currentAppointments = sortedAppointments.slice(indexOfFirstAppointment, indexOfLastAppointment);
  const totalPages = Math.ceil(sortedAppointments.length / appointmentsPerPage);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setCurrentPage(1);
  };

  const handleDateFilterChange = (e) => {
    setDateFilter(e.target.value);
    setCurrentPage(1);
    // Reset specific date if switching away from 'specific'
    if (e.target.value !== 'specific') {
      setSpecificDate('');
    }
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  // Calculate max date for the specific date picker (Today)
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const maxDate = `${year}-${month}-${day}`;

  return (
    <div className="bg-gray-50 min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Manage Appointments</h1>
            <p className="text-sm text-gray-500">Review and schedule patient visits.</p>
          </div>

          {/* Controls Bar */}
          <div className="mb-6 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            
            {/* Left Side: Search */}
            <div className="relative flex-1 w-full lg:max-w-md">
              <label className="block text-xs font-medium text-gray-500 mb-1">Search</label>
              <input
                type="text"
                placeholder="Patient or Doctor name..."
                value={searchTerm}
                onChange={handleSearch}
                className="w-full px-4 py-2 pl-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <svg
                className="absolute left-3 top-9 h-5 w-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>

            {/* Right Side: Filters & Sort */}
            <div className="flex flex-col sm:flex-row gap-4 w-full lg:w-auto">
              
              {/* Date Filter */}
              <div className="flex flex-col">
                <label htmlFor="dateFilter" className="block text-xs font-medium text-gray-500 mb-1">Date Range</label>
                <select
                  id="dateFilter"
                  value={dateFilter}
                  onChange={handleDateFilterChange}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="all">All Time</option>
                  <option value="last-7">Last 7 Days</option>
                  <option value="last-30">Last 30 Days</option>
                  <option value="last-month">Last Month</option>
                  <option value="specific">Specific Date...</option>
                </select>
              </div>

              {/* Specific Date Input (Conditional) - Updated with max attribute */}
              {dateFilter === 'specific' && (
                <div className="flex flex-col">
                  <label htmlFor="specificDate" className="block text-xs font-medium text-gray-500 mb-1">Pick Date (Past Only)</label>
                  <input
                    type="date"
                    id="specificDate"
                    value={specificDate}
                    max={maxDate} 
                    onChange={(e) => { setSpecificDate(e.target.value); setCurrentPage(1); }}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              {/* Sort By Dropdown */}
              <div className="flex flex-col">
                <label htmlFor="sort" className="block text-xs font-medium text-gray-500 mb-1">Sort By</label>
                <select
                  id="sort"
                  value={sortBy}
                  onChange={handleSortChange}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                >
                  <option value="date-desc">Newest First</option>
                  <option value="date-asc">Oldest First</option>
                  <option value="patient-asc">Patient (A-Z)</option>
                  <option value="patient-desc">Patient (Z-A)</option>
                  <option value="doctor-asc">Doctor (A-Z)</option>
                  <option value="doctor-desc">Doctor (Z-A)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-200">
            <div className="px-6 py-5 sm:px-6 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-900">Appointments List</h3>
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                {sortedAppointments.length} found
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentAppointments.length > 0 ? (
                    currentAppointments.map(app => (
                      <tr key={app._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{app.patientId?.name || 'N/A'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{app.doctorId?.name || 'N/A'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {app.date?.slice(0,10)} <span className="text-xs text-gray-400">at</span> {app.time}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(app.status)}`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end gap-2">
                            {app.status === 'confirmed' && (
                              <button onClick={() => handleComplete(app._id)} className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-3 py-1 rounded-lg font-medium">Complete</button>
                            )}
                            <button onClick={() => handleCancel(app._id)} className="text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 px-3 py-1 rounded-lg font-medium">Cancel</button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center text-sm text-gray-500">
                        <div className="flex flex-col items-center">
                          <svg className="h-10 w-10 text-gray-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                          <span>No appointments found matching your criteria.</span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing {indexOfFirstAppointment + 1} to {Math.min(indexOfLastAppointment, sortedAppointments.length)} of {sortedAppointments.length} appointments
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className={`px-3 py-1 rounded-lg text-sm font-medium ${
                    currentPage === 1
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                  }`}
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNumber => (
                  <button
                    key={pageNumber}
                    onClick={() => handlePageChange(pageNumber)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium ${
                      currentPage === pageNumber
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                    }`}
                  >
                    {pageNumber}
                  </button>
                ))}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className={`px-3 py-1 rounded-lg text-sm font-medium ${
                    currentPage === totalPages
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                  }`}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AdminAppointments;