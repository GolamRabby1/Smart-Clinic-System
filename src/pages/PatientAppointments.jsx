import React, { useEffect, useState, useRef } from 'react';
import api from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const PatientAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [formData, setFormData] = useState({ doctorId: '', date: '', time: '' });
  
  // State for selected doctor object
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  
  const [doctors, setDoctors] = useState([]);
  const [availableDates, setAvailableDates] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  // NEW: Bills state for Pay Now functionality
  const [bills, setBills] = useState([]);
  
  // Custom Dropdown State
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [doctorSearchTerm, setDoctorSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('All');
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownRef]);

  // Fetch Data
  useEffect(() => {
    fetchAppointments();
    fetchDoctors();
    fetchBills(); // NEW: Fetch bills
  }, []);

  useEffect(() => {
    if (formData.doctorId) {
      fetchAvailableDates();
    } else {
      setAvailableDates([]);
    }
  }, [formData.doctorId, selectedMonth]);

   // Table Filtering Logic
  useEffect(() => {
    let filtered = appointments;
    
    // 1. Filter by Search Term
    if (searchTerm) {
      filtered = filtered.filter(app => 
        app.doctorId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.doctorId?.specialization?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.date?.includes(searchTerm) ||
        app.time?.includes(searchTerm)
      );
    }

    // 2. Sort
    filtered.sort((a, b) => {
      // DATE SORTING
      if (sortField === 'date') {
        // Convert to milliseconds for accurate numeric comparison
        const dateA = new Date(a.date).getTime();
        const dateB = new Date(b.date).getTime();
        
        // If invalid dates exist, push them to the end
        if (isNaN(dateA)) return 1;
        if (isNaN(dateB)) return -1;

        if (sortOrder === 'asc') {
          // Oldest First (Ascending): Small number (old date) -> Index 0
          return dateA - dateB; 
        } else {
          // Newest First (Descending): Big number (new date) -> Index 0
          return dateB - dateA; 
        }
      } 
      
      // DOCTOR NAME SORTING
      else if (sortField === 'doctorName') {
        const nameA = (a.doctorId?.name || '').toLowerCase();
        const nameB = (b.doctorId?.name || '').toLowerCase();

        if (sortOrder === 'asc') {
          // A-Z
          return nameA > nameB ? 1 : -1;
        } else {
          // Z-A
          return nameA < nameB ? 1 : -1;
        }
      } 
      
      // Fallback (e.g., if selecting a status sort that was removed but logic remained)
      else {
        return 0;
      }
    });
    
    setFilteredAppointments(filtered);
  }, [appointments, searchTerm, sortField, sortOrder]);

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/patient/appointments');
      setAppointments(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchDoctors = async () => {
    try {
      const res = await api.get('/admin/doctors-public');
      setDoctors(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  // NEW: Fetch bills to enable Pay Now button
  const fetchBills = async () => {
    try {
      const res = await api.get('/patient/bills');
      setBills(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAvailableDates = async () => {
    try {
      const res = await api.get(`/patient/doctors/${formData.doctorId}/available-dates?month=${selectedMonth}`);
      setAvailableDates(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleMonthChange = (e) => {
    setSelectedMonth(e.target.value);
  };

  const handleDoctorSelect = (doctor) => {
    setFormData({ ...formData, doctorId: doctor._id });
    setSelectedDoctor(doctor);
    setIsDropdownOpen(false); 
  };

  // NEW: Handle Payment (Redirects to SSLCommerz)
  const handlePay = async (billId) => {
    if (window.confirm('Proceed to payment gateway?')) {
      try {
        const res = await api.get(`/patient/bills/${billId}/initiate`);
        window.location.href = res.data.url;
      } catch (err) {
        console.error(err);
        alert('Failed to initiate payment');
      }
    }
  };

  // NEW: Helper to find Bill ID for a specific Appointment
  const getBillIdForAppointment = (appointmentId) => {
    const bill = bills.find(bill =>
      bill.appointmentItems &&
      bill.appointmentItems.length > 0 &&
      bill.appointmentItems[0].appointmentId === appointmentId
    );
    return bill ? bill._id : null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.doctorId || !formData.date || !formData.time) {
      alert('Please fill all required fields');
      return;
    }
    try {
      const res = await api.post('/patient/appointments', formData);
      setAppointments([res.data, ...appointments]);
      setFormData({ doctorId: '', date: '', time: '' });
      setSelectedDoctor(null); 
      setAvailableDates([]);
      
      // FIX: Fetch bills again so the new appointment can link to its bill immediately
      fetchBills();
      
    } catch (err) {
      console.error('Error booking appointment:', err);
      alert(err.response?.data?.msg || 'Failed to book appointment. Please try again.');
    }
  };

  const handleCancel = async (id) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      try {
        await api.put(`/patient/appointments/${id}/cancel`);
        fetchAppointments();
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredAppointments.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredAppointments.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Helper component for Doctor Avatar
  const DoctorAvatar = ({ doctor, sizeClass = "w-10 h-10" }) => {
    const [imgError, setImgError] = useState(false);

    if (!doctor?.photoUrl || imgError) {
      return (
        <div className={`${sizeClass} rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm border border-indigo-100 shadow-sm shrink-0`}>
          {doctor?.name?.charAt(0).toUpperCase()}
        </div>
      );
    }

    let photoSrc = doctor.photoUrl;
    if (!photoSrc.startsWith('http') && !photoSrc.startsWith('data:')) {
      const baseUrl = api.defaults.baseURL || ''; 
      photoSrc = baseUrl + photoSrc;
    }

    return (
      <img 
        src={photoSrc} 
        alt={doctor.name} 
        className={`${sizeClass} rounded-full object-cover border-2 border-white shadow-sm shrink-0`}
        onError={() => setImgError(true)}
      />
    );
  };

  // --- LOGIC FOR SMART DOCTOR DROPDOWN ---

  // 1. Get unique specializations for filter pills
  const uniqueSpecializations = ['All', ...new Set(doctors.map(doc => doc.specialization))];

  // 2. Filter doctors based on Search AND Specialization
  const filteredDropdownDoctors = doctors.filter(doc => {
    const matchesSpecialization = selectedSpecialization === 'All' || doc.specialization === selectedSpecialization;
    const matchesSearch = doc.name.toLowerCase().includes(doctorSearchTerm.toLowerCase());
    return matchesSpecialization && matchesSearch;
  });

  // Calculate Max Month (Current Date + 3 Months)
  const maxMonth = new Date(new Date().setMonth(new Date().getMonth() + 3)).toISOString().slice(0, 7);

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-gray-900 mb-3">My Appointments</h1>
            <p className="text-lg text-gray-600">View, book, and manage your scheduled appointments</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Book Appointment Form */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 sticky top-4">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Book New Appointment</h2>
                <form onSubmit={handleSubmit} className="space-y-5">
                  
                  {/* --- SMART DOCTOR SELECTOR --- */}
                  <div className="relative z-30" ref={dropdownRef}>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Doctor <span className="text-red-500">*</span>
                    </label>
                    
                    {/* Trigger Button */}
                    <button
                      type="button"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="w-full pl-3 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white flex items-center justify-between hover:bg-gray-50 transition-colors text-left shadow-sm"
                    >
                      <div className="flex items-center space-x-3 overflow-hidden">
                        {selectedDoctor ? (
                          <>
                            <DoctorAvatar doctor={selectedDoctor} />
                            <div className="truncate">
                              <p className="text-sm font-medium text-gray-900">{selectedDoctor.name}</p>
                              <p className="text-xs text-gray-500 truncate">{selectedDoctor.specialization}</p>
                            </div>
                          </>
                        ) : (
                          <span className="text-gray-400">Select Doctor</span>
                        )}
                      </div>
                      <svg className={`h-5 w-5 text-gray-400 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {/* Searchable Dropdown Panel */}
                    {isDropdownOpen && (
                      <div className="absolute mt-2 w-full bg-white shadow-2xl rounded-xl border border-gray-200 z-40 overflow-hidden flex flex-col max-h-96">
                        
                        {/* 1. Search Bar */}
                        <div className="p-3 border-b border-gray-100 bg-gray-50">
                          <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                              </svg>
                            </div>
                            <input
                              type="text"
                              placeholder="Search doctor name..."
                              value={doctorSearchTerm}
                              onChange={(e) => setDoctorSearchTerm(e.target.value)}
                              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                          </div>
                        </div>

                        {/* 2. Department Filter (Pills) */}
                        <div className="px-3 py-2 flex gap-2 overflow-x-auto border-b border-gray-100 no-scrollbar">
                          {uniqueSpecializations.map(spec => (
                            <button
                              key={spec}
                              type="button"
                              onClick={() => setSelectedSpecialization(spec)}
                              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                                selectedSpecialization === spec
                                  ? 'bg-blue-600 text-white shadow-sm'
                                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                              }`}
                            >
                              {spec}
                            </button>
                          ))}
                        </div>

                        {/* 3. Results List */}
                        <div className="overflow-y-auto flex-1 max-h-60">
                          {filteredDropdownDoctors.length > 0 ? (
                            filteredDropdownDoctors.map(doc => (
                              <div
                                key={doc._id}
                                onClick={() => handleDoctorSelect(doc)}
                                className="px-4 py-3 hover:bg-blue-50 cursor-pointer flex items-center space-x-3 border-b border-gray-50 last:border-0 transition-colors group"
                              >
                                <DoctorAvatar doctor={doc} />
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 group-hover:text-blue-700 transition-colors truncate">{doc.name}</p>
                                  <p className="text-xs text-gray-500 truncate">{doc.specialization}</p>
                                </div>
                                {selectedDoctor?._id === doc._id && (
                                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                  </svg>
                                )}
                              </div>
                            ))
                          ) : (
                            <div className="p-8 text-center">
                              <p className="text-sm text-gray-500">No doctors found matching your criteria.</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* --- END SMART SELECTOR --- */}

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Month <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <input
                        type="month"
                        value={selectedMonth}
                        onChange={handleMonthChange}
                        min={new Date().toISOString().slice(0, 7)}
                        max={maxMonth}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                        required
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1 ml-1 font-medium">Max 3 months in advance</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Date <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <select
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                        required
                        disabled={!formData.doctorId}
                      >
                        <option value="">Select Available Date</option>
                        {availableDates.map(date => (
                          <option key={date} value={date}>{date}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Probable time of arrival <span className="text-red-500">*</span>
                    </label>
                    <p className="text-xs text-gray-500 mb-1 ml-1 font-medium">(3:00 PM - 8:00 PM)</p>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <select
                        name="time"
                        value={formData.time}
                        onChange={handleChange}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white appearance-none"
                        required
                      >
                        <option value="">Select Time Slot</option>
                        <option value="03:00 PM">03:00 PM</option>
                        <option value="03:30 PM">03:30 PM</option>
                        <option value="04:00 PM">04:00 PM</option>
                        <option value="04:30 PM">04:30 PM</option>
                        <option value="05:00 PM">05:00 PM</option>
                        <option value="05:30 PM">05:30 PM</option>
                        <option value="06:00 PM">06:00 PM</option>
                        <option value="06:30 PM">06:30 PM</option>
                        <option value="07:00 PM">07:00 PM</option>
                        <option value="07:30 PM">07:30 PM</option>
                        <option value="08:00 PM">08:00 PM</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none">
                         <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg shadow-lg hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
                  >
                    Book Appointment
                  </button>
                </form>
              </div>
            </div>

            {/* Appointments List */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                {/* Search and Controls */}
                <div className="p-6 border-b border-gray-200">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
                    <h3 className="text-xl font-bold text-gray-900">Upcoming Appointments</h3>
                    <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                      {/* Search Input */}
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                          </svg>
                        </div>
                        <input
                          type="text"
                          placeholder="Search appointments..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>

                      {/* Sorting Dropdown (UPDATED) */}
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
                          <option value="date-asc">Date: Newest First</option>
                          <option value="date-desc">Date: Oldest First</option>
                          
                          <option value="doctorName-desc">Doctor: A-Z</option>
                          <option value="doctorName-asc">Doctor: Z-A</option>
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                          <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          Doctor
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                          Time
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
                        currentItems.map(app => {
                          const billId = getBillIdForAppointment(app._id);
                          return (
                            <tr key={app._id} className="hover:bg-gray-50 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">{app.doctorId?.name}</div>
                                <div className="text-sm text-gray-500">{app.doctorId?.specialization}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {new Date(app.date).toLocaleDateString('en-US', { 
                                  weekday: 'short', 
                                  year: 'numeric', 
                                  month: 'short', 
                                  day: 'numeric' 
                                })}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{app.time}</td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                  app.status === 'completed' ? 'bg-green-100 text-green-800' :
                                  app.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                                  app.status === 'pending_payment' ? 'bg-orange-100 text-orange-800' :
                                  app.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800'
                                }`}>
                                  {app.status}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <div className="flex items-center justify-end space-x-2">
                                  {/* Cancel Button */}
                                  {['pending', 'pending_payment'].includes(app.status) && (
                                    <button 
                                      onClick={() => handleCancel(app._id)}
                                      className="text-red-600 hover:text-red-900 font-medium transition-colors"
                                    >
                                      Cancel
                                    </button>
                                  )}

                                  {/* Pay Now Button */}
                                  {app.status === 'pending_payment' && billId && (
                                    <button 
                                      onClick={() => handlePay(billId)}
                                      className="inline-flex items-center px-3 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-semibold rounded-lg shadow-lg hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5"
                                    >
                                      <svg className="mr-1 h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                      </svg>
                                      Pay Now
                                    </button>
                                  )}

                                  {/* Fallback if no bill found */}
                                  {app.status === 'pending_payment' && !billId && (
                                    <span className="text-xs text-gray-400">(Go to Bills to pay)</span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                            No appointments found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {filteredAppointments.length > itemsPerPage && (
                  <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                    <div className="text-sm text-gray-700">
                      Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredAppointments.length)} of {filteredAppointments.length} appointments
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
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default PatientAppointments;