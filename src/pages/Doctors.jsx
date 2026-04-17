import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const Doctors = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const [toast, setToast] = useState({ visible: false, message: '', type: '' });
  
  // Dynamic Data State
  const [doctorsData, setDoctorsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const doctorsPerPage = 6;

  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Fetch Doctors
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/admin/doctors-public');
        setDoctorsData(res.data);
      } catch (err) {
        console.error("Error fetching doctors:", err);
        // Mock Data Fallback
        setDoctorsData([
           { id: 1, name: "Dr. Sarah Johnson", role: "Senior Cardiologist", specialization: "Cardiology", dept: "Cardiology", photoUrl: null, phone: "+123456789", exp: "15 Years" },
           { id: 2, name: "Dr. Michael Chen", role: "Neurology Specialist", specialization: "Neurology", dept: "Neurology", photoUrl: null, phone: "+987654321", exp: "12 Years" },
           { id: 3, name: "Dr. Lisa Wang", role: "Orthopedic Surgeon", specialization: "Orthopedics", dept: "Orthopedics", photoUrl: null, phone: "+112233445", exp: "10 Years" },
           { id: 4, name: "Dr. James Wilson", role: "Pediatrician", specialization: "Pediatrics", dept: "Pediatrics", photoUrl: null, phone: "+556677889", exp: "8 Years" },
           { id: 5, name: "Dr. Maria Garcia", role: "Dermatologist", specialization: "Dermatology", dept: "Dermatology", photoUrl: null, phone: "+998877665", exp: "6 Years" },
           { id: 6, name: "Dr. Robert Taylor", role: "General Physician", specialization: "General Medicine", dept: "General Medicine", photoUrl: null, phone: "+445566778", exp: "20 Years" },
           { id: 7, name: "Dr. Emily Brown", role: "Cardiologist", specialization: "Cardiology", dept: "Cardiology", photoUrl: null, phone: "+334455667", exp: "14 Years" },
           { id: 8, name: "Dr. David Lee", role: "Neurologist", specialization: "Neurology", dept: "Neurology", photoUrl: null, phone: "+778899001", exp: "11 Years" }
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  const openModal = () => {
    if (!user) {
      showToast("Please login to book appointments", false);
      navigate('/login');
      return;
    }
    setModalOpen(true);
  };
  const closeModal = () => setModalOpen(false);

  const showToast = (msg, isSuccess) => {
    setToast({ visible: true, message: msg, type: isSuccess ? 'success' : 'error' });
    setTimeout(() => setToast({ ...toast, visible: false }), 3000);
  };

  const handleBooking = (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button');
    const originalText = btn.innerText;
    btn.innerText = "Processing...";
    btn.disabled = true;

    setTimeout(() => {
      btn.innerText = originalText;
      btn.disabled = false;
      closeModal();
      e.target.reset();
      showToast("Appointment Request Sent! Please login to track.", true);
    }, 1500);
  };

  const getDoctorImage = (doc) => {
    if (doc.photoUrl) {
      return `http://localhost:5000/uploads/${doc.photoUrl}`;
    }
    return `https://ui-avatars.com/api/?name=${doc.name}&background=2563eb&color=fff&size=300`;
  };

  // Filter Logic
  const filteredDoctors = filter === 'all' 
    ? doctorsData 
    : doctorsData.filter(doc => doc.specialization === filter || doc.dept === filter);

  const indexOfLastDoctor = currentPage * doctorsPerPage;
  const indexOfFirstDoctor = indexOfLastDoctor - doctorsPerPage;
  const currentDoctors = filteredDoctors.slice(indexOfFirstDoctor, indexOfLastDoctor);
  const totalPages = Math.ceil(filteredDoctors.length / doctorsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  const nextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));
  const prevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));

  const openProfileModal = (doc) => {
    setSelectedDoc(doc);
    setProfileModalOpen(true);
  };

  return (
    <>
      {/* EMBEDDED STYLES - Replacing Home.css */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        :root {
            --primary: #2563eb;
            --primary-dark: #1e40af;
            --primary-light: #3b82f6;
            --secondary: #10b981;
            --text-dark: #0f172a;
            --text-gray: #475569;
            --text-light: #94a3b8;
            --bg-light: #f8fafc;
            --bg-glass: rgba(255, 255, 255, 0.85);
            --white: #ffffff;
            
            --shadow-sm: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
            --shadow-md: 0 10px 15px -3px rgba(0, 0, 0, 0.05);
            --shadow-lg: 0 20px 25px -5px rgba(0, 0, 0, 0.05);
            --shadow-float: 0 25px 50px -12px rgba(37, 99, 235, 0.15);
            
            --radius: 16px;
            --radius-xl: 24px;
            --font-main: 'Plus Jakarta Sans', sans-serif;
            --transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .doctors-wrapper {
            font-family: var(--font-main);
            color: var(--text-dark);
            background-color: var(--bg-light);
            line-height: 1.6;
            flex-grow: 1;
            display: flex;
            flex-direction: column;
        }

        .container { 
            max-width: 1280px; 
            margin: 0 auto; 
            padding: 0 24px; 
            padding-top: 40px;
            padding-bottom: 40px;
        }

        .section-title { 
            text-align: center; 
            margin-bottom: 3rem; 
            max-width: 650px; 
            margin-left: auto; 
            margin-right: auto; 
        }

        .filter-tabs { 
            display: flex; 
            justify-content: center; 
            gap: 12px; 
            margin-bottom: 50px; 
            flex-wrap: wrap; 
        }

        .tab-btn {
            padding: 12px 28px; 
            border-radius: 50px; 
            background: var(--white); 
            border: 1px solid #e2e8f0;
            font-weight: 600; 
            color: var(--text-gray); 
            transition: var(--transition); 
            font-size: 0.95rem;
        }

        .tab-btn.active, .tab-btn:hover { 
            background: var(--primary); 
            color: var(--white); 
            border-color: var(--primary); 
            box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25); 
            transform: translateY(-2px); 
        }

        .doctors-grid { 
            display: grid; 
            grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); 
            gap: 24px; 
        }

        /* The New Card */
        .doctor-card { 
            background: var(--white); 
            border-radius: 20px; 
            overflow: hidden; 
            transition: var(--transition); 
            box-shadow: var(--shadow-sm); 
            position: relative; 
            display: flex;
            flex-direction: column;
            border: 1px solid rgba(255,255,255,0.5);
        }
        .doctor-card:hover { transform: translateY(-8px); box-shadow: var(--shadow-float); }

        /* Smaller Image Area */
        .doc-img-wrapper { position: relative; overflow: hidden; height: 220px; background: #f1f5f9; }
        .doc-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.6s ease; }
        .doctor-card:hover .doc-img { transform: scale(1.08); }

        .doc-dept-tag {
            position: absolute; top: 15px; right: 15px; background: rgba(255, 255, 255, 0.95);
            padding: 4px 12px; border-radius: 20px; font-size: 0.7rem; font-weight: 700; color: var(--primary);
            backdrop-filter: blur(4px); box-shadow: var(--shadow-sm);
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        .doc-info { padding: 20px; text-align: center; flex-grow: 1; display: flex; flex-direction: column; justify-content: space-between; }
        .doc-info h3 { font-size: 1.1rem; color: var(--text-dark); margin-bottom: 4px; font-weight: 700; }
        .role { color: var(--text-gray); font-size: 0.85rem; margin-bottom: 12px; display: block; font-weight: 500; }

        .doc-meta { 
            display: flex; justify-content: center; gap: 15px; margin-bottom: 16px; font-size: 0.75rem; color: var(--text-light); 
        }

        .doc-actions { display: flex; gap: 8px; margin-top: auto; }
        .view-btn, .book-btn { 
            flex: 1; 
            padding: 10px 0; 
            border-radius: 10px; 
            font-size: 0.85rem; 
            font-weight: 600; 
            transition: var(--transition); 
        }
        .view-btn { border: 1px solid #e2e8f0; color: var(--text-dark); background: #fff;}
        .view-btn:hover { background: #f8fafc; border-color: #cbd5e1; }
        .book-btn { border: 1px solid transparent; background: var(--primary); color: #fff; }
        .book-btn:hover { background: var(--primary-dark); }

        /* Pagination */
        .pagination { display: flex; justify-content: center; align-items: center; gap: 15px; margin-top: 60px; }
        .pagination-btn { padding: 10px 20px; border-radius: 30px; background: var(--white); border: 1px solid #e2e8f0; font-weight: 600; transition: var(--transition); display: flex; align-items: center; gap: 8px; }
        .pagination-btn:hover:not(:disabled) { border-color: var(--primary); color: var(--primary); transform: translateY(-2px); }
        .pagination-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .pagination-dots { display: flex; gap: 8px; }
        .pagination-dot { width: 10px; height: 10px; border-radius: 50%; background: #e2e8f0; transition: var(--transition); cursor: pointer; }
        .pagination-dot.active { width: 30px; border-radius: 5px; background: var(--primary); }

        /* --- MODALS --- */
        .modal-overlay {
            position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(4px);
            display: flex; justify-content: center; align-items: center; z-index: 2000;
            opacity: 0; visibility: hidden; transition: var(--transition);
        }
        .modal-overlay.open { opacity: 1; visibility: visible; }
        .modal {
            background: var(--white); width: 90%; max-width: 520px; padding: 40px;
            border-radius: 24px; position: relative; transform: scale(0.9) translateY(20px); 
            transition: var(--transition); box-shadow: var(--shadow-float);
        }
        .modal-overlay.open .modal { transform: scale(1) translateY(0); }
        .close-modal { position: absolute; top: 20px; right: 24px; font-size: 1.5rem; cursor: pointer; color: #cbd5e1; transition: 0.2s; line-height: 1; }
        .close-modal:hover { color: var(--text-dark); }
        .modal h2 { font-size: 1.75rem; margin-bottom: 8px; color: var(--text-dark); letter-spacing: -0.5px; }
        .modal-desc { color: var(--text-gray); margin-bottom: 30px; font-size: 1rem; }

        .form-group { margin-bottom: 20px; }
        .form-group label { display: block; margin-bottom: 10px; font-weight: 600; font-size: 0.9rem; color: var(--text-dark); }
        .form-group input, .form-group select {
            width: 100%; padding: 14px 18px; border: 2px solid #e2e8f0; border-radius: 12px;
            font-family: inherit; outline: none; transition: var(--transition); background: #f8fafc; font-size: 1rem;
        }
        .form-group input:focus, .form-group select:focus { border-color: var(--primary); background: #fff; box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1); }

        .btn {
            display: inline-flex; align-items: center; justify-content: center;
            padding: 14px 32px;
            border-radius: 50px;
            font-weight: 600; font-size: 1rem;
            transition: var(--transition);
            cursor: pointer; border: none; font-family: inherit; outline: none;
        }
        .btn-primary { 
            background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%); 
            color: var(--white); 
            box-shadow: 0 8px 20px -6px rgba(37, 99, 235, 0.5);
        }
        .btn-primary:hover { transform: translateY(-2px); box-shadow: 0 12px 24px -6px rgba(37, 99, 235, 0.6); }

        /* --- TOAST --- */
        .toast {
            position: fixed; bottom: 30px; right: 30px; z-index: 3000;
            background: var(--white); color: var(--text-dark);
            padding: 16px 24px; border-radius: 12px; border-left: 4px solid var(--primary);
            box-shadow: var(--shadow-lg); transform: translateY(100px); opacity: 0;
            transition: var(--transition); display: flex; align-items: center; gap: 12px; font-weight: 600;
        }
        .toast.show { transform: translateY(0); opacity: 1; }
        .toast.success { border-color: var(--secondary); }

        @media (max-width: 768px) {
            .container { padding: 20px; }
            .pagination { gap: 10px; }
            .pagination-btn { padding: 8px 16px; font-size: 0.9rem; }
        }
      `}</style>

      {/* Navbar from components (consistent with About and Admin pages) */}
      <Navbar />

      <div className="doctors-wrapper">
        
        {/* Simple Header Section for this specific page */}
        <div className="bg-blue-600 py-12">
            <div className="container text-center">
                <h1 className="text-4xl font-extrabold text-white mb-4">Our Medical Specialists</h1>
                <p className="text-xl text-blue-100">Meet our team of expert doctors</p>
            </div>
        </div>

        <div className="container">
            
            {/* Filter Tabs */}
            <div className="section-title">
                <div className="filter-tabs">
                    <button className={`tab-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => {setFilter('all'); setCurrentPage(1);}}>All Departments</button>
                    <button className={`tab-btn ${filter === 'Cardiology' ? 'active' : ''}`} onClick={() => {setFilter('Cardiology'); setCurrentPage(1);}}>Cardiology</button>
                    <button className={`tab-btn ${filter === 'Neurology' ? 'active' : ''}`} onClick={() => {setFilter('Neurology'); setCurrentPage(1);}}>Neurology</button>
                    <button className={`tab-btn ${filter === 'Orthopedics' ? 'active' : ''}`} onClick={() => {setFilter('Orthopedics'); setCurrentPage(1);}}>Orthopedics</button>
                    <button className={`tab-btn ${filter === 'Pediatrics' ? 'active' : ''}`} onClick={() => {setFilter('Pediatrics'); setCurrentPage(1);}}>Pediatrics</button>
                    <button className={`tab-btn ${filter === 'Dermatology' ? 'active' : ''}`} onClick={() => {setFilter('Dermatology'); setCurrentPage(1);}}>Dermatology</button>
                    <button className={`tab-btn ${filter === 'General Medicine' ? 'active' : ''}`} onClick={() => {setFilter('General Medicine'); setCurrentPage(1);}}>General Medicine</button>
                </div>
            </div>

            {/* Doctors Grid */}
            <div className="doctors-grid">
            {loading ? (
                <p style={{gridColumn: "1/-1", textAlign: "center", color: 'var(--text-gray)'}}>Loading doctors...</p>
            ) : currentDoctors.length > 0 ? (
                currentDoctors.map(doc => (
                <div className="doctor-card" key={doc._id || doc.id}>
                    <div className="doc-img-wrapper">
                    <img src={getDoctorImage(doc)} alt={doc.name} className="doc-img" />
                    <div className="doc-dept-tag">{doc.specialization || doc.dept}</div>
                    </div>
                    <div className="doc-info">
                    <h3>{doc.name}</h3>
                    <p className="role">{doc.role || doc.specialization}</p>
                    <div className="doc-meta"><span>⭐ Expert Doctor</span> • <span>{doc.exp || 'Years Exp.'}</span></div>
                    <div className="doc-actions">
                        <button onClick={() => openProfileModal(doc)} className="view-btn">View Profile</button>
                        <button onClick={openModal} className="book-btn">Book Now</button>
                    </div>
                    </div>
                </div>
                ))
            ) : (
                <p style={{gridColumn: "1/-1", textAlign: "center"}}>No doctors found in this department.</p>
            )}
            </div>

            {/* Pagination */}
            {!loading && filteredDoctors.length > doctorsPerPage && (
                <div className="pagination">
                <button onClick={prevPage} disabled={currentPage === 1} className="pagination-btn">
                    <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg> Prev
                </button>
                <div className="pagination-dots">
                    {Array.from({ length: totalPages }, (_, i) => (
                    <div key={i} className={`pagination-dot ${i + 1 === currentPage ? 'active' : ''}`} onClick={() => paginate(i + 1)} />
                    ))}
                </div>
                <button onClick={nextPage} disabled={currentPage === totalPages} className="pagination-btn">
                    Next <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </button>
                </div>
            )}
        </div>
      </div>

      <Footer />

      {/* Booking Modal */}
      <div className={`modal-overlay ${modalOpen ? 'open' : ''}`} onClick={(e) => { if(e.target.className.includes('overlay')) closeModal() }}>
        <div className="modal">
          <span className="close-modal" onClick={closeModal}>&times;</span>
          <h2>Request Appointment</h2>
          <p className="modal-desc">Fill in details below. We will confirm shortly.</p>
          <form onSubmit={handleBooking}>
            <div className="form-group"><label>Patient Name</label><input type="text" required placeholder="John Doe" /></div>
            <div className="form-group"><label>Department</label><select required defaultValue=""><option value="" disabled>Select Department</option><option value="Cardiology">Cardiology</option><option value="Neurology">Neurology</option><option value="Orthopedics">Orthopedics</option><option value="Pediatrics">Pediatrics</option></select></div>
            <div className="form-group"><label>Preferred Date</label><input type="date" required /></div>
            <button type="submit" className="btn btn-primary" style={{width: '100%'}}>Confirm Request</button>
          </form>
        </div>
      </div>

      {/* Doctor Profile Popup Modal */}
      <div className={`modal-overlay ${profileModalOpen ? 'open' : ''}`} onClick={() => setProfileModalOpen(false)}>
        <div className="modal">
            <span className="close-modal" onClick={() => setProfileModalOpen(false)}>&times;</span>
            {selectedDoc && (
                <div style={{textAlign: 'center'}}>
                    <img src={getDoctorImage(selectedDoc)} alt={selectedDoc.name} style={{width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover', marginBottom: '20px', boxShadow: 'var(--shadow-md)'}} />
                    <h2>{selectedDoc.name}</h2>
                    <p style={{color: 'var(--primary)', fontWeight: '700', marginBottom: '20px'}}>{selectedDoc.specialization}</p>
                    <div style={{margin: '24px 0', display: 'flex', justifyContent: 'center', gap: '40px', background: '#f8fafc', padding: '20px', borderRadius: '16px'}}>
                        <div style={{textAlign: 'center'}}>
                            <p style={{color: 'var(--text-light)', fontSize: '0.8rem', textTransform:'uppercase'}}>Phone</p>
                            <strong>{selectedDoc.phone || 'N/A'}</strong>
                        </div>
                        <div style={{textAlign: 'center'}}>
                            <p style={{color: 'var(--text-light)', fontSize: '0.8rem', textTransform:'uppercase'}}>Experience</p>
                            <strong>{selectedDoc.exp}</strong>
                        </div>
                    </div>
                    <button onClick={() => { setProfileModalOpen(false); openModal(); }} className="btn btn-primary" style={{width: '100%'}}>Book Appointment</button>
                </div>
            )}
        </div>
      </div>
      
      {/* Toast */}
      <div className={`toast ${toast.visible ? 'show' : ''} ${toast.type === 'success' ? 'success' : ''}`}>
        <span>{toast.type === 'success' ? '✓' : '!'}</span>
        <span>{toast.message}</span>
      </div>
    </>
  );
};

export default Doctors;