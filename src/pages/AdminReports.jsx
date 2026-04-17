import React, { useState, useMemo } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const AdminReports = () => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date-desc');

  // Pagination states for each data type
  const [appointmentPage, setAppointmentPage] = useState(1);
  const [labTestPage, setLabTestPage] = useState(1);
  const [surgeryPage, setSurgeryPage] = useState(1);
  const [billPage, setBillPage] = useState(1);
  
  const itemsPerPage = 15; // Number of items per page

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      alert('Please select both start and end dates');
      return;
    }
    setLoading(true);
    try {
      const res = await api.get('/admin/reports', { params: { startDate, endDate } });
      setReports(res.data);
      // Reset pagination when new report is generated
      setAppointmentPage(1);
      setLabTestPage(1);
      setSurgeryPage(1);
      setBillPage(1);
    } catch (err) {
      console.error(err);
      alert('Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (dateType, value) => {
    if (dateType === 'start') {
      setStartDate(value);
      // Reset reports when start date changes
      if (reports) setReports(null);
    } else {
      setEndDate(value);
    }
  };

  // Date formatting function to display in local timezone (Asia/Dhaka) as YYYY-MM-DD
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    const options = { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Dhaka' };
    return date.toLocaleDateString('en-CA', options);
  };

  // Filtering function
  const filterData = (data) => {
    if (!searchTerm || !data) return data || [];
    const term = searchTerm.toLowerCase();
    return data.filter(item => {
      return (
        (item.patientId?.name?.toLowerCase().includes(term) ?? false) ||
        (item.doctorId?.name?.toLowerCase().includes(term) ?? false) ||
        (item.type?.toLowerCase().includes(term) ?? false) ||
        (item.status?.toLowerCase().includes(term) ?? false) ||
        (item.notes?.toLowerCase().includes(term) ?? false)
      );
    });
  };

  // Sorting function
  const sortData = (data, type) => {
    if (!data) return [];
    let sorted = [...data];
    const [sortField, sortDir] = sortBy.split('-');
    let getSortValue;
    if (sortField === 'date') {
      getSortValue = item => new Date(type === 'appointment' || type === 'bill' ? item.date : item.createdAt);
    } else if (sortField === 'patient') {
      getSortValue = item => item.patientId?.name?.toLowerCase() || '';
    } else if (sortField === 'amount') {
      if (type === 'appointment') return sorted; // No amount for appointments, skip sorting
      getSortValue = item => (type === 'bill' ? item.amount : item.cost) || 0;
    }
    if (getSortValue) {
      sorted.sort((a, b) => {
        const va = getSortValue(a);
        const vb = getSortValue(b);
        if (va < vb) return sortDir === 'asc' ? -1 : 1;
        if (va > vb) return sortDir === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sorted;
  };

  // Memoized processed data
  const processedAppointments = useMemo(() => {
    if (!reports?.appointments) return [];
    const filtered = filterData(reports.appointments);
    return sortData(filtered, 'appointment');
  }, [reports?.appointments, searchTerm, sortBy]);

  const processedLabTests = useMemo(() => {
    if (!reports?.labTests) return [];
    const filtered = filterData(reports.labTests);
    return sortData(filtered, 'labTest');
  }, [reports?.labTests, searchTerm, sortBy]);

  const processedSurgeries = useMemo(() => {
    if (!reports?.surgeries) return [];
    const filtered = filterData(reports.surgeries);
    return sortData(filtered, 'surgery');
  }, [reports?.surgeries, searchTerm, sortBy]);

  const processedBills = useMemo(() => {
    if (!reports?.bills) return [];
    const filtered = filterData(reports.bills);
    return sortData(filtered, 'bill');
  }, [reports?.bills, searchTerm, sortBy]);

  // Pagination calculation functions
  const getPaginatedData = (data, page) => {
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return data.slice(startIndex, endIndex);
  };

  const getTotalPages = (data) => {
    return Math.ceil(data.length / itemsPerPage);
  };

  const handlePageChange = (pageType, newPage) => {
    switch(pageType) {
      case 'appointment':
        setAppointmentPage(newPage);
        break;
      case 'labTest':
        setLabTestPage(newPage);
        break;
      case 'surgery':
        setSurgeryPage(newPage);
        break;
      case 'bill':
        setBillPage(newPage);
        break;
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Generate Reports</h1>
            <p className="text-sm text-gray-500">Generate detailed clinic reports for the selected period.</p>
          </div>

          {/* Controls Bar */}
          <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <svg
                className="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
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

            <div className="flex items-center gap-2">
              <label htmlFor="sort" className="text-sm font-medium text-gray-700">Sort by:</label>
              <select
                id="sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="date-desc">Date (Newest First)</option>
                <option value="date-asc">Date (Oldest First)</option>
                <option value="patient-asc">Patient (A-Z)</option>
                <option value="patient-desc">Patient (Z-A)</option>
                <option value="amount-asc">Amount (Low to High)</option>
                <option value="amount-desc">Amount (High to Low)</option>
              </select>
            </div>
          </div>

          <div className="bg-white shadow-lg rounded-xl p-6 mb-8 border border-gray-200">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                  <div className="relative">
                    <input 
                      type="date" 
                      value={startDate} 
                      onChange={(e) => handleDateChange('start', e.target.value)} 
                      className="w-full border border-gray-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" 
                      required 
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                  <div className="relative">
                    <input 
                      type="date" 
                      value={endDate} 
                      onChange={(e) => handleDateChange('end', e.target.value)} 
                      className="w-full border border-gray-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" 
                      required 
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                      <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="w-full md:w-auto flex justify-center py-2 px-6 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-all duration-300 transform hover:scale-105"
              >
                {loading ? 'Generating...' : 'Generate Report'}
              </button>
            </form>
          </div>

          {reports && (
            <div className="space-y-6">
              <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Report Summary</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-600 font-medium">Total Appointments</p>
                    <p className="text-2xl font-bold text-blue-900">{processedAppointments.length}</p>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
                    <p className="text-sm text-green-600 font-medium">Total Patients</p>
                    <p className="text-2xl font-bold text-green-900">{reports.totalPatients || 0}</p>
                  </div>
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
                    <p className="text-sm text-purple-600 font-medium">Total Revenue</p>
                    <p className="text-2xl font-bold text-purple-900">${reports.totalRevenue || 0}</p>
                  </div>
                </div>
              </div>

              {processedAppointments.length > 0 && (
                <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-200">
                  <div className="px-6 py-5 sm:px-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">Appointments Details</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {getPaginatedData(processedAppointments, appointmentPage).map(apt => (
                          <tr key={apt._id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{apt.patientId?.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{apt.doctorId?.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(apt.date)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{apt.type}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                apt.status === 'completed' ? 'bg-green-100 text-green-800' : 
                                apt.status === 'scheduled' ? 'bg-blue-100 text-blue-800' : 
                                'bg-yellow-100 text-yellow-800'
                              }`}>
                                {apt.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {/* Pagination Controls */}
                  {getTotalPages(processedAppointments) > 1 && (
                    <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                      <div className="text-sm text-gray-700">
                        Showing {((appointmentPage - 1) * itemsPerPage) + 1} to {Math.min(appointmentPage * itemsPerPage, processedAppointments.length)} of {processedAppointments.length} appointments
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handlePageChange('appointment', appointmentPage - 1)}
                          disabled={appointmentPage === 1}
                          className={`px-3 py-1 rounded-lg text-sm font-medium ${
                            appointmentPage === 1
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                          }`}
                        >
                          Previous
                        </button>
                        {Array.from({ length: getTotalPages(processedAppointments) }, (_, i) => i + 1).map(pageNumber => (
                          <button
                            key={pageNumber}
                            onClick={() => handlePageChange('appointment', pageNumber)}
                            className={`px-3 py-1 rounded-lg text-sm font-medium ${
                              appointmentPage === pageNumber
                                ? 'bg-blue-600 text-white'
                                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                            }`}
                          >
                            {pageNumber}
                          </button>
                        ))}
                        <button
                          onClick={() => handlePageChange('appointment', appointmentPage + 1)}
                          disabled={appointmentPage === getTotalPages(processedAppointments)}
                          className={`px-3 py-1 rounded-lg text-sm font-medium ${
                            appointmentPage === getTotalPages(processedAppointments)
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
              )}

              {processedLabTests.length > 0 && (
                <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-200">
                  <div className="px-6 py-5 sm:px-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">Lab Tests Details</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cost</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sample Address</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {getPaginatedData(processedLabTests, labTestPage).map(test => (
                          <tr key={test._id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{test.patientId?.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{test.doctorId?.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(test.createdAt)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{test.type}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{test.cost}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${test.status === 'completed' ? 'bg-green-100 text-green-800' : test.status === 'paid' ? 'bg-blue-100 text-blue-800' : test.status === 'priced' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>
                                {test.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-500">{test.sampleAddress || 'N/A'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {/* Pagination Controls */}
                  {getTotalPages(processedLabTests) > 1 && (
                    <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                      <div className="text-sm text-gray-700">
                        Showing {((labTestPage - 1) * itemsPerPage) + 1} to {Math.min(labTestPage * itemsPerPage, processedLabTests.length)} of {processedLabTests.length} lab tests
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handlePageChange('labTest', labTestPage - 1)}
                          disabled={labTestPage === 1}
                          className={`px-3 py-1 rounded-lg text-sm font-medium ${
                            labTestPage === 1
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                          }`}
                        >
                          Previous
                        </button>
                        {Array.from({ length: getTotalPages(processedLabTests) }, (_, i) => i + 1).map(pageNumber => (
                          <button
                            key={pageNumber}
                            onClick={() => handlePageChange('labTest', pageNumber)}
                            className={`px-3 py-1 rounded-lg text-sm font-medium ${
                              labTestPage === pageNumber
                                ? 'bg-blue-600 text-white'
                                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                            }`}
                          >
                            {pageNumber}
                          </button>
                        ))}
                        <button
                          onClick={() => handlePageChange('labTest', labTestPage + 1)}
                          disabled={labTestPage === getTotalPages(processedLabTests)}
                          className={`px-3 py-1 rounded-lg text-sm font-medium ${
                            labTestPage === getTotalPages(processedLabTests)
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
              )}

              {processedSurgeries.length > 0 && (
                <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-200">
                  <div className="px-6 py-5 sm:px-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">Surgeries Details</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cost</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {getPaginatedData(processedSurgeries, surgeryPage).map(surg => (
                          <tr key={surg._id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{surg.patientId?.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{surg.doctorId?.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(surg.createdAt)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{surg.notes}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${surg.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                {surg.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{surg.cost}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {/* Pagination Controls */}
                  {getTotalPages(processedSurgeries) > 1 && (
                    <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                      <div className="text-sm text-gray-700">
                        Showing {((surgeryPage - 1) * itemsPerPage) + 1} to {Math.min(surgeryPage * itemsPerPage, processedSurgeries.length)} of {processedSurgeries.length} surgeries
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handlePageChange('surgery', surgeryPage - 1)}
                          disabled={surgeryPage === 1}
                          className={`px-3 py-1 rounded-lg text-sm font-medium ${
                            surgeryPage === 1
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                          }`}
                        >
                          Previous
                        </button>
                        {Array.from({ length: getTotalPages(processedSurgeries) }, (_, i) => i + 1).map(pageNumber => (
                          <button
                            key={pageNumber}
                            onClick={() => handlePageChange('surgery', pageNumber)}
                            className={`px-3 py-1 rounded-lg text-sm font-medium ${
                              surgeryPage === pageNumber
                                ? 'bg-blue-600 text-white'
                                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                            }`}
                          >
                            {pageNumber}
                          </button>
                        ))}
                        <button
                          onClick={() => handlePageChange('surgery', surgeryPage + 1)}
                          disabled={surgeryPage === getTotalPages(processedSurgeries)}
                          className={`px-3 py-1 rounded-lg text-sm font-medium ${
                            surgeryPage === getTotalPages(processedSurgeries)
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
              )}

              {processedBills.length > 0 && (
                <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-200">
                  <div className="px-6 py-5 sm:px-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">Paid Bills Details</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {getPaginatedData(processedBills, billPage).map(bill => (
                          <tr key={bill._id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{bill.patientId?.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{bill.amount}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{formatDate(bill.date || bill.createdAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {/* Pagination Controls */}
                  {getTotalPages(processedBills) > 1 && (
                    <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                      <div className="text-sm text-gray-700">
                        Showing {((billPage - 1) * itemsPerPage) + 1} to {Math.min(billPage * itemsPerPage, processedBills.length)} of {processedBills.length} bills
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handlePageChange('bill', billPage - 1)}
                          disabled={billPage === 1}
                          className={`px-3 py-1 rounded-lg text-sm font-medium ${
                            billPage === 1
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                          }`}
                        >
                          Previous
                        </button>
                        {Array.from({ length: getTotalPages(processedBills) }, (_, i) => i + 1).map(pageNumber => (
                          <button
                            key={pageNumber}
                            onClick={() => handlePageChange('bill', pageNumber)}
                            className={`px-3 py-1 rounded-lg text-sm font-medium ${
                              billPage === pageNumber
                                ? 'bg-blue-600 text-white'
                                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                            }`}
                          >
                            {pageNumber}
                          </button>
                        ))}
                        <button
                          onClick={() => handlePageChange('bill', billPage + 1)}
                          disabled={billPage === getTotalPages(processedBills)}
                          className={`px-3 py-1 rounded-lg text-sm font-medium ${
                            billPage === getTotalPages(processedBills)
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
              )}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AdminReports;