import React, { useEffect, useState, useRef } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const DoctorLabTests = () => {
  const [labTests, setLabTests] = useState([]);
  const [patients, setPatients] = useState([]);
  const [formData, setFormData] = useState({ patientId: '', type: '' });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(15);
  const [sortOrder, setSortOrder] = useState('desc');
  const [sortBy, setSortBy] = useState('date');

  // --- NEW: Searchable Patient Dropdown State ---
  const [patientDropdownOpen, setPatientDropdownOpen] = useState(false);
  const [patientSearchTerm, setPatientSearchTerm] = useState('');
  const [selectedPatientObj, setSelectedPatientObj] = useState(null);
  const patientDropdownRef = useRef(null);

  useEffect(() => {
    fetchLabTests();
    fetchPatients();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (patientDropdownRef.current && !patientDropdownRef.current.contains(event.target)) {
        setPatientDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [patientDropdownRef]);

  const fetchLabTests = async () => {
    try {
      const res = await api.get('/doctor/lab-tests');
      setLabTests(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    try {
      const res = await api.get('/doctor/patients');
      setPatients(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/doctor/lab-tests', formData);
      setFormData({ patientId: '', type: '' });
      setSelectedPatientObj(null); // Reset display object
      fetchLabTests();
    } catch (err) {
      console.error(err);
      alert('Failed to request test');
    }
  };

  // --- NEW: Handle Patient Selection ---
  const handlePatientSelect = (patient) => {
    setFormData({ ...formData, patientId: patient._id });
    setSelectedPatientObj(patient);
    setPatientDropdownOpen(false);
    setPatientSearchTerm(''); // Clear search term
  };

  // Filter lab tests based on search query
  const filteredLabTests = labTests.filter(test => {
    const searchLower = searchQuery.toLowerCase();
    return (
      test.patientId?.name?.toLowerCase().includes(searchLower) ||
      test.type?.toLowerCase().includes(searchLower) ||
      test.status?.toLowerCase().includes(searchLower)
    );
  });

  // --- NEW: Filter Patients for Dropdown ---
  const filteredPatients = patients.filter(patient => 
    patient.name.toLowerCase().includes(patientSearchTerm.toLowerCase())
  );

  // Sort lab tests
  const sortedLabTests = [...filteredLabTests].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'date':
        comparison = new Date(b.createdAt || Date.now()) - new Date(a.createdAt || Date.now());
        break;
      case 'patient':
        comparison = (a.patientId?.name || '').localeCompare(b.patientId?.name || '');
        break;
      case 'type':
        comparison = (a.type || '').localeCompare(b.type || '');
        break;
      case 'status':
        comparison = (a.status || '').localeCompare(b.status || '');
        break;
      default:
        comparison = 0;
    }
    
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentLabTests = sortedLabTests.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedLabTests.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  // Helper: Get Initials for Avatar
  const getInitials = (name) => {
    return name ? name.charAt(0).toUpperCase() : '?';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
       
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Lab Tests</h1>
          <p className="text-lg text-gray-600">Request and manage patient lab tests</p>
        </div>
        
        {/* Search and Sort Controls */}
        <div className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search lab tests..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Sort by:</span>
            <select 
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split('-');
                setSortBy(field);
                setSortOrder(order);
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="date-desc">Date (Oldest First)</option>
              <option value="date-asc">Date (Newest First)</option>
              <option value="patient-desc">Patient (A-Z)</option>
              <option value="patient-asc">Patient (Z-A)</option>
              <option value="type-desc">Type (A-Z)</option>
              <option value="type-asc">Type (Z-A)</option>
              <option value="status-desc">Status (A-Z)</option>
              <option value="status-asc">Status (Z-A)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
            <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
              <h2 className="text-2xl font-bold text-gray-900">Request Lab Test</h2>
            </div>
            <form onSubmit={handleSubmit} className="space-y-5 mt-6">
              
              {/* --- NEW: SEARCHABLE PATIENT SELECTOR --- */}
              <div className="relative z-30" ref={patientDropdownRef}>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Patient <span className="text-red-500">*</span>
                </label>
                
                {/* Trigger Button */}
                <button
                  type="button"
                  onClick={() => setPatientDropdownOpen(!patientDropdownOpen)}
                  className="w-full pl-3 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white flex items-center justify-between hover:bg-gray-50 transition-colors text-left shadow-sm"
                >
                  <div className="flex items-center space-x-3 overflow-hidden">
                    {selectedPatientObj ? (
                      <>
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold border border-indigo-200 shrink-0">
                          {getInitials(selectedPatientObj.name)}
                        </div>
                        <div className="truncate">
                          <p className="text-sm font-medium text-gray-900">{selectedPatientObj.name}</p>
                          <p className="text-xs text-gray-500 truncate">{selectedPatientObj.email}</p>
                        </div>
                      </>
                    ) : (
                      <span className="text-gray-400">Select Patient</span>
                    )}
                  </div>
                  <svg className={`h-5 w-5 text-gray-400 transition-transform ${patientDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Dropdown Panel */}
                {patientDropdownOpen && (
                  <div className="absolute mt-2 w-full bg-white shadow-2xl rounded-xl border border-gray-200 z-40 overflow-hidden flex flex-col max-h-96">
                    
                    {/* Search Bar */}
                    <div className="p-3 border-b border-gray-100 bg-gray-50">
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                          </svg>
                        </div>
                        <input
                          type="text"
                          placeholder="Search patient..."
                          value={patientSearchTerm}
                          onChange={(e) => setPatientSearchTerm(e.target.value)}
                          className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>

                    {/* Results List */}
                    <div className="overflow-y-auto flex-1 max-h-60">
                      {filteredPatients.length > 0 ? (
                        filteredPatients.map(patient => (
                          <div
                            key={patient._id}
                            onClick={() => handlePatientSelect(patient)}
                            className="px-4 py-3 hover:bg-blue-50 cursor-pointer flex items-center space-x-3 border-b border-gray-50 last:border-0 transition-colors group"
                          >
                            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold border border-indigo-200 shrink-0">
                              {getInitials(patient.name)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 group-hover:text-blue-700 transition-colors truncate">{patient.name}</p>
                              <p className="text-xs text-gray-500 truncate">{patient.email}</p>
                            </div>
                            {selectedPatientObj?._id === patient._id && (
                              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="p-8 text-center">
                          <p className="text-sm text-gray-500">No patients found.</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Test Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white"
                  required
                >
                  <option value="">Select Test</option>
                  <option value="Blood Work">Blood Work</option>
                  <option value="Urine">Urine Analysis</option>
                  <option value="X-Ray">X-Ray</option>
                  <option value="MRI">MRI Scan</option>
                  <option value="CT Scan">CT Scan</option>
                  <option value="Ultrasound">Ultrasound</option>
                  <option value="ECG">ECG</option>
                </select>
              </div>
              <button type="submit" className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-lg shadow-lg hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5">
                Request Test
              </button>
            </form>
          </div>
          {/* Table */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
            <div className="px-8 py-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
              <h2 className="text-2xl font-bold text-gray-900">Test History</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-blue-600 to-indigo-600">
                  <tr>
                    <th 
                      className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider cursor-pointer hover:bg-blue-700"
                      onClick={() => handleSort('patient')}
                    >
                      Patient {sortBy === 'patient' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </th>
                    <th 
                      className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider cursor-pointer hover:bg-blue-700"
                      onClick={() => handleSort('type')}
                    >
                      Type {sortBy === 'type' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </th>
                    <th className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider">
                      Cost
                    </th>
                    <th 
                      className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider cursor-pointer hover:bg-blue-700"
                      onClick={() => handleSort('status')}
                    >
                      Status {sortBy === 'status' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </th>
                    <th 
                      className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider cursor-pointer hover:bg-blue-700"
                      onClick={() => handleSort('date')}
                    >
                      Date {sortBy === 'date' && (sortOrder === 'asc' ? '↑' : '↓')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="px-8 py-12 text-center">
                        <div className="flex flex-col items-center">
                          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                          <p className="text-gray-500">Loading tests...</p>
                        </div>
                      </td>
                    </tr>
                  ) : currentLabTests.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-8 py-12 text-center">
                        <div className="text-gray-500">
                          <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <p className="text-lg">No lab tests found</p>
                          <p className="text-sm mt-2">Request your first test to get started</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    currentLabTests.map(test => (
                      <tr key={test._id} className="hover:bg-gray-50 transition-colors duration-150">
                        <td className="px-8 py-6 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-400 rounded-full flex items-center justify-center text-white font-semibold text-sm mr-3">
                              {test.patientId?.name?.charAt(0)}
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">{test.patientId?.name}</p>
                              <p className="text-sm text-gray-500">{test.patientId?.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-700 font-medium">{test.type}</td>
                        <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-700 font-medium">${test.cost}</td>
                        <td className="px-8 py-6 whitespace-nowrap">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            test.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            {test.status}
                          </span>
                        </td>
                        <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-500">
                          {new Date(test.createdAt || Date.now()).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Pagination */}
            {!loading && sortedLabTests.length > 0 && (
              <div className="px-8 py-6 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-700">
                    Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, sortedLabTests.length)} of {sortedLabTests.length} tests
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    
                    {[...Array(totalPages)].map((_, index) => (
                      <button
                        key={index + 1}
                        onClick={() => handlePageChange(index + 1)}
                        className={`px-3 py-1 border rounded-md text-sm font-medium ${
                          currentPage === index + 1
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                        }`}
                      >
                        {index + 1}
                      </button>
                    ))}
                    
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <Footer/>
    </div>
  );
};

export default DoctorLabTests;