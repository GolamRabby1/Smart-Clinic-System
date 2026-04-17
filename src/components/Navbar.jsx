import React, { useContext, useState } from 'react';
import { Link, useNavigate, NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  // --- CHANGES START HERE ---
  // 1. REMOVED: if (!user) return null; 
  // We want the navbar to appear for everyone (public & private)
  // ----------------------------

  return (
    <nav className="sticky top-0 z-50 bg-gradient-to-r from-white to-gray-50 backdrop-blur-xl border-b border-gray-200 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          
          {/* Logo Section */}
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <Link to="/" className="flex items-center gap-3 text-2xl font-bold text-blue-600 tracking-tight hover:opacity-80 transition-all duration-300 transform hover:scale-105">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                  </svg>
                </div>
                <span className="font-extrabold">SmartClinic</span>
              </Link>
            </div>

            {/* Desktop Links - Conditional Rendering */}
            <div className="hidden sm:ml-8 sm:flex sm:space-x-1 sm:overflow-x-auto">
              {/* 2. ADDED: Public Links (Shows when !user) */}
              {!user ? (
                <>
                  <DashboardLink to="/">Home</DashboardLink>
                  <DashboardLink to="/about">About Us</DashboardLink>
                  <DashboardLink to="/doctors">Doctors</DashboardLink>
                  <DashboardLink to="/contact">Contact</DashboardLink>
                </>
              ) : (
                // 3. KEEP: Private Role Links (Shows when user exists)
                <>
                  {user.role === 'admin' && (
                    <>
                      <DashboardLink to="/admin/dashboard">Dashboard</DashboardLink>
                      <DashboardLink to="/admin/doctors">Doctors</DashboardLink>
                      <DashboardLink to="/admin/patients">Patients</DashboardLink>
                      <DashboardLink to="/admin/appointments">Appointments</DashboardLink>
                      <DashboardLink to="/admin/lab-tests">Lab Tests</DashboardLink>
                      <DashboardLink to="/admin/surgeries">Surgeries</DashboardLink>
                      <DashboardLink to="/admin/bills">Bills</DashboardLink>
                      <DashboardLink to="/admin/reports">Reports</DashboardLink>
                    </>
                  )}
                  {user.role === 'doctor' && (
                    <>
                      <DashboardLink to="/doctor/dashboard">Dashboard</DashboardLink>
                      <DashboardLink to="/doctor/appointments">Appointments</DashboardLink>
                      <DashboardLink to="/doctor/consultations">Consultations</DashboardLink>
                      <DashboardLink to="/doctor/lab-tests">Lab Tests</DashboardLink>
                      <DashboardLink to="/doctor/patient-history">Patient History</DashboardLink>
                      <DashboardLink to="/doctor/surgeries">Surgeries</DashboardLink>
                    </>
                  )}
                  {user.role === 'patient' && (
                    <>
                      <DashboardLink to="/patient/dashboard">Dashboard</DashboardLink>
                      <DashboardLink to="/patient/profile">Profile</DashboardLink>
                      <DashboardLink to="/patient/appointments">Appointments</DashboardLink>
                      <DashboardLink to="/patient/consultations">Consultations</DashboardLink>
                      <DashboardLink to="/patient/lab-tests">Lab Tests</DashboardLink>
                      <DashboardLink to="/patient/surgeries">Surgeries</DashboardLink>
                      <DashboardLink to="/patient/bills">Bills</DashboardLink>
                      <DashboardLink to="/patient/notifications">Notifications</DashboardLink>
                    </>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Right Side: Actions (Login/Register OR User Profile) */}
          <div className="hidden sm:ml-6 sm:flex sm:items-center">
            {!user ? (
              // 4. ADDED: Public Auth Buttons
              <div className="flex items-center gap-4">
                <Link to="/login" className="px-5 py-2 rounded-lg text-sm font-semibold text-blue-600 hover:bg-blue-50 transition-colors">
                  Log In
                </Link>
                <Link to="/register" className="px-5 py-2 rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5">
                  Get Started
                </Link>
              </div>
            ) : (
              // 5. KEEP: User Profile & Logout
              <div className="ml-3 flex items-center gap-4">
                {/* User Info */}
                <div className="text-right hidden md:block">
                  <div className="text-sm font-semibold text-gray-900 capitalize">{user.role}</div>
                  <div className="text-xs text-gray-500">Logged In</div>
                </div>

                {/* Avatar */}
                <div className="h-11 w-11 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm shadow-md border-2 border-white">
                  {user.role.charAt(0).toUpperCase()}
                </div>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 transition-all duration-300 transform hover:scale-110"
                  title="Logout"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                </button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="-mr-2 flex items-center sm:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 transition-all duration-300"
              aria-expanded="false"
            >
              <span className="sr-only">Open main menu</span>
              <svg className={`${isMobileMenuOpen ? 'hidden' : 'block'} h-6 w-6`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
              <svg className={`${isMobileMenuOpen ? 'block' : 'hidden'} h-6 w-6`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu (Slide Down) */}
      <div className={`${isMobileMenuOpen ? 'block animate-slide-down' : 'hidden'} sm:hidden bg-gradient-to-b from-white to-gray-50 border-t border-gray-200 shadow-xl`}>
        <div className="pt-2 pb-6 px-4 space-y-1">
          {!user ? (
             // 6. ADDED: Public Mobile Links
             <>
               <MobileNavLink to="/" onClick={closeMobileMenu}>Home</MobileNavLink>
               <MobileNavLink to="/about" onClick={closeMobileMenu}>About Us</MobileNavLink>
               <MobileNavLink to="/doctors" onClick={closeMobileMenu}>Doctors</MobileNavLink>
               <MobileNavLink to="/contact" onClick={closeMobileMenu}>Contact</MobileNavLink>
             </>
          ) : (
             // 7. KEEP: Role-based Mobile Links
             <>
              {user.role === 'admin' && (
                <>
                  <MobileNavLink to="/admin/dashboard" onClick={closeMobileMenu}>Dashboard</MobileNavLink>
                  <MobileNavLink to="/admin/doctors" onClick={closeMobileMenu}>Doctors</MobileNavLink>
                  <MobileNavLink to="/admin/patients" onClick={closeMobileMenu}>Patients</MobileNavLink>
                  <MobileNavLink to="/admin/appointments" onClick={closeMobileMenu}>Appointments</MobileNavLink>
                  <MobileNavLink to="/admin/lab-tests" onClick={closeMobileMenu}>Lab Tests</MobileNavLink>
                  <MobileNavLink to="/admin/surgeries" onClick={closeMobileMenu}>Surgeries</MobileNavLink>
                  <MobileNavLink to="/admin/bills" onClick={closeMobileMenu}>Bills</MobileNavLink>
                  <MobileNavLink to="/admin/reports" onClick={closeMobileMenu}>Reports</MobileNavLink>
                </>
              )}
              {user.role === 'doctor' && (
                <>
                  <MobileNavLink to="/doctor/dashboard" onClick={closeMobileMenu}>Dashboard</MobileNavLink>
                  <MobileNavLink to="/doctor/appointments" onClick={closeMobileMenu}>Appointments</MobileNavLink>
                  <MobileNavLink to="/doctor/consultations" onClick={closeMobileMenu}>Consultations</MobileNavLink>
                  <MobileNavLink to="/doctor/lab-tests" onClick={closeMobileMenu}>Lab Tests</MobileNavLink>
                  <MobileNavLink to="/doctor/patient-history" onClick={closeMobileMenu}>Patient History</MobileNavLink>
                  <MobileNavLink to="/doctor/surgeries" onClick={closeMobileMenu}>Surgeries</MobileNavLink>
                </>
              )}
              {user.role === 'patient' && (
                <>
                  <MobileNavLink to="/patient/dashboard" onClick={closeMobileMenu}>Dashboard</MobileNavLink>
                  <MobileNavLink to="/patient/profile" onClick={closeMobileMenu}>Profile</MobileNavLink>
                  <MobileNavLink to="/patient/appointments" onClick={closeMobileMenu}>Appointments</MobileNavLink>
                  <MobileNavLink to="/patient/consultations" onClick={closeMobileMenu}>Consultations</MobileNavLink>
                  <MobileNavLink to="/patient/lab-tests" onClick={closeMobileMenu}>Lab Tests</MobileNavLink>
                  <MobileNavLink to="/patient/surgeries" onClick={closeMobileMenu}>Surgeries</MobileNavLink>
                  <MobileNavLink to="/patient/bills" onClick={closeMobileMenu}>Bills</MobileNavLink>
                  <MobileNavLink to="/patient/notifications" onClick={closeMobileMenu}>Notifications</MobileNavLink>
                </>
              )}
            </>
          )}
        </div>
        <div className="border-t border-gray-200 pt-4 pb-4 px-4">
          {!user ? (
             // 8. ADDED: Public Mobile Auth Buttons
             <div className="space-y-2">
                <Link to="/login" onClick={closeMobileMenu} className="block w-full text-center px-4 py-3 rounded-lg text-base font-semibold text-blue-600 hover:bg-blue-50 transition-all">Log In</Link>
                <Link to="/register" onClick={closeMobileMenu} className="block w-full text-center px-4 py-3 rounded-lg text-base font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-md">Get Started</Link>
             </div>
          ) : (
             // 9. KEEP: Mobile Logout
             <button 
              onClick={() => { handleLogout(); closeMobileMenu(); }}
              className="flex items-center gap-3 w-full text-left px-4 py-3 rounded-lg text-base font-semibold text-red-600 hover:bg-red-50 transition-all duration-300 transform hover:scale-105"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout Account
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

// Helper Component for Desktop Links with Active State
const DashboardLink = ({ to, children }) => (
  <NavLink
    to={to}
    className={({ isActive }) => 
      `px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 whitespace-nowrap ${
        isActive 
          ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md' 
          : 'text-gray-700 hover:text-blue-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50'
      }`
    }
  >
    {children}
  </NavLink>
);

// Helper Component for Mobile Links
const MobileNavLink = ({ to, children, onClick }) => (
  <NavLink
    to={to}
    onClick={onClick}
    className={({ isActive }) => 
      `block px-4 py-3 rounded-lg text-base font-semibold transition-all duration-300 ${
        isActive 
          ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-md' 
          : 'text-gray-700 hover:text-blue-600 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50'
      }`
    }
  >
    {children}
  </NavLink>
);

export default Navbar;