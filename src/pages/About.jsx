import React, { useState, useEffect } from 'react';
// Note: If you need to fetch content from backend later, uncomment the api import
// import api from '../services/api'; 
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const About = () => {
  // Mock Data for Team (You can fetch this from API later)
  const [teamMembers] = useState([
    { id: 1, name: "Dr. James Carter", role: "Chief Surgeon", image: "https://randomuser.me/api/portraits/men/75.jpg" },
    { id: 2, name: "Sarah Al-Fayed", role: "CTO", image: "https://randomuser.me/api/portraits/women/44.jpg" },
    { id: 3, name: "Dr. Emily Chen", role: "Head of Cardiology", image: "https://randomuser.me/api/portraits/women/65.jpg" }
  ]);

  return (
    <div className="bg-gray-50 min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-grow">
        
        {/* Hero Section */}
        <div className="bg-blue-600 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
            <div className="max-w-3xl">
              <h1 className="text-4xl font-extrabold text-white sm:text-5xl sm:tracking-tight lg:text-6xl">
                About SmartClinic
              </h1>
              <p className="mt-6 text-xl text-blue-100">
                We are dedicated to providing the best healthcare solutions through modern technology and compassionate care.
              </p>
              <div className="mt-8">
                <div className="inline-flex rounded-md shadow">
                  <a
                    href="/doctors"
                    className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-blue-700 bg-white hover:bg-blue-50 md:py-4 md:text-lg md:px-10"
                  >
                    Meet Our Doctors
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="bg-white py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div className="bg-blue-50 overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <svg className="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Total Patients</dt>
                        <dd className="text-lg font-medium text-gray-900">15,000+</dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-green-50 overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <svg className="h-6 w-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Successful Surgeries</dt>
                        <dd className="text-lg font-medium text-gray-900">5,400+</dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-purple-50 overflow-hidden shadow rounded-lg">
                <div className="p-5">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <svg className="h-6 w-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">Lab Tests Conducted</dt>
                        <dd className="text-lg font-medium text-gray-900">22,000+</dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Our Mission Section */}
        <div className="py-12 bg-white sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="lg:text-center mb-10">
              <p className="text-base text-blue-600 font-semibold tracking-wide uppercase">Our Mission</p>
              <h3 className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                A better way to healthcare
              </h3>
              <p className="mt-4 max-w-2xl text-xl text-gray-500 lg:mx-auto">
                At SmartClinic, our mission is to bridge the gap between medical expertise and patient convenience. 
                We believe that everyone deserves access to top-tier healthcare without the hassle of traditional bureaucracy.
              </p>
            </div>

            <div className="mt-10">
              <dl className="space-y-10 md:space-y-0 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-10">
                <div className="relative">
                  <dt>
                    <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-blue-500 text-white">
                      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <p className="ml-16 text-lg leading-6 font-medium text-gray-900">24/7 Availability</p>
                  </dt>
                  <dd className="mt-2 ml-16 text-base text-gray-500">
                    Our platform is accessible round the clock, allowing patients to book appointments, view reports, and chat with doctors anytime.
                  </dd>
                </div>

                <div className="relative">
                  <dt>
                    <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-blue-500 text-white">
                      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <p className="ml-16 text-lg leading-6 font-medium text-gray-900">Verified Specialists</p>
                  </dt>
                  <dd className="mt-2 ml-16 text-base text-gray-500">
                    We work with only the most qualified and experienced doctors to ensure the highest standard of care for our patients.
                  </dd>
                </div>

                <div className="relative">
                  <dt>
                    <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-blue-500 text-white">
                      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                    </div>
                    <p className="ml-16 text-lg leading-6 font-medium text-gray-900">Data Privacy</p>
                  </dt>
                  <dd className="mt-2 ml-16 text-base text-gray-500">
                    Patient data is encrypted and stored securely. We adhere to the strictest healthcare data privacy regulations.
                  </dd>
                </div>

                <div className="relative">
                  <dt>
                    <div className="absolute flex items-center justify-center h-12 w-12 rounded-md bg-blue-500 text-white">
                      <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                    </div>
                    <p className="ml-16 text-lg leading-6 font-medium text-gray-900">Affordable Care</p>
                  </dt>
                  <dd className="mt-2 ml-16 text-base text-gray-500">
                    By optimizing operations digitally, we reduce overhead costs and pass the savings on to our patients.
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Team Section */}
        <div className="bg-gray-50 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-gray-900">Our Leadership</h2>
              <p className="mt-1 text-sm text-gray-500">Meet the team dedicated to your health.</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {teamMembers.map((member) => (
                <div key={member.id} className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-200">
                  <div className="h-48 w-full overflow-hidden bg-gray-200">
                    <img 
                      src={member.image} 
                      alt={member.name} 
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="px-6 py-4">
                    <h3 className="text-lg font-semibold text-gray-900">{member.name}</h3>
                    <p className="text-sm text-blue-600 font-medium">{member.role}</p>
                    <p className="mt-2 text-sm text-gray-500 line-clamp-2">
                      {member.role === 'Chief Surgeon' && 'Over 20 years of experience in advanced surgical procedures.'}
                      {member.role === 'CTO' && 'Expert in healthcare technology and system architecture.'}
                      {member.role === 'Head of Cardiology' && 'Specialist in preventative cardiology and rehabilitation.'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
      <Footer />
    </div>
  );
};

export default About;
