import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const PatientConsultations = () => {
  const [consultations, setConsultations] = useState([]);
  const [filteredConsultations, setFilteredConsultations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  
  // State to track which row is expanded
  const [expandedRowId, setExpandedRowId] = useState(null);
  
  const itemsPerPage = 15;

  useEffect(() => {
    fetchConsultations();
  }, []);

  useEffect(() => {
    let filtered = consultations;
    
    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(cons => 
        cons.appointmentId?.doctorId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cons.appointmentId?.doctorId?.specialization?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cons.diagnosis?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cons.prescription?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cons.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cons.appointmentId?.date?.includes(searchTerm)
      );
    }
    
    // Sort
    filtered.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      
      if (sortField === 'date') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      } else if (sortField === 'doctorName') {
        aVal = a.appointmentId?.doctorId?.name?.toLowerCase() || '';
        bVal = b.appointmentId?.doctorId?.name?.toLowerCase() || '';
      } else if (sortField === 'diagnosis') {
        aVal = a.diagnosis?.toLowerCase() || '';
        bVal = b.diagnosis?.toLowerCase() || '';
      }
      
      if (sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });
    
    setFilteredConsultations(filtered);
  }, [consultations, searchTerm, sortField, sortOrder]);

  const fetchConsultations = async () => {
    try {
      const res = await api.get('/patient/consultations');
      setConsultations(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredConsultations.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.max(1, Math.ceil(filteredConsultations.length / itemsPerPage));

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Helper to truncate text
  const truncateText = (text, length = 40) => {
    if (!text) return '-';
    return text.length > length ? text.substring(0, length) + '...' : text;
  };

  const toggleRow = (id) => {
    setExpandedRowId(expandedRowId === id ? null : id);
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Header */}
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-gray-900 mb-3">My Consultations</h1>
            <p className="text-lg text-gray-600">View your consultation history and prescriptions</p>
          </div>

          {/* Search and Controls */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <div className="relative max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search consultations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full"
              />
            </div>

            {/* Sorting Dropdown */}
            <div className="relative">
              <select
                value={`${sortField}-${sortOrder}`}
                onChange={(e) => {
                  const [field, order] = e.target.value.split('-');
                  setSortField(field);
                  setSortOrder(order);
                }}
                className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="date-desc">Date: Oldest First</option>
                <option value="date-asc">Date: Newest First</option>
                <option value="doctorName-desc">Doctor: A-Z</option>
                <option value="doctorName-asc">Doctor: Z-A</option>
                <option value="diagnosis-desc">Diagnosis: A-Z</option>
                <option value="diagnosis-asc">Diagnosis: Z-A</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          {/* Consultations Table */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
            <div className="px-6 py-5 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-900">Consultation History</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Doctor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Diagnosis
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Prescription
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Notes
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      next date
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider w-20">
                      Details
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentItems.length > 0 ? (
                    currentItems.map(cons => (
                      <React.Fragment key={cons._id}>
                        {/* Main Row */}
                        <tr className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(cons.appointmentId?.date).toLocaleDateString('en-US', { 
                              weekday: 'short', 
                              year: 'numeric', 
                              month: 'short', 
                              day: 'numeric' 
                            })}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{cons.appointmentId?.doctorId?.name}</div>
                            <div className="text-sm text-gray-500">{cons.appointmentId?.doctorId?.specialization}</div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {truncateText(cons.diagnosis, 30)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {truncateText(cons.prescription, 30)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {truncateText(cons.notes, 30)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                            {/* NEW AWESOME BUTTON */}
                            <button
                              onClick={() => toggleRow(cons._id)}
                              className="relative group inline-flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg hover:shadow-indigo-500/40 hover:scale-110 hover:-translate-y-0.5 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                              aria-label="Toggle details"
                            >
                              <svg 
                                className={`h-5 w-5 transition-transform duration-300 ${expandedRowId === cons._id ? 'rotate-180' : ''}`} 
                                fill="none" 
                                stroke="currentColor" 
                                viewBox="0 0 24 24"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                              </svg>
                            </button>
                            {/* END NEW AWESOME BUTTON */}
                          </td>
                        </tr>

                        {/* Expanded Detail Row */}
                        {expandedRowId === cons._id && (
                          <tr>
                            <td colSpan="6" className="px-6 py-4 bg-indigo-50/30 border-b border-indigo-100">
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
                                {/* Full Diagnosis */}
                                <div>
                                  <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-2 text-indigo-900">Diagnosis</h4>
                                  <div className="text-sm text-gray-700 bg-white p-4 rounded-xl shadow-sm border border-indigo-100 min-h-[80px]">
                                    {cons.diagnosis || <span className="text-gray-400 italic">No diagnosis recorded</span>}
                                  </div>
                                </div>

                                {/* Full Prescription */}
                                <div>
                                  <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-2 text-indigo-900">Prescription</h4>
                                  <div className="text-sm text-gray-700 bg-white p-4 rounded-xl shadow-sm border border-indigo-100 min-h-[80px]">
                                    {cons.prescription || <span className="text-gray-400 italic">No prescription recorded</span>}
                                  </div>
                                </div>

                                {/* Full Notes */}
                                <div>
                                  <h4 className="text-sm font-bold text-gray-900 uppercase tracking-wide mb-2 text-indigo-900">Doctor's Notes</h4>
                                  <div className="text-sm text-gray-700 bg-white p-4 rounded-xl shadow-sm border border-indigo-100 min-h-[80px]">
                                    {cons.notes || <span className="text-gray-400 italic">No additional notes</span>}
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                        No consultations found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredConsultations.length)} of {filteredConsultations.length} consultations
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-1 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(number => (
                  <button
                    key={number}
                    onClick={() => paginate(number)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                      currentPage === number
                        ? 'bg-blue-600 text-white'
                        : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {number}
                  </button>
                ))}
                <button
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default PatientConsultations;