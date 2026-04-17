// src/App.jsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// 1. Import new Home component
import Home from './pages/Home'; 

// --- ADDED: Import the About component ---
import About from './pages/About';
import Doctors from './pages/Doctors';
// -----------------------------------

import Login from './pages/Login';
import Register from './pages/Register';

// ... keep all your other imports ...
import AdminDashboard from './pages/AdminDashboard';
import AdminDoctors from './pages/AdminDoctors';
import AdminPatients from './pages/AdminPatients';
import AdminAppointments from './pages/AdminAppointments';
import AdminLabTests from './pages/AdminLabTests';
import AdminSurgeries from './pages/AdminSurgeries';
import AdminBills from './pages/AdminBills';
import AdminReports from './pages/AdminReports';
import AdminUploadReport from './pages/AdminUploadReport';
import DoctorDashboard from './pages/DoctorDashboard';
import DoctorAppointments from './pages/DoctorAppointments';
import DoctorConsultations from './pages/DoctorConsultations';
import DoctorLabTests from './pages/DoctorLabTests';
import DoctorSurgeries from './pages/DoctorSurgeries';
import DoctorPatientHistory from './pages/DoctorPatientHistory';
import PatientDashboard from './pages/PatientDashboard';
import PatientProfile from './pages/PatientProfile';
import PatientAppointments from './pages/PatientAppointments';
import PatientConsultations from './pages/PatientConsultations';
import PatientLabTests from './pages/PatientLabTests';
import PatientSurgeries from './pages/PatientSurgeries';
import PatientBills from './pages/PatientBills';
import PatientNotifications from './pages/PatientNotifications';
import Contact from './pages/Contact';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          
          {/* --- ADDED: Route for About Page --- */}
          <Route path="/about" element={<About />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/contact" element={<Contact />} />
          {/* ----------------------------------- */}
          
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/doctors" element={<AdminDoctors />} />
          <Route path="/admin/patients" element={<AdminPatients />} />
          <Route path="/admin/appointments" element={<AdminAppointments />} />
          <Route path="/admin/lab-tests" element={<AdminLabTests />} />
          <Route path="/admin/surgeries" element={<AdminSurgeries />} />
          <Route path="/admin/bills" element={<AdminBills />} />
          <Route path="/admin/reports" element={<AdminReports />} />
          <Route path="/admin/upload-report" element={<AdminUploadReport />} />

          {/* Doctor Routes */}
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor/appointments" element={<DoctorAppointments />} />
          <Route path="/doctor/consultations" element={<DoctorConsultations />} />
          <Route path="/doctor/lab-tests" element={<DoctorLabTests />} />
          <Route path="/doctor/surgeries" element={<DoctorSurgeries />} />
         <Route path="/doctor/patient-history/:id?" element={<DoctorPatientHistory />} />

          {/* Patient Routes */}
          <Route path="/patient/dashboard" element={<PatientDashboard />} />
          <Route path="/patient/profile" element={<PatientProfile />} />
          <Route path="/patient/appointments" element={<PatientAppointments />} />
          <Route path="/patient/consultations" element={<PatientConsultations />} />
          <Route path="/patient/lab-tests" element={<PatientLabTests />} />
          <Route path="/patient/surgeries" element={<PatientSurgeries />} />
          <Route path="/patient/bills" element={<PatientBills />} />
          <Route path="/patient/notifications" element={<PatientNotifications />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;