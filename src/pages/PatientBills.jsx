import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
const PatientBills = () => {
  const [bills, setBills] = useState([]);
  const [filteredBills, setFilteredBills] = useState([]);
  const [message, setMessage] = useState(null);
 
  // Filters
  const [categoryFilter, setCategoryFilter] = useState('All'); // NEW: Category State
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc'); // Default: Newest First
 
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;
  const location = useLocation();

  // NEW: Appointments state to check statuses
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    fetchBills();
    fetchAppointments(); // NEW: Fetch appointments
    // Check query params for messages
    const query = new URLSearchParams(location.search);
    if (query.get('success')) {
      setMessage({ type: 'success', text: 'Payment successful! Your bill has been updated.' });
      setTimeout(() => setMessage(null), 5000); // Auto clear message
    } else if (query.get('error')) {
      setMessage({ type: 'error', text: `Payment error: ${query.get('error')}` });
      setTimeout(() => setMessage(null), 5000);
    }
  }, [location]);
  useEffect(() => {
    let filtered = bills;
   
    // 1. Category Filter
    if (categoryFilter !== 'All') {
      filtered = filtered.filter(bill => getCategory(bill) === categoryFilter);
    }
   
    // 2. Search filter
    if (searchTerm) {
      filtered = filtered.filter(bill =>
        getDescription(bill)?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bill.amount?.toString().includes(searchTerm) ||
        bill.paid?.toString().includes(searchTerm) ||
        new Date(bill.date).toLocaleDateString().includes(searchTerm)
      );
    }
   
    // 3. Sort
    filtered.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
     
      if (sortField === 'date') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      } else if (sortField === 'amount') {
        aVal = parseFloat(aVal) || 0;
        bVal = parseFloat(bVal) || 0;
      } else if (sortField === 'status') {
        aVal = a.paid ? 1 : 0;
        bVal = b.paid ? 1 : 0;
      }
     
      if (sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });
   
    setFilteredBills(filtered);
    // Reset to page 1 on filter change
    setCurrentPage(1);
  }, [bills, searchTerm, sortField, sortOrder, categoryFilter]);
  const fetchBills = async () => {
    try {
      const res = await api.get('/patient/bills');
      setBills(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // NEW: Fetch appointments
  const fetchAppointments = async () => {
    try {
      const res = await api.get('/patient/appointments');
      setAppointments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // --- HELPERS ---
  // Determine category of a bill
  const getCategory = (bill) => {
    if (bill.appointmentItems && bill.appointmentItems.length > 0) return 'Appointment';
    if (bill.labTestItems && bill.labTestItems.length > 0) return 'Lab Test';
    if (bill.surgeryItems && bill.surgeryItems.length > 0) return 'Surgery';
    return 'Other';
  };
  // Get description logic
  const getDescription = (bill) => {
    if (bill.appointmentItems?.length) return bill.appointmentItems[0].description;
    if (bill.labTestItems?.length) return bill.labTestItems[0].description;
    if (bill.surgeryItems?.length) return bill.surgeryItems[0].description;
    return 'N/A';
  };
  // Get Category Badge Style
  const getCategoryBadge = (category) => {
    switch(category) {
      case 'Appointment':
        return 'bg-blue-100 text-blue-800';
      case 'Lab Test':
        return 'bg-purple-100 text-purple-800';
      case 'Surgery':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // NEW: Check if bill is for a canceled appointment
  const isAppointmentCanceled = (bill) => {
    if (getCategory(bill) !== 'Appointment') return false;
    const appId = bill.appointmentItems[0].appointmentId;
    const app = appointments.find(a => a._id === appId);
    return app?.status === 'canceled';
  };

  const handlePay = async (id) => {
    if (window.confirm('Are you sure you want to pay this bill?')) {
      try {
        const res = await api.get(`/patient/bills/${id}/initiate`);
        window.location.href = res.data.url;
      } catch (err) {
        console.error(err);
        alert('Failed to initiate payment');
      }
    }
  };
  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredBills.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.max(1, Math.ceil(filteredBills.length / itemsPerPage));
  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Header */}
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-gray-900 mb-3">My Bills</h1>
            <p className="text-lg text-gray-600">View, categorize, and pay your outstanding bills</p>
          </div>
          {/* Message Display */}
          {message && (
            <div className={`p-4 mb-6 rounded-lg flex items-center ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {message.type === 'success' ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                )}
              </svg>
              {message.text}
            </div>
          )}
          {/* Controls Section */}
          <div className="mb-6 flex flex-col gap-4">
           
            {/* Category Pills (NEW) */}
            <div className="flex flex-wrap gap-2">
              {['All', 'Appointment', 'Lab Test', 'Surgery'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 border ${
                    categoryFilter === cat
                      ? 'bg-gray-900 text-white border-gray-900 shadow-md'
                      : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400 hover:text-gray-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
              {/* Search Input */}
              <div className="relative max-w-md w-full">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search bills..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full"
                />
              </div>
              {/* Sorting Dropdown */}
              <div className="relative w-full sm:w-auto">
                <select
                  value={`${sortField}-${sortOrder}`}
                  onChange={(e) => {
                    const [field, order] = e.target.value.split('-');
                    setSortField(field);
                    setSortOrder(order);
                  }}
                  className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white w-full"
                >
                  <option value="date-desc">Date: Oldest First</option>
                  <option value="date-asc">Date: Newest First</option>
                  <option value="amount-desc">Amount: Low to High</option>
                  <option value="amount-asc">Amount: High to Low</option>
                  <option value="status-desc">Status: Unpaid First</option>
                  <option value="status-asc">Status: Paid First</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
          {/* Bills Table */}
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
            <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900">
                Billing History
                {categoryFilter !== 'All' && <span className="text-gray-400 text-lg font-normal ml-2">({categoryFilter})</span>}
              </h3>
              <span className="text-sm text-gray-500">
                Total {filteredBills.length} {categoryFilter === 'All' ? 'Bills' : categoryFilter + 's'}
              </span>
            </div>
           
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentItems.length > 0 ? (
                    currentItems.map(bill => {
                      const category = getCategory(bill);
                      const canceled = isAppointmentCanceled(bill);
                      let statusText = bill.paid ? 'Paid' : 'Unpaid';
                      let statusColor = bill.paid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
                      if (canceled) {
                        statusText = 'Canceled';
                        statusColor = 'bg-gray-100 text-gray-800';
                      }
                      return (
                        <tr key={bill._id} className="hover:bg-gray-50 transition-colors">
                         
                          {/* Type Column (New) */}
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getCategoryBadge(category)}`}>
                              {category}
                            </span>
                          </td>
                          {/* Description Column */}
                          <td className="px-6 py-4 text-sm text-gray-700 font-medium">{getDescription(bill)}</td>
                          {/* Date Column */}
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(bill.date).toLocaleDateString('en-US', {
                              weekday: 'short',
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </td>
                         
                          {/* Amount Column */}
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                            {bill.amount} BDT
                          </td>
                         
                          {/* Status Column */}
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor}`}>
                              {statusText}
                            </span>
                          </td>
                         
                          {/* Actions Column */}
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            {!bill.paid && !canceled && (
                              <button
                                onClick={() => handlePay(bill._id)}
                                className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg shadow-lg hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
                              >
                                <svg className="mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                </svg>
                                Pay Now
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                        No bills found for <span className="font-semibold">{categoryFilter}</span>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredBills.length)} of {filteredBills.length} bills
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
            )}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};
export default PatientBills;