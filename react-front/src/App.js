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
  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="system-app">
      {/* System Header */}
      <header className="system-header">
        <div className="header-left">
          <div className="system-logo">
            <img src="/BJMPRO-CAR.png" alt="BJMP CAR Logo" className="system-logo-img" />
            <div className="system-title">
              <h1>BJMP Management System</h1>
              <p>Bureau of Jail Management and Penology</p>
            </div>
          </div>
        </div>
        <div className="header-right">
          <div className="system-info">
            <div className="system-time">{currentTime.toLocaleTimeString()}</div>
            <div className="system-user">Administrator</div>
          </div>
          <div className="profile-section">
            <div className="profile-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="currentColor"/>
                <path d="M12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16 14 12 14Z" fill="currentColor"/>
              </svg>
            </div>
          </div>
        </div>
      </header>

      {/* Dashboard Layout */}
      <div className="dashboard-container">
        {/* Sidebar Navigation */}
        <aside className="sidebar">
          <div className="sidebar-section">
            <div className="sidebar-title">Main Modules</div>
            <ul className="sidebar-menu">
              <li className="sidebar-item">
                <a href="#" className="sidebar-link active">
                  <span className="sidebar-icon">🏠</span>
                  Dashboard
                </a>
              </li>
              <li className="sidebar-item">
                <a href="#" className="sidebar-link" onClick={() => navigate('/jbr-wizard')}>
                  <span className="sidebar-icon">📝</span>
                  Booking Reports
                </a>
              </li>
              <li className="sidebar-item">
                <a href="#" className="sidebar-link" onClick={() => navigate('/pdl-health-wizard')}>
                  <span className="sidebar-icon">🏥</span>
                  Health Records
                </a>
              </li>
            </ul>
          </div>
          
          <div className="sidebar-section">
            <div className="sidebar-title">Search & Reports</div>
            <ul className="sidebar-menu">
              <li className="sidebar-item">
                <a href="#" className="sidebar-link" onClick={() => navigate('/jail-booking-report-search')}>
                  <span className="sidebar-icon">🔍</span>
                  Search Bookings
                </a>
              </li>
              <li className="sidebar-item">
                <a href="#" className="sidebar-link" onClick={() => navigate('/pdl-health-record-search')}>
                  <span className="sidebar-icon">�</span>
                  Search Health Records
                </a>
              </li>
            </ul>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-title">Administration</div>
            <ul className="sidebar-menu">
              <li className="sidebar-item">
                <a href="#" className="sidebar-link">
                  <span className="sidebar-icon">👥</span>
                  User Management
                </a>
              </li>
              <li className="sidebar-item">
                <a href="#" className="sidebar-link">
                  <span className="sidebar-icon">⚙️</span>
                  System Settings
                </a>
              </li>
            </ul>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="main-content">
          <div className="content-header">
            <h1 className="page-title">System Dashboard</h1>
            <p className="page-subtitle">Jail Management & Penology System Overview</p>
          </div>

          <div className="modules-grid">
            <div className="module-card" onClick={() => navigate('/jbr-wizard')}>
              <div className="module-header">
                <div className="module-icon">📝</div>
                <div className="module-info">
                  <h3>Jail Booking Report</h3>
                  <p>Inmate Processing</p>
                </div>
              </div>
              <div className="module-description">
                Create and manage comprehensive jail booking reports with detailed inmate information and processing workflows.
              </div>
              <div className="module-status status-active">Active</div>
            </div>

            <div className="module-card" onClick={() => navigate('/pdl-health-wizard')}>
              <div className="module-header">
                <div className="module-icon">🏥</div>
                <div className="module-info">
                  <h3>PDL Health Record</h3>
                  <p>Medical Management</p>
                </div>
              </div>
              <div className="module-description">
                Maintain detailed health records for persons deprived of liberty including medical history and examinations.
              </div>
              <div className="module-status status-active">Active</div>
            </div>

            <div className="module-card" onClick={() => navigate('/jail-booking-report-search')}>
              <div className="module-header">
                <div className="module-icon">🔍</div>
                <div className="module-info">
                  <h3>Search Booking Reports</h3>
                  <p>Data Retrieval</p>
                </div>
              </div>
              <div className="module-description">
                Quickly search and retrieve existing jail booking reports with advanced filtering capabilities.
              </div>
              <div className="module-status status-active">Active</div>
            </div>

            <div className="module-card" onClick={() => navigate('/pdl-health-record-search')}>
              <div className="module-header">
                <div className="module-icon">📊</div>
                <div className="module-info">
                  <h3>Search Health Records</h3>
                  <p>Medical Data Access</p>
                </div>
              </div>
              <div className="module-description">
                Access and search PDL health records with secure authentication and detailed reporting features.
              </div>
              <div className="module-status status-active">Active</div>
            </div>

            <div className="module-card">
              <div className="module-header">
                <div className="module-icon">👥</div>
                <div className="module-info">
                  <h3>User Management</h3>
                  <p>System Administration</p>
                </div>
              </div>
              <div className="module-description">
                Manage system users, roles, and permissions for secure access control.
              </div>
              <div className="module-status status-maintenance">Under Development</div>
            </div>

            <div className="module-card">
              <div className="module-header">
                <div className="module-icon">📈</div>
                <div className="module-info">
                  <h3>Analytics & Reports</h3>
                  <p>Statistical Analysis</p>
                </div>
              </div>
              <div className="module-description">
                Generate comprehensive reports and analytics for operational insights.
              </div>
              <div className="module-status status-maintenance">Under Development</div>
            </div>
          </div>
        </main>
      </div>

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
