import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const DoctorConsultations = () => {
  const [consultations, setConsultations] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLabModalOpen, setIsLabModalOpen] = useState(false);
  const [labFormData, setLabFormData] = useState({ patientId: '', type: '', cost: '' });
  const [formData, setFormData] = useState({ appointmentId: '', diagnosis: '', prescription: '', notes: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(15);
  const [sortOrder, setSortOrder] = useState('desc');
  const [sortBy, setSortBy] = useState('date');

  useEffect(() => {
    fetchConsultations();
    fetchAppointments();
  }, []);

  const fetchConsultations = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/doctor/consultations');
      setConsultations(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to load consultations. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/doctor/appointments');
      const confirmedApps = res.data.filter(app => app.status === 'confirmed');
      setAppointments(confirmedApps);
    } catch (err) {
      console.error(err);
      setError('Failed to load appointments. Please try again.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!formData.appointmentId) {
      setError('Please select an appointment');
      return;
    }
    try {
      await api.post('/doctor/consultations', formData);
      setIsModalOpen(false);
      setFormData({ appointmentId: '', diagnosis: '', prescription: '', notes: '' });
      fetchConsultations();
      fetchAppointments();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.msg || 'Failed to save consultation');
    }
  };

  const handleLabSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/doctor/lab-tests', labFormData);
      setIsLabModalOpen(false);
      setLabFormData({ patientId: '', type: '', cost: '' });
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.msg || 'Failed to request lab test');
    }
  };

  const openLabModal = (cons) => {
    setLabFormData({ ...labFormData, patientId: cons.appointmentId.patientId._id });
    setIsLabModalOpen(true);
  };

  // Filter consultations based on search query
  const filteredConsultations = consultations.filter(consultation => {
    const searchLower = searchQuery.toLowerCase();
    return (
      consultation.appointmentId?.patientId?.name?.toLowerCase().includes(searchLower) ||
      consultation.diagnosis?.toLowerCase().includes(searchLower) ||
      consultation.prescription?.toLowerCase().includes(searchLower) ||
      consultation.notes?.toLowerCase().includes(searchLower)
    );
  });

  // Sort consultations
  const sortedConsultations = [...filteredConsultations].sort((a, b) => {
    let comparison = 0;
    
    switch (sortBy) {
      case 'date':
        comparison = new Date(b.createdAt || Date.now()) - new Date(a.createdAt || Date.now());
        break;
      case 'patient':
        comparison = (a.appointmentId?.patientId?.name || '').localeCompare(b.appointmentId?.patientId?.name || '');
        break;
      case 'diagnosis':
        comparison = (a.diagnosis || '').localeCompare(b.diagnosis || '');
        break;
      default:
        comparison = 0;
    }
    
    return sortOrder === 'asc' ? comparison : -comparison;
  });

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentConsultations = sortedConsultations.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sortedConsultations.length / itemsPerPage);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Consultations</h1>
            <p className="text-lg text-gray-600">Log medical diagnosis and prescriptions</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
          >
            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m0 0H4v2a2 2 0 012 2v12a2 2 0 012 2v2H4m0 0h16" />
            </svg>
            New Consultation
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* Search and Sort Controls */}
        <div className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search consultations..."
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
              <option value="date-asc">Date (Newest First)</option>
              <option value="date-desc">Date (Oldest First)</option>
              <option value="patient-desc">Patient (A-Z)</option>
              <option value="patient-asc">Patient (Z-A)</option>
              <option value="diagnosis-desc">Diagnosis (A-Z)</option>
              <option value="diagnosis-asc">Diagnosis (Z-A)</option>
            </select>
          </div>
        </div>

        {/* Consultation Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-opacity-60 backdrop-blur-sm"></div>
            <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full p-8 transform transition-all duration-300 scale-100">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">New Consultation</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Select Appointment</label>
                  <select 
                    required 
                    value={formData.appointmentId} 
                    onChange={(e) => setFormData({...formData, appointmentId: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  >
                    <option value="">Select an appointment...</option>
                    {appointments.map(app => (
                      <option key={app._id} value={app._id}>
                        {app.patientId.name} - {new Date(app.date).toLocaleDateString()} {app.time}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Diagnosis</label>
                  <textarea 
                    required 
                    value={formData.diagnosis}
                    onChange={(e) => setFormData({...formData, diagnosis: e.target.value})}
                    rows="4"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                    placeholder="Patient symptoms and diagnosis..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Prescription</label>
                  <textarea 
                    value={formData.prescription}
                    onChange={(e) => setFormData({...formData, prescription: e.target.value})}
                    rows="3"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                    placeholder="Medicines & dosage..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Notes</label>
                  <textarea 
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    rows="3"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 resize-none"
                    placeholder="Additional notes or observations..."
                  />
                </div>
                <div className="flex justify-end pt-4 space-x-3">
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)}
                    className="px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors duration-200"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    Save Consultation
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Lab Test Modal */}
        {isLabModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-opacity-30 backdrop-blur-sm"></div>
            <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full p-8 transform transition-all duration-300 scale-100">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Request Lab Test</h2>
                <button onClick={() => setIsLabModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <form onSubmit={handleLabSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Test Type</label>
                  <select 
                    value={labFormData.type}
                    onChange={(e) => setLabFormData({...labFormData, type: e.target.value})}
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
             { /*  <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Cost</label>
                  <input 
                    type="number" 
                    required 
                    value={labFormData.cost} 
                    onChange={(e) => setLabFormData({...labFormData, cost: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="Enter cost"
                  />
                </div>*/}
                <div className="flex justify-end pt-4 space-x-3">
                  <button 
                    type="button" 
                    onClick={() => setIsLabModalOpen(false)}
                    className="px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors duration-200"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    Request Test
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Consultations List */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="px-8 py-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <h2 className="text-2xl font-bold text-gray-900">Recent Consultations</h2>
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
                    onClick={() => handleSort('diagnosis')}
                  >
                    Diagnosis {sortBy === 'diagnosis' && (sortOrder === 'asc' ? '↑' : '↓')}
                  </th>
                  <th className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider">
                    Prescription
                  </th>
                  <th className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider">
                    Notes
                  </th>
                  <th 
                    className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider cursor-pointer hover:bg-blue-700"
                    onClick={() => handleSort('date')}
                  >
                    Date {sortBy === 'date' && (sortOrder === 'asc' ? '↑' : '↓')}
                  </th>
                  <th className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="6" className="px-8 py-12 text-center">
                      <div className="flex flex-col items-center">
                        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
                        <p className="text-gray-500">Loading consultations...</p>
                      </div>
                    </td>
                  </tr>
                ) : currentConsultations.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-8 py-12 text-center">
                      <div className="text-gray-500">
                        <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="text-lg">No consultations found</p>
                        <p className="text-sm mt-2">Start by adding your first consultation</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  currentConsultations.map(cons => (
                    <tr key={cons._id} className="hover:bg-gray-50 transition-colors duration-150">
                      <td className="px-8 py-6 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-400 to-indigo-400 rounded-full flex items-center justify-center text-white font-semibold text-sm mr-3">
                            {cons.appointmentId?.patientId?.name?.charAt(0) || '?'}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{cons.appointmentId?.patientId?.name || 'Unknown'}</p>
                            <p className="text-sm text-gray-500">{cons.appointmentId?.patientId?.email || ''}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-sm text-gray-700 max-w-xs truncate">{cons.diagnosis}</td>
                      <td className="px-8 py-6 text-sm text-gray-700 max-w-xs truncate">{cons.prescription}</td>
                      <td className="px-8 py-6 text-sm text-gray-700 max-w-xs truncate">{cons.notes}</td>
                      <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-500">
                        {new Date(cons.createdAt || Date.now()).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'short', 
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-500">
                        <button 
                          onClick={() => openLabModal(cons)}
                          className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                        >
                          Request Lab Test
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          {!loading && sortedConsultations.length > 0 && (
            <div className="px-8 py-6 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, sortedConsultations.length)} of {sortedConsultations.length} consultations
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
      <Footer/>
    </div>
  );
};

export default DoctorConsultations;