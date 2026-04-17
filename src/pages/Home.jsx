import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import Footer from '../components/Footer';

const Home = () => {
  const [mobileMenu, setMobileMenu] = useState(false);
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
  const doctorsPerPage = 8;

  // ==========================================
  // NEW STATE: SCROLL & ANIMATIONS
  // ==========================================
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [stats, setStats] = useState({ patients: 0, specialists: 0, rating: 0 });

  const { user, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  // ==========================================
  // CONFIGURATION: 8 SLIDER IMAGES
  // ==========================================
  const sliderImages = [
    { 
      local: '/assets/hero1.jpg', 
      fallback: "https://images.unsplash.com/photo-1551076805-e1869033e561?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80", 
      alt: "Advanced Healthcare Technology" 
    },
    { 
      local: '/assets/hero2.jpg', 
      fallback: "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80", 
      alt: "Professional Medical Team" 
    },
    { 
      local: '/assets/hero3.jpg', 
      fallback: "https://images.unsplash.com/photo-1581595220892-b0739db3ba8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80", 
      alt: "Modern Medical Equipment" 
    },
    {
       local: '/assets/hero4.jpg',
       fallback: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
       alt: "Smart Diagnostics"
    },
    {
       local: '/assets/hero5.jpg',
       fallback: "https://images.unsplash.com/photo-1576091160550-21733a2827bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
       alt: "Doctor Consultation"
    },
    {
       local: '/assets/hero6.jpg',
       fallback: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
       alt: "Hospital Interior"
    },
    {
       local: '/assets/hero7.jpg',
       fallback: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
       alt: "Nurse Care"
    },
    {
       local: '/assets/hero8.jpg',
       fallback: "https://images.unsplash.com/photo-1516549655169-df83a0774514?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",
       alt: "Modern Lab"
    }
  ];

  // ==========================================
  // CONFIGURATION: PATIENT TESTIMONIALS
  // ==========================================
  const testimonials = [
    {
      name: "Sarah Jenkins",
      role: "Heart Patient",
      text: "SmartClinic changed my life. The cardiac team was phenomenal, and app made tracking my recovery so easy. Highly recommended!",
      rating: 5,
      img: {
        local: '/assets/patient1.jpg',
        fallback: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
        alt: "Sarah Jenkins"
      }
    },
    {
      name: "Michael Ross",
      role: "Post-Surgery",
      text: "After my knee surgery, follow-up care through the platform was seamless. The doctors are incredibly knowledgeable and caring.",
      rating: 5,
      img: {
        local: '/assets/patient2.jpg',
        fallback: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
        alt: "Michael Ross"
      }
    },
    {
      name: "Elena Rodriguez",
      role: "General Checkup",
      text: "Booking appointments has never been this fast. I love how I can access my digital prescriptions instantly. A truly smart experience.",
      rating: 5,
      img: {
        local: '/assets/patient3.jpg',
        fallback: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
        alt: "Elena Rodriguez"
      }
    }
  ];

  const [activeSlide, setActiveSlide] = useState(0);

  // ==========================================
  // SLIDER LOGIC (Auto + Manual)
  // ==========================================
  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide();
    }, 6000); 
    return () => clearInterval(timer);
  }, [activeSlide]);

  const nextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % sliderImages.length);
  };

  const prevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + sliderImages.length) % sliderImages.length);
  };

  const goToSlide = (index) => {
    setActiveSlide(index);
  };

  // ==========================================
  // SCROLL & COUNTER LOGIC (NEW)
  // ==========================================
  useEffect(() => {
    // 1. Scroll Progress & BackToTop Logic
    const handleScroll = () => {
      const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = (scrollTop / scrollHeight) * 100;
      
      setScrollProgress(scrolled);
      setShowBackToTop(scrollTop > 300);
    };

    window.addEventListener('scroll', handleScroll);

    // 2. Animated Counters Logic
    const interval = setInterval(() => {
      setStats((prev) => {
        const newStats = { ...prev };
        if (prev.patients < 15) newStats.patients += 0.2; // Count slightly slower
        if (prev.specialists < 50) newStats.specialists += 1;
        if (prev.rating < 4.9) newStats.rating += 0.1;
        
        // Stop interval when all done
        if (newStats.patients >= 15 && newStats.specialists >= 50 && newStats.rating >= 4.9) {
          clearInterval(interval);
        }
        return newStats;
      });
    }, 40); // Speed of counting

    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearInterval(interval);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ==========================================
  // APP LOGIC
  // ==========================================
  
  // Auth Redirect
  useEffect(() => {
    if (!authLoading && user) {
      switch (user.role) {
        case 'admin': navigate('/admin/dashboard'); break;
        case 'doctor': navigate('/doctor/dashboard'); break;
        case 'patient': navigate('/patient/dashboard'); break;
        default: break;
      }
    }
  }, [user, authLoading, navigate]);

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
           { id: 8, name: "Dr. David Lee", role: "Neurologist", specialization: "Neurology", dept: "Neurology", photoUrl: null, phone: "+778899001", exp: "11 Years" },
           { id: 9, name: "Dr. Sophia Davis", role: "Surgeon", specialization: "Surgery", dept: "Surgery", photoUrl: null, phone: "+111222333", exp: "18 Years" },
           { id: 10, name: "Dr. Mark Evans", role: "Oncologist", specialization: "Oncology", dept: "Oncology", photoUrl: null, phone: "+444555666", exp: "16 Years" },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  const toggleMenu = () => setMobileMenu(!mobileMenu);
  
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
      showToast("Appointment Confirmed!", true);
    }, 1500);
  };

  const getDoctorImage = (doc) => {
    if (doc.photoUrl) {
      return `http://localhost:5000/uploads/${doc.photoUrl}`;
    }
    return `https://ui-avatars.com/api/?name=${doc.name}&background=1e40af&color=ffffff&size=400`;
  };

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

  const icons = {
    appointment: <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>,
    lab: <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>,
    surgery: <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>,
    pharmacy: <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012 2h6a2 2 0 012 2v2M7 7h10" /></svg>
  };

  const handleImageError = (e, fallback) => {
    e.target.onerror = null; 
    e.target.src = fallback;
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, i) => (
      <svg key={i} className={`w-5 h-5 ${i < rating ? 'text-yellow-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
    ));
  };

  return (
    <>
      {/* Toast Notification */}
      <div className={`fixed bottom-8 right-8 z-[60] px-6 py-4 rounded-xl shadow-2xl transform transition-all duration-300 flex items-center gap-3 border-l-4 ${toast.visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'} ${toast.type === 'success' ? 'bg-white border-blue-500 text-gray-800' : 'bg-white border-red-500 text-gray-800'}`}>
        <div className={`p-2 rounded-full ${toast.type === 'success' ? 'bg-blue-100 text-blue-600' : 'bg-red-100 text-red-600'}`}>
            {toast.type === 'success' ? <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg> : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>}
        </div>
        <div>
            <span className="font-bold block text-sm">{toast.type === 'success' ? 'Success' : 'Alert'}</span>
            <span className="text-sm text-gray-600">{toast.message}</span>
        </div>
      </div>

      {/* 1. SCROLL PROGRESS BAR (NEW) */}
      <div className="fixed top-0 left-0 w-full h-1 bg-blue-900/5 z-[70]">
        <div 
          className="h-full bg-gradient-to-r from-blue-400 via-blue-600 to-indigo-600 transition-all duration-100 ease-out shadow-[0_0_10px_rgba(37,99,235,0.5)]" 
          style={{ width: `${scrollProgress}%` }}
        ></div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-blue-100 transition-all duration-300">
        <div className={`max-w-7xl mx-auto px-6 flex justify-between items-center h-17 ${mobileMenu ? 'flex-col items-start space-y-4 py-4' : ''}`}>
          <Link to="/" className="flex items-center gap-2 text-blue-700 font-extrabold text-2xl tracking-tight">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-500/40">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                </svg>
            </div>
            <span className="hidden sm:inline">Smart<span className="text-blue-600">Clinic</span></span>
          </Link>
          
          <nav className={`flex gap-8 text-gray-600 font-semibold text-sm ${mobileMenu ? 'flex-col w-full space-y-4' : 'hidden md:flex'}`}>
            <Link to="/" className="hover:text-blue-600 transition-colors">Home</Link>
            <a href="#services" className="hover:text-blue-600 transition-colors">Services</a>
            <a href="#doctors" className="hover:text-blue-600 transition-colors">Doctors</a>
            <Link to="/about" className="hover:text-blue-600 transition-colors">About</Link>
            {/* ADDED CONTACT LINK HERE */}
            <Link to="/contact" className="hover:text-blue-600 transition-colors">Contact</Link>
          </nav>

          <div className={`flex gap-4 ${mobileMenu ? 'flex-col w-full' : 'hidden md:flex'}`}>
            <Link to="/login" className="px-6 py-2.5 text-blue-900 font-semibold hover:bg-blue-50 rounded-full transition-all">Log In</Link>
            <Link to="/register" className="px-6 py-2.5 bg-blue-600 text-white rounded-full font-semibold hover:bg-blue-700 shadow-lg shadow-blue-500/20 transition-all">Get Started</Link>
          </div>

          <button className="md:hidden text-blue-900 p-2" onClick={toggleMenu}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        </div>
      </header>

      <main>
        {/* HERO SECTION: 8 IMAGES, ANIMATED STATS */}
        <section className="relative h-[calc(100vh-5rem)] min-h-[600px] flex items-center overflow-hidden bg-blue-900">
          {/* Background Images Container */}
          <div className="absolute inset-0 z-0">
            {sliderImages.map((img, index) => (
              <div 
                key={index}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === activeSlide ? 'opacity-100' : 'opacity-0'}`}
              >
                <img
                  src={img.local}
                  alt={img.alt}
                  className="w-full h-full object-cover"
                  onError={(e) => handleImageError(e, img.fallback)}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-blue-900/60 via-blue-800/30 to-blue-900/10 mix-blend-multiply"></div>
                <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-blue-50 to-transparent z-10"></div>
              </div>
            ))}
          </div>

          {/* Slider Controls: Arrows */}
         <button 
              onClick={prevSlide}
              className="absolute left-4 md:left-8 z-20 w-12 h-12 md:w-14 md:h-14 rounded-full border border-white/20 bg-white/10 backdrop-blur-md text-white flex items-center justify-center hover:bg-white/20 hover:border-white/50 transition-all group"
            >
              <svg className="w-6 h-6 transform group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7m0 0l7-7" />
              </svg>
            </button>
          <button 
            onClick={nextSlide}
            className="absolute right-4 md:right-8 z-20 w-12 h-12 md:w-14 md:h-14 rounded-full border border-white/20 bg-white/10 backdrop-blur-md text-white flex items-center justify-center hover:bg-white/20 hover:border-white/50 transition-all group"
          >
            <svg className="w-6 h-6 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
          </button>

          {/* Slider Indicators: Dots */}
          <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 z-20 flex gap-3">
            {sliderImages.map((_, idx) => (
              <button
                key={idx}
                onClick={() => goToSlide(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${idx === activeSlide ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'}`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
          
          {/* Hero Content */}
          <div className="relative z-10 max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center w-full reveal-element">
            <div className="text-white space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600/20 border border-blue-400/30 rounded-full text-blue-100 font-bold text-sm shadow-sm backdrop-blur-sm">
                <span className="w-2 h-2 rounded-full bg-blue-300 animate-pulse"></span>
                Your Healthcare Solutions
              </div>
              <h1 className="text-5xl lg:text-7xl font-extrabold leading-tight tracking-tight drop-shadow-md">
                Advanced Care,<br/>
                <span className="text-blue-200">Smart Management</span>
              </h1>
              <p className="text-xl text-blue-50/90 max-w-xl leading-relaxed">
                Connect with top specialists instantly. Experience the future of healthcare with intelligent scheduling and digital records.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button onClick={openModal} className="px-8 py-4 bg-blue-600 text-white rounded-full font-bold text-base shadow-xl shadow-blue-600/40 hover:bg-blue-500 hover:shadow-blue-500/50 hover:transform hover:-translate-y-1 transition-all flex items-center justify-center gap-2">
                  Book Appointment 
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                </button>
                <Link to="/register" className="px-8 py-4 bg-transparent border border-white/40 text-white rounded-full font-bold text-base hover:bg-white/10 hover:border-white transition-all backdrop-blur-sm">Register Patient</Link>
              </div>
              
              {/* ANIMATED STATS (UPDATED) */}
              <div className="grid grid-cols-3 gap-6 pt-8 border-t border-white/20">
                <div>
                  <div className="text-3xl font-bold text-white">
                    {Math.round(stats.patients)}k+
                  </div>
                  <div className="text-sm text-blue-200">Happy Patients</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">
                    {stats.specialists}+
                  </div>
                  <div className="text-sm text-blue-200">Specialists</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-white">
                    {stats.rating.toFixed(1)}
                  </div>
                  <div className="text-sm text-blue-200">Rating</div>
                </div>
              </div>
            </div>
            
            {/* Floating Cards on Right */}
            <div className="hidden lg:block relative h-[500px]">
               <div className="absolute top-20 right-0 bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 w-72 text-white shadow-2xl animate-float">
                <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-200">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                    </div>
                    <div>
                        <div className="font-bold">Dr. Sarah</div>
                        <div className="text-xs text-blue-200">Available Now</div>
                    </div>
                </div>
                <div className="w-full bg-blue-900/50 rounded-full h-2 mb-2"><div className="bg-blue-400 h-2 rounded-full w-[95%]"></div></div>
                <div className="flex justify-between text-xs text-blue-200">
                    <span>Match Score</span>
                    <span>98%</span>
                </div>
              </div>

              <div className="absolute bottom-20 left-10 bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 w-80 text-white shadow-2xl animate-float animation-delay-3000">
                 <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center text-green-200">✓</div>
                    <div>
                        <div className="font-bold">System Online</div>
                        <div className="text-xs text-blue-200">AI Diagnostics Ready</div>
                    </div>
                </div>
                <div className="font-mono text-xs bg-black/20 p-3 rounded-lg border border-white/5">
                    ..analyzing_symptoms...<br/>
                    ..result: stable<br/>
                    ..status: monitoring
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section id="services" className="py-24 bg-gradient-to-b from-blue-50 to-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-600"></div>
            <div className="absolute bottom-0 right-0 w-1/3 h-1/3 bg-blue-100 rounded-full blur-3xl z-0"></div>

          <div className="max-w-7xl mx-auto px-6 text-center space-y-16 relative z-10 reveal-element delay-100">
            <div className="max-w-2xl mx-auto space-y-4">
              <span className="block text-blue-600 font-bold text-sm tracking-widest uppercase">Our Services</span>
              <h2 className="text-4xl font-extrabold text-slate-900">Comprehensive Medical Care</h2>
              <p className="text-lg text-slate-500">We provide world-class health services using advanced technology.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {icon: icons.appointment, title: "Appointments", desc: "Smart Scheduling.", color: "blue"},
                {icon: icons.lab, title: "Laboratory", desc: "Digital Reports.", color: "cyan"},
                {icon: icons.surgery, title: "Surgery", desc: "Advanced Ops.", color: "indigo"},
                {icon: icons.pharmacy, title: "Pharmacy", desc: "E-Prescriptions.", color: "sky"}
              ].map((service, idx) => (
                <div key={idx} className="group p-8 rounded-3xl bg-white border border-blue-50 hover:bg-white hover:shadow-xl hover:shadow-blue-500/10 hover:border-blue-100 transition-all duration-300">
                  <div className={`w-14 h-14 mb-6 rounded-2xl bg-${service.color}-100 text-${service.color}-600 flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}>
                    {service.icon}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{service.title}</h3>
                  <p className="text-sm text-slate-500">{service.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Doctors Section */}
        <section id="doctors" className="py-24 bg-blue-50/50 relative reveal-element delay-200">
          <div className="max-w-[1400px] mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
              <div>
                <span className="block text-blue-600 font-bold text-sm tracking-widest uppercase mb-2">Specialists</span>
                <h2 className="text-4xl font-extrabold text-slate-900">Meet Our Expert Doctors</h2>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {['All', 'Cardiology', 'Neurology', 'Orthopedics', 'General'].map((f) => (
                    <button 
                        key={f}
                        onClick={() => {setFilter(f === 'All' ? 'all' : f); setCurrentPage(1);}}
                        className={`px-5 py-2 rounded-full text-sm font-semibold transition-all border ${
                            (filter === f.toLowerCase() || (filter === 'all' && f === 'All')) 
                            ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/20' 
                            : 'bg-white text-slate-600 border-blue-100 hover:border-blue-400 hover:text-blue-600'
                        }`}
                    >
                        {f}
                    </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
              {loading ? (
                <div className="col-span-4 flex justify-center items-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                </div>
              ) : currentDoctors.length > 0 ? (
                currentDoctors.map(doc => (
                  <div key={doc._id || doc.id} className="bg-white rounded-3xl p-4 border border-blue-50 shadow-sm hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300 group flex flex-col relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 transform scale-y-0 group-hover:scale-y-100 transition-transform origin-bottom"></div>
                    
                    <div className="relative w-full aspect-square mb-4 rounded-2xl overflow-hidden bg-blue-50">
                        <img src={getDoctorImage(doc)} alt={doc.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide text-blue-900 shadow-sm border border-blue-100">
                            {doc.specialization || doc.dept}
                        </div>
                    </div>

                    <div className="flex-grow flex flex-col justify-between px-2 pb-2">
                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <h3 className="text-lg font-bold text-slate-900 leading-tight">{doc.name}</h3>
                            </div>
                            <p className="text-sm text-blue-600 font-medium">{doc.role || 'Specialist'}</p>
                        </div>

                        <div className="mt-4 pt-4 border-t border-blue-50 flex items-center justify-between">
                            <div className="text-xs text-slate-500 font-medium bg-blue-50 px-2 py-1 rounded-md">
                                {doc.exp} Expt
                            </div>
                            <button onClick={() => openProfileModal(doc)} className="text-blue-600 hover:text-blue-800 text-sm font-bold flex items-center gap-1">
                                Profile <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
                            </button>
                        </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-4 text-center py-10 bg-white rounded-2xl border border-blue-50">
                    <p className="text-slate-500">No doctors found.</p>
                </div>
              )}
            </div>

            {/* Pagination */}
            {!loading && filteredDoctors.length > doctorsPerPage && (
              <div className="flex justify-center items-center gap-6">
                <button onClick={prevPage} disabled={currentPage === 1} className="flex items-center gap-2 px-5 py-2 bg-white border border-blue-100 rounded-full font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-50 text-slate-700 transition-all">
                    Prev
                </button>
                <div className="flex items-center gap-2">
                    {Array.from({ length: totalPages }, (_, i) => (
                    <button key={i} onClick={() => paginate(i + 1)} className={`w-10 h-10 rounded-full text-sm font-semibold transition-all ${i + 1 === currentPage ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' : 'text-slate-500 hover:bg-slate-100'}`}>
                        {i + 1}
                    </button>
                    ))}
                </div>
                <button onClick={nextPage} disabled={currentPage === totalPages} className="flex items-center gap-2 px-5 py-2 bg-white border border-blue-100 rounded-full font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-50 text-slate-700 transition-all">
                    Next
                </button>
              </div>
            )}
          </div>
        </section>

        {/* HOW IT WORKS SECTION (NEW) */}
        <section className="py-24 bg-white relative overflow-hidden reveal-element delay-300">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-6xl bg-blue-50/30 rounded-full blur-[100px] pointer-events-none"></div>
            
            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="text-center max-w-2xl mx-auto space-y-4 mb-20">
                    <span className="block text-blue-600 font-bold text-sm tracking-widest uppercase">Process</span>
                    <h2 className="text-4xl font-extrabold text-slate-900">How SmartClinic Works</h2>
                    <p className="text-lg text-slate-500">Your health journey in three simple steps.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
                    {/* Connecting Line (Desktop) */}
                    <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-blue-100 border-t-2 border-dashed border-blue-300 z-0"></div>

                    {/* Step 1 */}
                    <div className="relative z-10 group">
                        <div className="w-24 h-24 mx-auto bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-500/30 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>
                        </div>
                        <div className="text-center mt-8">
                            <h3 className="text-xl font-bold text-slate-900 mb-3">1. Register & Find</h3>
                            <p className="text-slate-500">Create your profile and search from our extensive list of verified specialists.</p>
                        </div>
                    </div>

                    {/* Step 2 */}
                    <div className="relative z-10 group">
                        <div className="w-24 h-24 mx-auto bg-white border-2 border-blue-600 rounded-2xl flex items-center justify-center text-blue-600 shadow-xl shadow-blue-500/10 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-300">
                            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        </div>
                        <div className="text-center mt-8">
                            <h3 className="text-xl font-bold text-slate-900 mb-3">2. Book Instantly</h3>
                            <p className="text-slate-500">Select a slot that fits your schedule and confirm your appointment with one click.</p>
                        </div>
                    </div>

                    {/* Step 3 */}
                    <div className="relative z-10 group">
                        <div className="w-24 h-24 mx-auto bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-slate-500/30 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <div className="text-center mt-8">
                            <h3 className="text-xl font-bold text-slate-900 mb-3">3. Feel Better</h3>
                            <p className="text-slate-500">Visit the clinic, receive digital prescriptions, and track your health online.</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        {/* TESTIMONIALS SECTION */}
        <section className="py-24 bg-white relative overflow-hidden reveal-element">
            <div className="absolute top-10 right-0 w-96 h-96 bg-blue-50 rounded-full blur-[100px] opacity-60 pointer-events-none"></div>
            <div className="absolute bottom-10 left-0 w-96 h-96 bg-cyan-50 rounded-full blur-[100px] opacity-60 pointer-events-none"></div>

            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
                    <span className="block text-blue-600 font-bold text-sm tracking-widest uppercase">Testimonials</span>
                    <h2 className="text-4xl font-extrabold text-slate-900">What Our Patients Say</h2>
                    <p className="text-lg text-slate-500">Real stories from real people who have trusted us with their health.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {testimonials.map((testimonial, index) => (
                        <div key={index} className="group relative bg-white rounded-[2.5rem] p-8 shadow-xl shadow-slate-200/50 border border-slate-100 hover:shadow-2xl hover:shadow-blue-500/10 hover:border-blue-100 transition-all duration-500 overflow-hidden">
                            <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-50 rounded-full opacity-20 group-hover:scale-150 transition-transform duration-700 flex items-center justify-center">
                                <svg className="w-24 h-24 text-blue-300 transform -rotate-12" fill="currentColor" viewBox="0 0 24 24"><path d="M14.017 21L14.017 18C14.017 16.8954 13.1216 16 12.017 16H9C9.00043 13.7491 9.73569 11.5641 11.0822 9.78642C12.4287 8.00878 14.3009 6.75063 16.4238 6.21693L16.4238 3C13.2619 3.57578 10.3575 5.09752 8.2003 7.32769C6.04312 9.55786 4.74475 12.4483 4.50102 15.5C4.50034 15.6668 4.50034 15.8335 4.50034 16H1.00034C1.00034 13.3585 1.69482 10.7656 3.01186 8.49674C4.32889 6.22787 6.22452 4.36473 8.51278 3.09036C10.801 1.816 13.3843 1.17624 16.0036 1.23279C18.6229 1.28933 21.1754 2.04021 23.4048 3.41095L21.7952 6.09759C20.0283 4.99789 18.0032 4.39756 15.9315 4.35591C13.8598 4.31426 11.8151 4.83275 10.011 5.86005C11.9757 7.33693 13.4788 9.33541 14.3355 11.6264C14.5901 12.2763 14.7809 12.952 14.9044 13.6412L14.9044 13.6412C15.3315 13.8637 15.7126 14.1646 16.0291 14.5278C16.3455 14.8911 16.5914 15.3099 16.7534 15.7631C16.9154 16.2164 16.9903 16.696 16.9741 17.1769C16.958 17.6578 16.8512 18.1311 16.6596 18.5723C16.4681 19.0136 16.1951 19.4145 15.8555 19.7547C15.5159 20.0949 15.1158 20.3678 14.6757 20.5583C14.2357 20.7488 13.7634 20.8532 13.2835 20.8663C12.8037 20.8793 12.3257 20.8007 11.8745 20.6345C11.4233 20.4684 11.0075 20.2175 10.6486 19.8967C10.2897 19.5759 9.99493 19.1909 9.33537 15.9236L14.017 15.9236L14.017 21ZM21.017 21L21.017 18C21.017 16.8954 20.1216 16 19.017 16H16C16.0004 13.7491 16.7357 11.5641 18.0822 9.78642C19.4287 8.00878 21.3009 6.75063 23.4238 6.21693L23.4238 3C20.2619 3.57578 17.3575 5.09752 15.2003 7.32769C13.0431 9.55786 11.7448 12.4483 11.501 15.5C11.5003 15.6668 11.5003 15.8335 11.5003 16H8.00034C8.00034 13.3585 8.69482 10.7656 10.0119 8.49674C11.3289 6.22787 13.2245 4.36473 15.5128 3.09036C17.801 1.816 20.3843 1.17624 23.0036 1.23279C25.6229 1.28933 28.1754 2.04021 30.4048 3.41095L28.7952 6.09759C27.0283 4.99789 25.0032 4.39756 22.9315 4.35591C20.8598 4.31426 18.8151 4.83275 17.011 5.86005C18.9757 7.33693 20.4788 9.33541 21.3355 11.6264C21.5901 12.2763 21.7809 12.952 21.9044 13.6412L21.9044 13.6412C22.3315 13.8637 22.7126 14.1646 23.0291 14.5278C23.3455 14.8911 23.5914 15.3099 23.7534 15.7631C23.9154 16.2164 23.9903 16.696 23.9741 17.1769C23.958 17.6578 23.8512 18.1311 23.6596 18.5723C23.4681 19.0136 23.1951 19.4145 22.8555 19.7547C22.5159 20.0949 22.1158 20.3678 21.6757 20.5583C21.2357 20.7488 20.7634 20.8532 20.2835 20.8663C19.8037 20.8793 19.3257 20.8007 18.8745 20.6345C18.4233 20.4684 18.0075 20.2175 17.6486 19.8967C17.2897 19.5759 16.9949 19.1909 16.7682 18.7611C16.5414 18.3313 16.3868 17.8643 16.3127 17.3808C16.2386 16.8972 16.2463 16.4051 16.3354 15.9236L21.017 15.9236L21.017 21Z"/></svg>
                            </div>
                            
                            <div className="flex items-start justify-between mb-6 relative z-10">
                                <div className="flex gap-1">
                                    {renderStars(testimonial.rating)}
                                </div>
                                <div className="w-12 h-12 rounded-full p-0.5 border-2 border-blue-50 shadow-sm">
                                    <img 
                                        src={testimonial.img.local} 
                                        alt={testimonial.img.alt}
                                        onError={(e) => handleImageError(e, testimonial.img.fallback)}
                                        className="w-full h-full object-cover rounded-full"
                                    />
                                </div>
                            </div>
                            
                            <p className="text-slate-600 leading-relaxed mb-6 text-lg font-medium">
                                "{testimonial.text}"
                            </p>
                            
                            <div>
                                <h4 className="text-xl font-bold text-slate-900">{testimonial.name}</h4>
                                <p className="text-sm text-blue-600 font-semibold uppercase tracking-wide">{testimonial.role}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
            <div className="absolute -top-20 -left-20 w-96 h-96 bg-blue-500 rounded-full blur-[120px] opacity-20"></div>
            
            <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
              <h2 className="text-4xl md:text-5xl font-extrabold mb-6">Ready to Prioritize Your Health?</h2>
              <p className="text-lg text-blue-100 mb-10 max-w-2xl mx-auto">Join thousands of patients managing their health digitally with Smart Clinic.</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register" className="px-8 py-4 bg-white text-blue-900 rounded-full font-bold text-base hover:bg-blue-50 hover:scale-105 transition-all shadow-xl shadow-blue-900/50">Create Free Account</Link>
                <button onClick={openModal} className="px-8 py-4 bg-blue-700/50 border border-blue-500 text-white rounded-full font-bold text-base hover:bg-blue-700 transition-all backdrop-blur-sm">Book Appointment</button>
              </div>
            </div>
        </section>
      </main>

      <Footer />

      {/* Booking Modal */}
      <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${modalOpen ? 'opacity-100 visible' : 'opacity-0 invisible'} transition-all duration-300`}>
        <div className="absolute inset-0 bg-blue-900/60 backdrop-blur-sm" onClick={closeModal}></div>
        <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl relative z-10 transform transition-all duration-300 scale-95 overflow-hidden">
          <div className="bg-blue-50 p-6 border-b border-blue-100 flex justify-between items-center">
            <div>
                <h2 className="text-xl font-bold text-blue-900">Request Appointment</h2>
                <p className="text-sm text-blue-600">We will confirm shortly.</p>
            </div>
            <button onClick={closeModal} className="text-blue-400 hover:text-blue-600 p-2 hover:bg-blue-100 rounded-full transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <form onSubmit={handleBooking} className="p-8 space-y-6">
            <div className="space-y-2">
                <label className="block text-sm font-semibold text-blue-900">Patient Name</label>
                <input type="text" required placeholder="John Doe" className="w-full p-4 bg-slate-50 border border-blue-100 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-slate-800" />
            </div>
            <div className="space-y-2">
                <label className="block text-sm font-semibold text-blue-900">Department</label>
                <select required className="w-full p-4 bg-slate-50 border border-blue-100 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-slate-800 appearance-none">
                    <option value="" disabled>Select Department</option>
                    <option value="Cardiology">Cardiology</option>
                    <option value="Neurology">Neurology</option>
                    <option value="Orthopedics">Orthopedics</option>
                    <option value="General Medicine">General Medicine</option>
                </select>
            </div>
            <div className="space-y-2">
                <label className="block text-sm font-semibold text-blue-900">Preferred Date</label>
                <input type="date" required className="w-full p-4 bg-slate-50 border border-blue-100 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-slate-800" />
            </div>
            <button type="submit" className="w-full p-4 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-500/30 hover:bg-blue-700 hover:transform hover:-translate-y-1 transition-all">Confirm Request</button>
          </form>
        </div>
      </div>

      {/* Doctor Profile Modal */}
      <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${profileModalOpen ? 'opacity-100 visible' : 'opacity-0 invisible'} transition-all duration-300`}>
        <div className="absolute inset-0 bg-blue-900/60 backdrop-blur-sm" onClick={() => setProfileModalOpen(false)}></div>
        <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl relative z-10 p-8 text-center transform transition-all duration-300 scale-95">
          <button onClick={() => setProfileModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-blue-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
          
          {selectedDoc && (
            <>
              <div className="w-24 h-24 mx-auto mb-4 p-1 rounded-full bg-blue-100">
                  <img src={getDoctorImage(selectedDoc)} alt={selectedDoc.name} className="w-full h-full object-cover rounded-full border-4 border-white shadow-md" />
              </div>
              <h2 className="text-2xl font-bold text-blue-900">{selectedDoc.name}</h2>
              <p className="text-blue-600 font-bold mb-6">{selectedDoc.specialization}</p>
              
              <div className="grid grid-cols-2 gap-4 bg-blue-50 p-4 rounded-2xl mb-8">
                <div className="text-center">
                    <p className="text-[10px] uppercase text-blue-400 font-bold tracking-wider">Phone</p>
                    <strong className="text-sm text-blue-900">{selectedDoc.phone || 'N/A'}</strong>
                </div>
                <div className="text-center">
                    <p className="text-[10px] uppercase text-blue-400 font-bold tracking-wider">Experience</p>
                    <strong className="text-sm text-blue-900">{selectedDoc.exp}</strong>
                </div>
              </div>
              
              <button onClick={() => { setProfileModalOpen(false); openModal(); }} className="w-full p-4 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition-all">Book Appointment Now</button>
            </>
          )}
        </div>
      </div>

      {/* 2. BACK TO TOP BUTTON (NEW) */}
      <button
        onClick={scrollToTop}
        className={`fixed bottom-8 right-8 z-[60] p-4 rounded-full bg-blue-600 text-white shadow-2xl shadow-blue-600/30 hover:bg-blue-700 hover:scale-110 transition-all duration-300 ${showBackToTop ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18"/></svg>
      </button>

      {/* CSS ANIMATIONS (NEW) */}
      <style>{`
        @keyframes revealUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .reveal-element {
          animation: revealUp 0.8s cubic-bezier(0.5, 0, 0, 1) forwards;
          opacity: 0; /* Start hidden */
        }

        /* Staggered delays for children */
        .delay-100 { animation-delay: 100ms; }
        .delay-200 { animation-delay: 200ms; }
        .delay-300 { animation-delay: 300ms; }
        .delay-500 { animation-delay: 500ms; }
      `}</style>
    </>
  );
};

export default Home;