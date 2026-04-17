import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const AdminLabTests = () => {
  const [labTests, setLabTests] = useState([]);
  const [formData, setFormData] = useState({ result: '', cost: '' });
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date-desc'); // Default: newest first
  const [currentPage, setCurrentPage] = useState(1);
  const labTestsPerPage = 15;

  useEffect(() => {
    fetchLabTests();
  }, []);

  const fetchLabTests = async () => {
    try {
      const res = await api.get('/admin/lab-tests');
      setLabTests(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // VALIDATION: Ensure cost is not negative
    if (formData.cost < 0) {
      alert("Cost cannot be negative.");
      return;
    }

    try {
      await api.put(`/admin/lab-tests/${editingId}`, formData);
      setEditingId(null);
      fetchLabTests();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (test) => {
    setFormData({ result: test.result || '', cost: test.cost || '' });
    setEditingId(test._id);
  };

  // Filter lab tests based on search term
  const filteredLabTests = labTests.filter(test => {
    const patientName = test.patientId?.name?.toLowerCase() || '';
    const doctorName = test.doctorId?.name?.toLowerCase() || '';
    const type = test.type?.toLowerCase() || '';
    const searchLower = searchTerm.toLowerCase();
    return patientName.includes(searchLower) || doctorName.includes(searchLower) || type.includes(searchLower);
  });

  // Sort lab tests based on selected sort option
  const sortedLabTests = [...filteredLabTests].sort((a, b) => {
    switch(sortBy) {
      case 'date-desc': // Newest first (default)
        return new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt);
      case 'date-asc': // Oldest first
        return new Date(a.date || a.createdAt) - new Date(b.date || b.createdAt);
      case 'patient-asc': // Patient A-Z
        return (a.patientId?.name || '').localeCompare(b.patientId?.name || '');
      case 'patient-desc': // Patient Z-A
        return (b.patientId?.name || '').localeCompare(a.patientId?.name || '');
      case 'doctor-asc': // Doctor A-Z
        return (a.doctorId?.name || '').localeCompare(b.doctorId?.name || '');
      case 'doctor-desc': // Doctor Z-A
        return (b.doctorId?.name || '').localeCompare(a.doctorId?.name || '');
      case 'type-asc': // Type A-Z
        return (a.type || '').localeCompare(b.type || '');
      case 'type-desc': // Type Z-A
        return (b.type || '').localeCompare(a.type || '');
      case 'status-asc': // Status A-Z
        return (a.status || '').localeCompare(b.status || '');
      case 'status-desc': // Status Z-A
        return (b.status || '').localeCompare(a.status || '');
      default:
        return 0;
    }
  });

  // Get current lab tests for pagination
  const indexOfLastLabTest = currentPage * labTestsPerPage;
  const indexOfFirstLabTest = indexOfLastLabTest - labTestsPerPage;
  const currentLabTests = sortedLabTests.slice(indexOfFirstLabTest, indexOfLastLabTest);

  // Calculate total pages
  const totalPages = Math.ceil(sortedLabTests.length / labTestsPerPage);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setCurrentPage(1);
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  return (
    <div className="bg-gray-50 min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Manage Lab Tests</h1>
            <p className="text-sm text-gray-500">Review and update laboratory test results.</p>
          </div>

          {/* Controls Bar */}
          <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search by patient, doctor, or test type..."
                value={searchTerm}
                onChange={handleSearch}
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
                onChange={handleSortChange}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="date-desc">Date (Newest First)</option>
                <option value="date-asc">Date (Oldest First)</option>
                <option value="patient-asc">Patient (A-Z)</option>
                <option value="patient-desc">Patient (Z-A)</option>
                <option value="doctor-asc">Doctor (A-Z)</option>
                <option value="doctor-desc">Doctor (Z-A)</option>
                <option value="type-asc">Type (A-Z)</option>
                <option value="type-desc">Type (Z-A)</option>
                <option value="status-asc">Status (A-Z)</option>
                <option value="status-desc">Status (Z-A)</option>
              </select>
            </div>
          </div>

          {editingId && (
            <div className="bg-white shadow-lg rounded-xl p-6 mb-6 border-l-4 border-blue-500">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Update Test Results</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* --- UPDATED COST INPUT --- */}
                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700">Cost</label>
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none mt-5">
                    <span className="text-gray-500 font-bold">$</span>
                  </div>
                  <input 
                    type="number" 
                    name="cost" 
                    value={formData.cost} 
                    onChange={handleChange} 
                    className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-2 pl-8 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" 
                    placeholder="Enter cost" 
                    required
                    min="0"
                    step="1"
                    onWheel={(e) => e.target.blur()} 
                    onKeyDown={(e) => {
                      // Prevent entering '-', '.', 'e', 'E', '+' to enforce positive integers
                      if (['-', '.', 'e', 'E', '+'].includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Results / Diagnosis</label>
                  <textarea name="result" value={formData.result} onChange={handleChange} rows="3" className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" placeholder="Enter test results here..." />
                </div>
                <div className="flex gap-4">
                  <button type="submit" className="bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">Update</button>
                  <button type="button" onClick={() => setEditingId(null)} className="bg-gray-200 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-300">Cancel</button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-200">
            <div className="px-6 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Lab Tests List</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cost</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sample Address</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentLabTests.length > 0 ? (
                    currentLabTests.map(test => (
                      <tr key={test._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{test.patientId?.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{test.doctorId?.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{test.type}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${test.cost}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${test.status === 'completed' ? 'bg-green-100 text-green-800' : test.status === 'paid' ? 'bg-blue-100 text-blue-800' : test.status === 'priced' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>
                            {test.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">{test.sampleAddress || 'N/A'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button onClick={() => handleEdit(test)} className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-3 py-1 rounded-lg font-medium">Edit</button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="px-6 py-4 text-center text-sm text-gray-500">
                        No lab tests found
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
                Showing {indexOfFirstLabTest + 1} to {Math.min(indexOfLastLabTest, sortedLabTests.length)} of {sortedLabTests.length} lab tests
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

export default AdminLabTests;