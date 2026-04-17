import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const AdminBills = () => {
  const [bills, setBills] = useState([]);
  const [formData, setFormData] = useState({ patientId: '', appointmentItems: '', labTestItems: '', surgeryItems: '' }); 
  const [editingId, setEditingId] = useState(null); // Used here as 'viewingId'
  const [settings, setSettings] = useState({ appointmentFee: 800 });
  const [feeForm, setFeeForm] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date-desc'); // Default: newest first
  const [currentPage, setCurrentPage] = useState(1);
  const billsPerPage = 15;

  useEffect(() => {
    fetchBills();
    fetchSettings();
  }, []);

  const fetchBills = async () => {
    try {
      const res = await api.get('/admin/bills');
      setBills(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await api.get('/admin/settings');
      setSettings(res.data);
      setFeeForm(res.data.appointmentFee.toString());
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Submit logic remains technically present but button to trigger it is removed
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let payload = { patientId: formData.patientId };
      if (formData.appointmentItems) payload.appointmentItems = JSON.parse(formData.appointmentItems);
      if (formData.labTestItems) payload.labTestItems = JSON.parse(formData.labTestItems);
      if (formData.surgeryItems) payload.surgeryItems = JSON.parse(formData.surgeryItems);

      if (editingId) {
        await api.put(`/admin/bills/${editingId}`, payload);
        setEditingId(null);
      } else {
        await api.post('/admin/bills', payload);
      }
      fetchBills();
      setFormData({ patientId: '', appointmentItems: '', labTestItems: '', surgeryItems: '' });
    } catch (err) {
      alert("Invalid JSON format for items or API error");
      console.error(err);
    }
  };

  // Renamed purpose to 'View', populates data
  const handleView = (bill) => {
    setFormData({ 
      patientId: bill.patientId._id, 
      appointmentItems: JSON.stringify(bill.appointmentItems), 
      labTestItems: JSON.stringify(bill.labTestItems), 
      surgeryItems: JSON.stringify(bill.surgeryItems) 
    });
    setEditingId(bill._id);
  };

  // Kept for functionality, but button is disabled in UI
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this bill?')) {
      try {
        await api.delete(`/admin/bills/${id}`);
        fetchBills();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleFeeChange = (e) => {
    setFeeForm(e.target.value);
  };

  const handleUpdateFee = async () => {
    // VALIDATION: Ensure fee is not negative
    if (parseFloat(feeForm) < 0) {
      alert("Appointment fee cannot be negative.");
      return;
    }

    try {
      await api.put('/admin/settings', { appointmentFee: parseFloat(feeForm) });
      fetchSettings();
    } catch (err) {
      console.error(err);
    }
  };

  // Filter bills based on search term
  const filteredBills = bills.filter(bill => {
    const patientName = bill.patientId?.name?.toLowerCase() || '';
    const searchLower = searchTerm.toLowerCase();
    return patientName.includes(searchLower);
  });

  // Sort bills based on selected sort option
  const sortedBills = [...filteredBills].sort((a, b) => {
    switch(sortBy) {
      case 'date-desc': 
        return new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt);
      case 'date-asc': 
        return new Date(a.date || a.createdAt) - new Date(b.date || b.createdAt);
      case 'patient-asc': 
        return (a.patientId?.name || '').localeCompare(b.patientId?.name || '');
      case 'patient-desc': 
        return (b.patientId?.name || '').localeCompare(a.patientId?.name || '');
      case 'amount-asc': 
        return (a.amount || 0) - (b.amount || 0);
      case 'amount-desc': 
        return (b.amount || 0) - (a.amount || 0);
      case 'status-asc': 
        return (a.paid ? 'paid' : 'unpaid').localeCompare(b.paid ? 'paid' : 'unpaid');
      case 'status-desc': 
        return (b.paid ? 'paid' : 'unpaid').localeCompare(a.paid ? 'paid' : 'unpaid');
      default:
        return 0;
    }
  });

  // Pagination Logic
  const indexOfLastBill = currentPage * billsPerPage;
  const indexOfFirstBill = indexOfLastBill - billsPerPage;
  const currentBills = sortedBills.slice(indexOfFirstBill, indexOfLastBill);
  const totalPages = Math.ceil(sortedBills.length / billsPerPage);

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
            <h1 className="text-3xl font-bold text-gray-900">Manage Bills</h1>
          </div>

          {/* Controls Bar */}
          <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search by patient name..."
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
                <option value="amount-asc">Amount (Low to High)</option>
                <option value="amount-desc">Amount (High to Low)</option>
                <option value="status-asc">Status (A-Z)</option>
                <option value="status-desc">Status (Z-A)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form Section */}
            <div className="lg:col-span-1">
              <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-200">
                
                {/* Fee Section - Fully Active */}
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Update Appointment Fee</h2>
                <div className="space-y-4">
                  {/* --- UPDATED FEE INPUT --- */}
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700">Appointment Fee</label>
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none mt-5">
                      <span className="text-gray-500 font-bold">$</span>
                    </div>
                    <input 
                      type="number"
                      value={feeForm} 
                      onChange={handleFeeChange} 
                      className="block w-full border border-gray-300 rounded-lg shadow-sm py-2 pl-8 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm" 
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
                  <button 
                    onClick={handleUpdateFee} 
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Update Fee
                  </button>
                </div>

                <div className="mt-6 border-t border-gray-200 pt-6">
                  {/* Bill Details/Generate Section - Read only when editingId is set */}
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    {editingId ? 'Bill Details (Read Only)' : 'Billing Details'}
                  </h2>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Patient ID</label>
                      <input 
                        type="text" 
                        name="patientId" 
                        value={formData.patientId} 
                        onChange={handleChange} 
                        disabled={!!editingId}
                        placeholder="MongoDB ID" 
                        className={`mt-1 block w-full border rounded-lg shadow-sm py-2 px-3 sm:text-sm ${
                          editingId 
                            ? 'bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed' 
                            : 'border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                        }`} 
                        required={!editingId} 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Appointment Items (JSON)</label>
                      <textarea 
                        name="appointmentItems" 
                        value={formData.appointmentItems} 
                        onChange={handleChange} 
                        disabled={!!editingId}
                        rows="4" 
                        placeholder='[{"description":"Appointment fee","cost":800,"appointmentId":"id","doctorId":"id"}]' 
                        className={`mt-1 block w-full border rounded-lg shadow-sm py-2 px-3 sm:text-sm font-mono text-xs ${
                          editingId 
                            ? 'bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed' 
                            : 'border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                        }`} 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Lab Test Items (JSON)</label>
                      <textarea 
                        name="labTestItems" 
                        value={formData.labTestItems} 
                        onChange={handleChange} 
                        disabled={!!editingId}
                        rows="4" 
                        placeholder='[{"description":"Lab Test","cost":100,"labTestId":"id"}]' 
                        className={`mt-1 block w-full border rounded-lg shadow-sm py-2 px-3 sm:text-sm font-mono text-xs ${
                          editingId 
                            ? 'bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed' 
                            : 'border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                        }`} 
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Surgery Items (JSON)</label>
                      <textarea 
                        name="surgeryItems" 
                        value={formData.surgeryItems} 
                        onChange={handleChange} 
                        disabled={!!editingId}
                        rows="4" 
                        placeholder='[{"description":"Surgery","cost":500,"surgeryId":"id"}]' 
                        className={`mt-1 block w-full border rounded-lg shadow-sm py-2 px-3 sm:text-sm font-mono text-xs ${
                          editingId 
                            ? 'bg-gray-100 text-gray-500 border-gray-300 cursor-not-allowed' 
                            : 'border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500'
                        }`} 
                      />
                    </div>
                    
                    {/* Submit/Generate Button REMOVED */}
                    
                    {/* Cancel / Close Button */}
                    {editingId && (
                      <button type="button" onClick={() => { setEditingId(null); setFormData({ patientId: '', appointmentItems: '', labTestItems: '', surgeryItems: '' }); }} className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                        Close Details
                      </button>
                    )}
                  </form>
                </div>
              </div>
            </div>

            {/* List Section */}
            <div className="lg:col-span-2">
              <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-200">
                <div className="px-6 py-5 sm:px-6 border-b border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900">Billing History</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {currentBills.length > 0 ? (
                        currentBills.map(bill => (
                          <tr key={bill._id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{bill.patientId?.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${bill.amount}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${bill.paid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {bill.paid ? 'Paid' : 'Unpaid'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <button onClick={() => handleView(bill)} className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-3 py-1 rounded-lg font-medium">
                                View
                              </button>
                              
                              <button 
                                onClick={() => handleDelete(bill._id)} 
                                disabled 
                                className="text-gray-400 bg-gray-100 cursor-not-allowed px-3 py-1 rounded-lg font-medium ml-2"
                                title="Delete action disabled"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="px-6 py-4 text-center text-sm text-gray-500">
                            No bills found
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
                    Showing {indexOfFirstBill + 1} to {Math.min(indexOfLastBill, sortedBills.length)} of {sortedBills.length} bills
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

export default AdminBills;