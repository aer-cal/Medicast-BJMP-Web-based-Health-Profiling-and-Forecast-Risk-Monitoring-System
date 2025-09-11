import React from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import './App.css';
import PDLHealthRecord from './components/hr_info';
import HRWizard from './components/HRWizard';
import JailBookingInfo from './components/jbr_info';
import JBROffenses from './components/jbr_offenses';
import JBRParentInfo from './components/jbr_parent';
import JBRArrestInfo from './components/jbr_arrest_info';
import JBRCriminalRecords from './components/jbr_criminal_records';
import JBRWizard from './components/JBRWizard';
import PdlHealthRecordSearch from './components/PdlHealthRecordSearch'; // New
import JailBookingReportSearch from './components/JailBookingReportSearch'; // New

function FrontPage() {
  const navigate = useNavigate();
  return (
    <div className="landing-page">
      {/* Header Section */}
      <header className="header">
        <div className="header-content">
          <div className="logo-section">
            <div className="bjmp-logo">
              <div className="shield-icon">
                <img src="/BJMPRO-CAR.png" alt="BJMP CAR Logo" className="bjmp-logo-img" />
              </div>
              <div className="logo-text">
                <h1>BJMP</h1>
                <p>Bureau of Jail Management and Penology</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-text">
            <h1 className="hero-title">
              Professional Jail Management
              <span className="highlight"> & Penology Services</span>
            </h1>
          </div>
          {/* <div className="hero-image">
            <div className="floating-card card-1">
              <div className="card-icon">📋</div>
              <div className="card-text">Digital Records</div>
            </div>
            <div className="floating-card card-2">
              <div className="card-icon">🏥</div>
              <div className="card-text">Health Monitoring</div>
            </div>
            <div className="floating-card card-3">
              <div className="card-icon">🔒</div>
              <div className="card-text">Secure Access</div>
            </div>
          </div> */}
        </div>
      </section>

      {/* Services Section */}
      <section className="services-section">
        <div className="services-container">
          <h2 className="section-title">Digital Services</h2>
          <p className="section-subtitle">Choose from our comprehensive management tools</p>
          
          <div className="services-grid">
            <div className="service-card primary" onClick={() => navigate('/jbr-wizard')}>
              <div className="service-icon">📝</div>
              <h3>Jail Booking Report</h3>
              <p>Create and manage comprehensive jail booking reports with detailed inmate information and processing workflows.</p>
              <div className="service-arrow">→</div>
            </div>

            <div className="service-card secondary" onClick={() => navigate('/pdl-health-wizard')}>
              <div className="service-icon">🏥</div>
              <h3>PDL Health Record</h3>
              <p>Maintain detailed health records for persons deprived of liberty including medical history and examinations.</p>
              <div className="service-arrow">→</div>
            </div>

            <div className="service-card tertiary" onClick={() => navigate('/jail-booking-report-search')}>
              <div className="service-icon">🔍</div>
              <h3>Search Booking Reports</h3>
              <p>Quickly search and retrieve existing jail booking reports with advanced filtering capabilities.</p>
              <div className="service-arrow">→</div>
            </div>

            <div className="service-card quaternary" onClick={() => navigate('/pdl-health-record-search')}>
              <div className="service-icon">📊</div>
              <h3>Search Health Records</h3>
              <p>Access and search PDL health records with secure authentication and detailed reporting features.</p>
              <div className="service-arrow">→</div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<FrontPage />} />
        <Route path="/jbr-info" element={<JailBookingInfo />} />
        <Route path="/jbr-offenses" element={<JBROffenses />} />
        <Route path="/jbr-criminal-records" element={<JBRCriminalRecords />} />
        <Route path="/jbr-parent" element={<JBRParentInfo />} />
        <Route path="/jbr-arrest-info" element={<JBRArrestInfo />} />
    <Route path="/jbr-wizard" element={<JBRWizard />} />
  <Route path="/pdl-health-record" element={<PDLHealthRecord />} />
  <Route path="/pdl-health-wizard" element={<HRWizard />} />
        <Route path="/pdl-health-record-search" element={<PdlHealthRecordSearch />} />
        <Route path="/jail-booking-report-search" element={<JailBookingReportSearch />} />
      </Routes>
    </Router>
  );
}

export default App;
