import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const DoctorPatientHistory = () => {
  const { id } = useParams();
  const [history, setHistory] = useState({ patient: {}, consultations: [], labTests: [], surgeries: [] });
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination and search states for patient list
  const [patientSearchQuery, setPatientSearchQuery] = useState('');
  const [patientCurrentPage, setPatientCurrentPage] = useState(1);
  const [patientItemsPerPage] = useState(15);
  const [patientSortOrder, setPatientSortOrder] = useState('asc');
  const [patientSortBy, setPatientSortBy] = useState('name');
  
  // Pagination and search states for consultations
  const [consultationSearchQuery, setConsultationSearchQuery] = useState('');
  const [consultationCurrentPage, setConsultationCurrentPage] = useState(1);
  const [consultationItemsPerPage] = useState(15);
  const [consultationSortOrder, setConsultationSortOrder] = useState('desc');
  const [consultationSortBy, setConsultationSortBy] = useState('date');
  
  // Pagination and search states for lab tests
  const [labTestSearchQuery, setLabTestSearchQuery] = useState('');
  const [labTestCurrentPage, setLabTestCurrentPage] = useState(1);
  const [labTestItemsPerPage] = useState(15);
  const [labTestSortOrder, setLabTestSortOrder] = useState('desc');
  const [labTestSortBy, setLabTestSortBy] = useState('date');
  
  // Pagination and search states for surgeries
  const [surgerySearchQuery, setSurgerySearchQuery] = useState('');
  const [surgeryCurrentPage, setSurgeryCurrentPage] = useState(1);
  const [surgeryItemsPerPage] = useState(15);
  const [surgerySortOrder, setSurgerySortOrder] = useState('desc');
  const [surgerySortBy, setSurgerySortBy] = useState('date');

  useEffect(() => {
    if (id) {
      fetchHistory(id);
    } else {
      fetchPatients();
    }
  }, [id]);

  const fetchPatients = async () => {
    try {
      const res = await api.get('/doctor/patients');
      setPatients(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async (patientId) => {
    try {
      const res = await api.get(`/doctor/patients/${patientId}/history`);
      setHistory(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Filter and sort patients
  const filteredPatients = patients.filter(patient => {
    const searchLower = patientSearchQuery.toLowerCase();
    return (
      patient.name.toLowerCase().includes(searchLower) ||
      patient.email?.toLowerCase().includes(searchLower) ||
      patient.phone?.toLowerCase().includes(searchLower)
    );
  });

  const sortedPatients = [...filteredPatients].sort((a, b) => {
    let comparison = 0;
    switch (patientSortBy) {
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'email':
        comparison = (a.email || '').localeCompare(b.email || '');
        break;
      case 'phone':
        comparison = (a.phone || '').localeCompare(b.phone || '');
        break;
      default:
        comparison = 0;
    }
    return patientSortOrder === 'asc' ? comparison : -comparison;
  });

  const patientTotalPages = Math.ceil(sortedPatients.length / patientItemsPerPage);
  const patientIndexOfLastItem = patientCurrentPage * patientItemsPerPage;
  const patientIndexOfFirstItem = patientIndexOfLastItem - patientItemsPerPage;
  const currentPatients = sortedPatients.slice(patientIndexOfFirstItem, patientIndexOfLastItem);

  // Filter and sort consultations
  const filteredConsultations = history.consultations.filter(cons => {
    const searchLower = consultationSearchQuery.toLowerCase();
    return (
      cons.diagnosis?.toLowerCase().includes(searchLower) ||
      cons.appointmentId?.doctorId?.name?.toLowerCase().includes(searchLower)
    );
  });

  const sortedConsultations = [...filteredConsultations].sort((a, b) => {
    let comparison = 0;
    switch (consultationSortBy) {
      case 'date':
        comparison = new Date(b.appointmentId.date) - new Date(a.appointmentId.date);
        break;
      case 'doctor':
        comparison = (a.appointmentId?.doctorId?.name || '').localeCompare(b.appointmentId?.doctorId?.name || '');
        break;
      case 'diagnosis':
        comparison = (a.diagnosis || '').localeCompare(b.diagnosis || '');
        break;
      default:
        comparison = 0;
    }
    return consultationSortOrder === 'asc' ? comparison : -comparison;
  });

  const consultationTotalPages = Math.ceil(sortedConsultations.length / consultationItemsPerPage);
  const consultationIndexOfLastItem = consultationCurrentPage * consultationItemsPerPage;
  const consultationIndexOfFirstItem = consultationIndexOfLastItem - consultationItemsPerPage;
  const currentConsultations = sortedConsultations.slice(consultationIndexOfFirstItem, consultationIndexOfLastItem);

  // Filter and sort lab tests
  const filteredLabTests = history.labTests.filter(test => {
    const searchLower = labTestSearchQuery.toLowerCase();
    return (
      test.type?.toLowerCase().includes(searchLower) ||
      test.result?.toLowerCase().includes(searchLower)
    );
  });

  const sortedLabTests = [...filteredLabTests].sort((a, b) => {
    let comparison = 0;
    switch (labTestSortBy) {
      case 'date':
        comparison = new Date(b.createdAt) - new Date(a.createdAt);
        break;
      case 'type':
        comparison = (a.type || '').localeCompare(b.type || '');
        break;
      case 'result':
        comparison = (a.result || '').localeCompare(b.result || '');
        break;
      default:
        comparison = 0;
    }
    return labTestSortOrder === 'asc' ? comparison : -comparison;
  });

  const labTestTotalPages = Math.ceil(sortedLabTests.length / labTestItemsPerPage);
  const labTestIndexOfLastItem = labTestCurrentPage * labTestItemsPerPage;
  const labTestIndexOfFirstItem = labTestIndexOfLastItem - labTestItemsPerPage;
  const currentLabTests = sortedLabTests.slice(labTestIndexOfFirstItem, labTestIndexOfLastItem);

  // Filter and sort surgeries
  const filteredSurgeries = history.surgeries.filter(surg => {
    const searchLower = surgerySearchQuery.toLowerCase();
    return (
      surg.type?.toLowerCase().includes(searchLower) ||
      surg.status?.toLowerCase().includes(searchLower)
    );
  });

  const sortedSurgeries = [...filteredSurgeries].sort((a, b) => {
    let comparison = 0;
    switch (surgerySortBy) {
      case 'date':
        comparison = new Date(b.date) - new Date(a.date);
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
    return surgerySortOrder === 'asc' ? comparison : -comparison;
  });

  const surgeryTotalPages = Math.ceil(sortedSurgeries.length / surgeryItemsPerPage);
  const surgeryIndexOfLastItem = surgeryCurrentPage * surgeryItemsPerPage;
  const surgeryIndexOfFirstItem = surgeryIndexOfLastItem - surgeryItemsPerPage;
  const currentSurgeries = sortedSurgeries.slice(surgeryIndexOfFirstItem, surgeryIndexOfLastItem);

  const handlePatientSort = (field) => {
    if (patientSortBy === field) {
      setPatientSortOrder(patientSortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setPatientSortBy(field);
      setPatientSortOrder('asc');
    }
  };

  const handleConsultationSort = (field) => {
    if (consultationSortBy === field) {
      setConsultationSortOrder(consultationSortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setConsultationSortBy(field);
      setConsultationSortOrder('desc');
    }
  };

  const handleLabTestSort = (field) => {
    if (labTestSortBy === field) {
      setLabTestSortOrder(labTestSortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setLabTestSortBy(field);
      setLabTestSortOrder('desc');
    }
  };

  const handleSurgerySort = (field) => {
    if (surgerySortBy === field) {
      setSurgerySortOrder(surgerySortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSurgerySortBy(field);
      setSurgerySortOrder('desc');
    }
  };

  if (!id) {
    return (
      <div className="bg-gray-50 min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-grow">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                <p className="mt-4 text-gray-500">Loading patients...</p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="px-8 py-6 bg-gradient-to-r from-blue-600 to-indigo-600">
                  <h2 className="text-2xl font-bold text-white">My Patients</h2>
                </div>
                
                {/* Search and Sort Controls */}
                <div className="px-8 py-4 border-b border-gray-200 bg-gray-50">
                  <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="relative flex-1 max-w-md">
                      <input
                        type="text"
                        placeholder="Search patients..."
                        value={patientSearchQuery}
                        onChange={(e) => setPatientSearchQuery(e.target.value)}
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
                        value={`${patientSortBy}-${patientSortOrder}`}
                        onChange={(e) => {
                          const [field, order] = e.target.value.split('-');
                          setPatientSortBy(field);
                          setPatientSortOrder(order);
                        }}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="name-asc">Name (A-Z)</option>
                        <option value="name-desc">Name (Z-A)</option>
                        <option value="email-asc">Email (A-Z)</option>
                        <option value="email-desc">Email (Z-A)</option>
                        <option value="phone-asc">Phone (A-Z)</option>
                        <option value="phone-desc">Phone (Z-A)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gradient-to-r from-blue-600 to-indigo-600">
                      <tr>
                        <th 
                          className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider cursor-pointer hover:bg-blue-700"
                          onClick={() => handlePatientSort('name')}
                        >
                          Name {patientSortBy === 'name' && (patientSortOrder === 'asc' ? '↑' : '↓')}
                        </th>
                        <th 
                          className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider cursor-pointer hover:bg-blue-700"
                          onClick={() => handlePatientSort('email')}
                        >
                          Email {patientSortBy === 'email' && (patientSortOrder === 'asc' ? '↑' : '↓')}
                        </th>
                        <th 
                          className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider cursor-pointer hover:bg-blue-700"
                          onClick={() => handlePatientSort('phone')}
                        >
                          Phone {patientSortBy === 'phone' && (patientSortOrder === 'asc' ? '↑' : '↓')}
                        </th>
                        <th className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider">Blood Group</th>
                        <th className="px-8 py-4 text-right text-sm font-semibold text-white uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {currentPatients.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="px-8 py-12 text-center">
                            <div className="text-gray-500">
                              <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                              <p className="text-lg">No patients found</p>
                              <p className="text-sm mt-2">Add patients to see their history</p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        currentPatients.map(patient => (
                          <tr key={patient._id} className="hover:bg-gray-50 transition-colors duration-150">
                            <td className="px-8 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">{patient.name}</td>
                            <td className="px-8 py-4 whitespace-nowrap text-sm text-gray-700">{patient.email || 'N/A'}</td>
                            <td className="px-8 py-4 whitespace-nowrap text-sm text-gray-700">{patient.phone || 'N/A'}</td>
                            <td className="px-8 py-4 whitespace-nowrap text-sm text-gray-700">{patient.bloodGroup || 'N/A'}</td>
                            <td className="px-8 py-4 whitespace-nowrap text-right">
                              <Link to={`/doctor/patient-history/${patient._id}`} className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-sm font-semibold rounded-lg hover:from-blue-600 hover:to-indigo-600 shadow-md hover:shadow-lg transition-all duration-300">
                                View History
                              </Link>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                
                {/* Patient Pagination */}
                {patientTotalPages > 1 && (
                  <div className="px-8 py-6 border-t border-gray-200">
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-700">
                        Showing {patientIndexOfFirstItem + 1} to {Math.min(patientIndexOfLastItem, sortedPatients.length)} of {sortedPatients.length} patients
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setPatientCurrentPage(patientCurrentPage - 1)}
                          disabled={patientCurrentPage === 1}
                          className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Previous
                        </button>
                        
                        {[...Array(patientTotalPages)].map((_, index) => (
                          <button
                            key={index + 1}
                            onClick={() => setPatientCurrentPage(index + 1)}
                            className={`px-3 py-1 border rounded-md text-sm font-medium ${
                              patientCurrentPage === index + 1
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                            }`}
                          >
                            {index + 1}
                          </button>
                        ))}
                        
                        <button
                          onClick={() => setPatientCurrentPage(patientCurrentPage + 1)}
                          disabled={patientCurrentPage === patientTotalPages}
                          className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-500">Loading patient history...</p>
            </div>
          ) : (
            <>
              {/* Patient Info Card */}
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8">
                <div className="px-8 py-6 bg-gradient-to-r from-blue-600 to-indigo-600">
                  <h2 className="text-2xl font-bold text-white">Patient Profile</h2>
                </div>
                <div className="px-8 py-6">
                  <div className="flex items-center space-x-6">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-400 to-indigo-400 flex items-center justify-center text-white font-bold text-3xl shadow-lg">
                      {history.patient.name ? history.patient.name.charAt(0) : 'P'}
                    </div>
                    <div>
                      <h3 className="text-3xl font-bold text-gray-900">{history.patient.name || 'Unknown Patient'}</h3>
                      <p className="text-lg text-gray-600">{history.patient.email || 'No Email'}</p>
                      <p className="flex space-x-3 mt-3">
                        <span className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-semibold">Blood: {history.patient.bloodGroup || 'N/A'}</span>
                        <span className="bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-semibold">Age: {history.patient.dob ? new Date().getFullYear() - new Date(history.patient.dob).getFullYear() : 'N/A'}</span>
                        <span className="bg-purple-100 text-purple-800 px-4 py-2 rounded-full text-sm font-semibold">Gender: {history.patient.gender || 'N/A'}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sections */}
              <div className="space-y-8">
                
                {/* Consultations */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                  <div className="px-8 py-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                    <div className="flex justify-between items-center">
                      <h2 className="text-2xl font-bold text-gray-900">Consultations</h2>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Search consultations..."
                          value={consultationSearchQuery}
                          onChange={(e) => setConsultationSearchQuery(e.target.value)}
                          className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                        <select 
                          value={`${consultationSortBy}-${consultationSortOrder}`}
                          onChange={(e) => {
                            const [field, order] = e.target.value.split('-');
                            setConsultationSortBy(field);
                            setConsultationSortOrder(order);
                          }}
                          className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="date-desc">Date (Oldest First)</option>
                          <option value="date-asc">Date (Newest First)</option>
                          <option value="doctor-desc">Doctor (A-Z)</option>
                          <option value="doctor-asc">Doctor (Z-A)</option>
                          <option value="diagnosis-desc">Diagnosis (A-Z)</option>
                          <option value="diagnosis-asc">Diagnosis (Z-A)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gradient-to-r from-blue-600 to-indigo-600">
                        <tr>
                          <th 
                            className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider cursor-pointer hover:bg-blue-700"
                            onClick={() => handleConsultationSort('date')}
                          >
                            Date {consultationSortBy === 'date' && (consultationSortOrder === 'asc' ? '↑' : '↓')}
                          </th>
                          <th 
                            className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider cursor-pointer hover:bg-blue-700"
                            onClick={() => handleConsultationSort('doctor')}
                          >
                            Doctor {consultationSortBy === 'doctor' && (consultationSortOrder === 'asc' ? '↑' : '↓')}
                          </th>
                          <th 
                            className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider cursor-pointer hover:bg-blue-700"
                            onClick={() => handleConsultationSort('diagnosis')}
                          >
                            Diagnosis {consultationSortBy === 'diagnosis' && (consultationSortOrder === 'asc' ? '↑' : '↓')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {currentConsultations.length === 0 ? (
                          <tr>
                            <td colSpan="3" className="px-8 py-12 text-center">
                              <div className="text-gray-500">
                                <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <p className="text-lg">No consultations recorded</p>
                                <p className="text-sm mt-2">Start documenting patient consultations</p>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          currentConsultations.map(cons => (
                            <tr key={cons._id} className="hover:bg-gray-50 transition-colors duration-150">
                              <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-500">
                                {new Date(cons.appointmentId.date).toLocaleDateString('en-US', { 
                                  year: 'numeric', 
                                  month: 'short', 
                                  day: 'numeric'
                                })} {cons.appointmentId.time}
                              </td>
                              <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-900 font-semibold">
                                {cons.appointmentId?.doctorId?.name || 'You'}
                              </td>
                              <td className="px-8 py-6 text-sm text-gray-700 max-w-md">
                                {cons.diagnosis}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  
                  {/* Consultation Pagination */}
                  {consultationTotalPages > 1 && (
                    <div className="px-8 py-6 border-t border-gray-200">
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-700">
                          Showing {consultationIndexOfFirstItem + 1} to {Math.min(consultationIndexOfLastItem, sortedConsultations.length)} of {sortedConsultations.length} consultations
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => setConsultationCurrentPage(consultationCurrentPage - 1)}
                            disabled={consultationCurrentPage === 1}
                            className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Previous
                          </button>
                          
                          {[...Array(consultationTotalPages)].map((_, index) => (
                            <button
                              key={index + 1}
                              onClick={() => setConsultationCurrentPage(index + 1)}
                              className={`px-3 py-1 border rounded-md text-sm font-medium ${
                                consultationCurrentPage === index + 1
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                              }`}
                            >
                              {index + 1}
                            </button>
                          ))}
                          
                          <button
                            onClick={() => setConsultationCurrentPage(consultationCurrentPage + 1)}
                            disabled={consultationCurrentPage === consultationTotalPages}
                            className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Lab Tests */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                  <div className="px-8 py-6 border-b border-gray-200 bg-gradient-to-r from-green-50 to-emerald-50">
                    <div className="flex justify-between items-center">
                      <h2 className="text-2xl font-bold text-gray-900">Lab Tests</h2>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Search lab tests..."
                          value={labTestSearchQuery}
                          onChange={(e) => setLabTestSearchQuery(e.target.value)}
                          className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        />
                        <select 
                          value={`${labTestSortBy}-${labTestSortOrder}`}
                          onChange={(e) => {
                            const [field, order] = e.target.value.split('-');
                            setLabTestSortBy(field);
                            setLabTestSortOrder(order);
                          }}
                          className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
                        >
                          <option value="date-desc">Date (Newest First)</option>
                          <option value="date-asc">Date (Oldest First)</option>
                          <option value="type-desc">Type (A-Z)</option>
                          <option value="type-asc">Type (Z-A)</option>
                          <option value="result-desc">Result (A-Z)</option>
                          <option value="result-asc">Result (Z-A)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gradient-to-r from-green-600 to-emerald-600">
                        <tr>
                          <th 
                            className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider cursor-pointer hover:bg-green-700"
                            onClick={() => handleLabTestSort('type')}
                          >
                            Type {labTestSortBy === 'type' && (labTestSortOrder === 'asc' ? '↑' : '↓')}
                          </th>
                          <th 
                            className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider cursor-pointer hover:bg-green-700"
                            onClick={() => handleLabTestSort('result')}
                          >
                            Result {labTestSortBy === 'result' && (labTestSortOrder === 'asc' ? '↑' : '↓')}
                          </th>
                          <th 
                            className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider cursor-pointer hover:bg-green-700"
                            onClick={() => handleLabTestSort('date')}
                          >
                            Date {labTestSortBy === 'date' && (labTestSortOrder === 'asc' ? '↑' : '↓')}
                          </th>
                          <th className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider">Report</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {currentLabTests.length === 0 ? (
                          <tr>
                            <td colSpan="4" className="px-8 py-12 text-center">
                              <div className="text-gray-500">
                                <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <p className="text-lg">No lab tests recorded</p>
                                <p className="text-sm mt-2">Order lab tests for this patient</p>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          currentLabTests.map(test => (
                            <tr key={test._id} className="hover:bg-gray-50 transition-colors duration-150">
                              <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-700 font-semibold">{test.type}</td>
                              <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-700 max-w-md truncate">{test.result || 'Pending'}</td>
                              <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-500">
                                {new Date(test.createdAt || Date.now()).toLocaleDateString('en-US', { 
                                  year: 'numeric', 
                                  month: 'short', 
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </td>
                              <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-700">
                                {test.reportFile ? (
                                  <a href={`/uploads/${test.reportFile}`} download className="text-blue-600 hover:underline">Download</a>
                                ) : 'N/A'}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  
                  {/* Lab Test Pagination */}
                  {labTestTotalPages > 1 && (
                    <div className="px-8 py-6 border-t border-gray-200">
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-700">
                          Showing {labTestIndexOfFirstItem + 1} to {Math.min(labTestIndexOfLastItem, sortedLabTests.length)} of {sortedLabTests.length} tests
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => setLabTestCurrentPage(labTestCurrentPage - 1)}
                            disabled={labTestCurrentPage === 1}
                            className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Previous
                          </button>
                          
                          {[...Array(labTestTotalPages)].map((_, index) => (
                            <button
                              key={index + 1}
                              onClick={() => setLabTestCurrentPage(index + 1)}
                              className={`px-3 py-1 border rounded-md text-sm font-medium ${
                                labTestCurrentPage === index + 1
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                              }`}
                            >
                              {index + 1}
                            </button>
                          ))}
                          
                          <button
                            onClick={() => setLabTestCurrentPage(labTestCurrentPage + 1)}
                            disabled={labTestCurrentPage === labTestTotalPages}
                            className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Surgeries */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                  <div className="px-8 py-6 border-b border-gray-200 bg-gradient-to-r from-red-50 to-pink-50">
                    <div className="flex justify-between items-center">
                      <h2 className="text-2xl font-bold text-gray-900">Surgeries</h2>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Search surgeries..."
                          value={surgerySearchQuery}
                          onChange={(e) => setSurgerySearchQuery(e.target.value)}
                          className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
                        />
                        <select 
                          value={`${surgerySortBy}-${surgerySortOrder}`}
                          onChange={(e) => {
                            const [field, order] = e.target.value.split('-');
                            setSurgerySortBy(field);
                            setSurgerySortOrder(order);
                          }}
                          className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
                        >
                          <option value="date-desc">Date (Newest First)</option>
                          <option value="date-asc">Date (Oldest First)</option>
                          <option value="type-desc">Type (A-Z)</option>
                          <option value="type-asc">Type (Z-A)</option>
                          <option value="status-desc">Status (A-Z)</option>
                          <option value="status-asc">Status (Z-A)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gradient-to-r from-red-600 to-pink-600">
                        <tr>
                          <th 
                            className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider cursor-pointer hover:bg-red-700"
                            onClick={() => handleSurgerySort('date')}
                          >
                            Date {surgerySortBy === 'date' && (surgerySortOrder === 'asc' ? '↑' : '↓')}
                          </th>
                          <th 
                            className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider cursor-pointer hover:bg-red-700"
                            onClick={() => handleSurgerySort('type')}
                          >
                            Type {surgerySortBy === 'type' && (surgerySortOrder === 'asc' ? '↑' : '↓')}
                          </th>
                          <th 
                            className="px-8 py-4 text-left text-sm font-semibold text-white uppercase tracking-wider cursor-pointer hover:bg-red-700"
                            onClick={() => handleSurgerySort('status')}
                          >
                            Status {surgerySortBy === 'status' && (surgerySortOrder === 'asc' ? '↑' : '↓')}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {currentSurgeries.length === 0 ? (
                          <tr>
                            <td colSpan="3" className="px-8 py-12 text-center">
                              <div className="text-gray-500">
                                <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <p className="text-lg">No surgeries recorded</p>
                                <p className="text-sm mt-2">Document patient surgeries</p>
                              </div>
                            </td>
                          </tr>
                        ) : (
                          currentSurgeries.map(surg => (
                            <tr key={surg._id} className="hover:bg-gray-50 transition-colors duration-150">
                              <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-500">
                                {new Date(surg.date).toLocaleDateString('en-US', { 
                                  year: 'numeric', 
                                  month: 'short', 
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </td>
                              <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-700 font-semibold">{surg.type}</td>
                              <td className="px-8 py-6 whitespace-nowrap">
                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                    surg.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                                }`}>
                                  {surg.status}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                  
                  {/* Surgery Pagination */}
                  {surgeryTotalPages > 1 && (
                    <div className="px-8 py-6 border-t border-gray-200">
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-700">
                          Showing {surgeryIndexOfFirstItem + 1} to {Math.min(surgeryIndexOfLastItem, sortedSurgeries.length)} of {sortedSurgeries.length} surgeries
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => setSurgeryCurrentPage(surgeryCurrentPage - 1)}
                            disabled={surgeryCurrentPage === 1}
                            className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Previous
                          </button>
                          
                          {[...Array(surgeryTotalPages)].map((_, index) => (
                            <button
                              key={index + 1}
                              onClick={() => setSurgeryCurrentPage(index + 1)}
                              className={`px-3 py-1 border rounded-md text-sm font-medium ${
                                surgeryCurrentPage === index + 1
                                  ? 'bg-indigo-600 text-white border-indigo-600'
                                  : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
                              }`}
                            >
                              {index + 1}
                            </button>
                          ))}
                          
                          <button
                            onClick={() => setSurgeryCurrentPage(surgeryCurrentPage + 1)}
                            disabled={surgeryCurrentPage === surgeryTotalPages}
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
            </>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default DoctorPatientHistory;