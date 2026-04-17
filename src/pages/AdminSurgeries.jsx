import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const AdminSurgeries = () => {
  const [surgeries, setSurgeries] = useState([]);
  const [formData, setFormData] = useState({ notes: '', status: '', cost: '' });
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date-desc'); // Default: newest first
  const [currentPage, setCurrentPage] = useState(1);
  const surgeriesPerPage = 15;

  useEffect(() => {
    fetchSurgeries();
  }, []);

  const fetchSurgeries = async () => {
    try {
      const res = await api.get('/admin/surgeries');
      setSurgeries(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.notes || !formData.status) {
      alert('Please fill all required fields');
      return;
    }

    // VALIDATION: Ensure cost is not negative
    if (formData.cost < 0) {
      alert("Cost cannot be negative.");
      return;
    }

    try {
      await api.put(`/admin/surgeries/${editingId}`, formData);
      setEditingId(null);
      fetchSurgeries();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (surgery) => {
    setFormData({ notes: surgery.notes, status: surgery.status, cost: surgery.cost || '' });
    setEditingId(surgery._id);
  };

  // Filter surgeries based on search term
  const filteredSurgeries = surgeries.filter(surg => {
    const patientName = surg.patientId?.name?.toLowerCase() || '';
    const doctorName = surg.doctorId?.name?.toLowerCase() || '';
    const type = surg.type?.toLowerCase() || '';
    const searchLower = searchTerm.toLowerCase();
    return patientName.includes(searchLower) || doctorName.includes(searchLower) || type.includes(searchLower);
  });

  // Sort surgeries based on selected sort option
  const sortedSurgeries = [...filteredSurgeries].sort((a, b) => {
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

  // Get current surgeries for pagination
  const indexOfLastSurgery = currentPage * surgeriesPerPage;
  const indexOfFirstSurgery = indexOfLastSurgery - surgeriesPerPage;
  const currentSurgeries = sortedSurgeries.slice(indexOfFirstSurgery, indexOfLastSurgery);

  // Calculate total pages
  const totalPages = Math.ceil(sortedSurgeries.length / surgeriesPerPage);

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
            <h1 className="text-3xl font-bold text-gray-900">Manage Surgeries</h1>
            <p className="text-sm text-gray-500">Update surgery details and status.</p>
          </div>

          {/* Controls Bar */}
          <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search by patient, doctor, or surgery type..."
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

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form Section */}
            <div className="lg:col-span-1">
              <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Edit Surgery</h2>
                {editingId ? (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Notes</label>
                      <textarea 
                        name="notes" 
                        value={formData.notes} 
                        onChange={handleChange} 
                        rows="4"
                        className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" 
                        required 
                      />
                    </div>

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
                      <label className="block text-sm font-medium text-gray-700">Status</label>
                      <select 
                        name="status" 
                        value={formData.status} 
                        onChange={handleChange} 
                        className="mt-1 block w-full border border-gray-300 rounded-lg shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white"
                        required
                      >
                        <option value="">Select Status</option>
                        <option value="pending_payment">Pending Payment</option>
                        <option value="scheduled">Scheduled</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                    <div className="flex gap-4 pt-2">
                      <button 
                        type="submit" 
                        className="flex-1 flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        Update Surgery
                      </button>
                      <button 
                        type="button" 
                        onClick={() => { setEditingId(null); setFormData({ notes: '', status: '', cost: '' }); }}
                        className="flex-1 flex justify-center py-2 px-4 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <p className="text-sm text-gray-500">Select a surgery from the list to edit details.</p>
                )}
              </div>
            </div>

            {/* List Section */}
            <div className="lg:col-span-2">
              <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-200">
                <div className="px-6 py-5 sm:px-6 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Surgeries List</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cost</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {currentSurgeries.length > 0 ? (
                        currentSurgeries.map(surg => (
                          <tr key={surg._id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">{surg.patientId?.name}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{surg.doctorId?.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{surg.type}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{surg.date?.slice(0,10)}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{surg.cost || 'N/A'}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                surg.status === 'completed' ? 'bg-green-100 text-green-800' : 
                                surg.status === 'scheduled' ? 'bg-blue-100 text-blue-800' : 
                                'bg-red-100 text-red-800'
                              }`}>
                                {surg.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <button onClick={() => handleEdit(surg)} className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-3 py-1 rounded-lg font-medium">Edit</button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="7" className="px-6 py-4 text-center text-sm text-gray-500">
                            No surgeries found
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
                    Showing {indexOfFirstSurgery + 1} to {Math.min(indexOfLastSurgery, sortedSurgeries.length)} of {sortedSurgeries.length} surgeries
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
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default AdminSurgeries;