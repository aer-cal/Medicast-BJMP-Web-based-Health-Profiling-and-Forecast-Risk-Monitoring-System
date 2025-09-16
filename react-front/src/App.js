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
import Login from './components/login';
import Register from './components/register';
import analyticsService from './services/analyticsService';

function FrontPage() {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = React.useState(new Date());
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);
  
  // Analytics data state
  const [analyticsData, setAnalyticsData] = React.useState({
    kpis: null,
    demographics: null,
    ageDistribution: null,
    genderDistribution: null,
    activities: null,
    facility: null
  });
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Load analytics data
  React.useEffect(() => {
    const loadAnalyticsData = async () => {
      try {
        setLoading(true);
        
        // Load data in parallel for better performance
        const [dashboardData, ageData, genderData] = await Promise.all([
          analyticsService.getDashboardData(),
          analyticsService.getAgeDistribution(),
          analyticsService.getGenderDistribution()
        ]);
        
        setAnalyticsData({
          kpis: dashboardData.kpis,
          demographics: dashboardData.demographics,
          ageDistribution: ageData,
          genderDistribution: genderData,
          activities: dashboardData.activities,
          facility: dashboardData.facility
        });
      } catch (error) {
        console.error('Failed to load analytics data:', error);
        // Keep default values if API fails
      } finally {
        setLoading(false);
      }
    };

    loadAnalyticsData();
  }, []);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleLogout = () => {
    // Clear any stored authentication data here if needed
    // localStorage.removeItem('authToken'); // Example
    navigate('/login');
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDropdownOpen && !event.target.closest('.profile-section')) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  return (
    <div className="system-app">
      {/* System Header */}
      <header className="system-header">
        <div className="header-left">
          <div className="system-logo">
            <img src="/BJMPRO-CAR.png" alt="BJMP CAR Logo" className="system-logo-img" />
            <div className="system-title">
              <h1>BJMP Management System123</h1>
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
            <div className="profile-icon" onClick={toggleDropdown}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="currentColor"/>
                <path d="M12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16 14 12 14Z" fill="currentColor"/>
              </svg>
            </div>
            {isDropdownOpen && (
              <div className="profile-dropdown">
                <div className="dropdown-header">
                  <div className="user-info">
                    <div className="user-name">Administrator</div>
                    <div className="user-role">System Admin</div>
                  </div>
                </div>
                <div className="dropdown-divider"></div>
                <button className="dropdown-item" onClick={handleLogout}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline points="16,17 21,12 16,7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Logout
                </button>
              </div>
            )}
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
                <button type="button" className="sidebar-link active">
                  <svg className="sidebar-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 12L5 10M5 10L12 3L19 10M5 10V20C5 20.5523 5.44772 21 6 21H9M19 10L21 12M19 10V20C19 20.5523 18.5523 21 18 21H15M9 21C9.55228 21 10 20.5523 10 20V16C10 15.4477 10.4477 15 11 15H13C13.5523 15 14 15.4477 14 16V20C14 20.5523 14.4477 21 15 21M9 21H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Dashboard
                </button>
              </li>
              <li className="sidebar-item">
                <button type="button" className="sidebar-link" onClick={() => navigate('/jbr-wizard')}>
                  <svg className="sidebar-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M16 4H18C18.5304 4 19.0391 4.21071 19.4142 4.58579C19.7893 4.96086 20 5.46957 20 6V20C20 20.5304 19.7893 21.0391 19.4142 21.4142C19.0391 21.7893 18.5304 22 18 22H6C5.46957 22 4.96086 21.7893 4.58579 21.4142C4.21071 21.0391 4 20.5304 4 20V6C4 5.46957 4.21071 4.96086 4.58579 4.58579C4.96086 4.21071 5.46957 4 6 4H8M16 4C16 2.89543 15.1046 2 14 2H10C8.89543 2 8 2.89543 8 4M16 4C16 5.10457 15.1046 6 14 6H10C8.89543 6 8 5.10457 8 4M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Booking Reports
                </button>
              </li>
              <li className="sidebar-item">
                <button type="button" className="sidebar-link" onClick={() => navigate('/pdl-health-wizard')}>
                  <svg className="sidebar-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2V22M17 7H7M17 17H7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                  </svg>
                  Health Records
                </button>
              </li>
            </ul>
          </div>
          
          <div className="sidebar-section">
            <div className="sidebar-title">Search & Reports</div>
            <ul className="sidebar-menu">
              <li className="sidebar-item">
                <button type="button" className="sidebar-link" onClick={() => navigate('/jail-booking-report-search')}>
                  <svg className="sidebar-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                    <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Search Bookings
                </button>
              </li>
              <li className="sidebar-item">
                <button type="button" className="sidebar-link" onClick={() => navigate('/pdl-health-record-search')}>
                  <svg className="sidebar-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="11.5" cy="14.5" r="2.5" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M13.3 16.3L15 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  Search Health Records
                </button>
              </li>
            </ul>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-title">Administration</div>
            <ul className="sidebar-menu">
              <li className="sidebar-item">
                <button type="button" className="sidebar-link">
                  <svg className="sidebar-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                    <path d="M23 21V19C23 18.1645 22.7155 17.3541 22.2094 16.7007C21.7033 16.0473 20.9941 15.5899 20.2 15.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 18.9972 6.11683 18.9972 7.005C18.9972 7.89317 18.7122 8.75608 18.1676 9.45768C17.623 10.1593 16.8604 10.6597 16 10.88" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  User Management
                </button>
              </li>
              <li className="sidebar-item">
                <button type="button" className="sidebar-link">
                  <svg className="sidebar-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                    <path d="M19.4 15C19.2669 15.3016 19.2272 15.6362 19.286 15.9606C19.3448 16.285 19.4995 16.5842 19.73 16.82L19.79 16.88C19.976 17.0657 20.1235 17.2863 20.2241 17.5291C20.3248 17.7719 20.3766 18.0322 20.3766 18.295C20.3766 18.5578 20.3248 18.8181 20.2241 19.0609C20.1235 19.3037 19.976 19.5243 19.79 19.71C19.6043 19.896 19.3837 20.0435 19.1409 20.1441C18.8981 20.2448 18.6378 20.2966 18.375 20.2966C18.1122 20.2966 17.8519 20.2448 17.6091 20.1441C17.3663 20.0435 17.1457 19.896 16.96 19.71L16.9 19.65C16.6642 19.4195 16.365 19.2648 16.0406 19.206C15.7162 19.1472 15.3816 19.1869 15.08 19.32C14.7842 19.4468 14.532 19.6572 14.3543 19.9255C14.1766 20.1938 14.0813 20.5082 14.08 20.83V21C14.08 21.5304 13.8693 22.0391 13.4942 22.4142C13.1191 22.7893 12.6104 23 12.08 23C11.5496 23 11.0409 22.7893 10.6658 22.4142C10.2907 22.0391 10.08 21.5304 10.08 21V20.91C10.0723 20.579 9.96512 20.2583 9.77251 19.9887C9.5799 19.7191 9.31074 19.5143 9 19.4C8.69838 19.2669 8.36381 19.2272 8.03941 19.286C7.71502 19.3448 7.41568 19.4995 7.18 19.73L7.12 19.79C6.93425 19.976 6.71368 20.1235 6.47088 20.2241C6.22808 20.3248 5.96783 20.3766 5.705 20.3766C5.44217 20.3766 5.18192 20.3248 4.93912 20.2241C4.69632 20.1235 4.47575 19.976 4.29 19.79C4.10405 19.6043 3.95653 19.3837 3.85588 19.1409C3.75523 18.8981 3.70343 18.6378 3.70343 18.375C3.70343 18.1122 3.75523 17.8519 3.85588 17.6091C3.95653 17.3663 4.10405 17.1457 4.29 16.96L4.35 16.9C4.58054 16.6642 4.73519 16.365 4.794 16.0406C4.85282 15.7162 4.81312 15.3816 4.68 15.08C4.55324 14.7842 4.34276 14.532 4.07447 14.3543C3.80618 14.1766 3.49179 14.0813 3.17 14.08H3C2.46957 14.08 1.96086 13.8693 1.58579 13.4942C1.21071 13.1191 1 12.6104 1 12.08C1 11.5496 1.21071 11.0409 1.58579 10.6658C1.96086 10.2907 2.46957 10.08 3 10.08H3.09C3.42099 10.0723 3.74171 9.96512 4.01131 9.77251C4.28091 9.5799 4.48571 9.31074 4.6 9C4.73312 8.69838 4.77282 8.36381 4.714 8.03941C4.65519 7.71502 4.50054 7.41568 4.27 7.18L4.21 7.12C4.02405 6.93425 3.87653 6.71368 3.77588 6.47088C3.67523 6.22808 3.62343 5.96783 3.62343 5.705C3.62343 5.44217 3.67523 5.18192 3.77588 4.93912C3.87653 4.69632 4.02405 4.47575 4.21 4.29C4.39575 4.10405 4.61632 3.95653 4.85912 3.85588C5.10192 3.75523 5.36217 3.70343 5.625 3.70343C5.88783 3.70343 6.14808 3.75523 6.39088 3.85588C6.63368 3.95653 6.85425 4.10405 7.04 4.29L7.1 4.35C7.33568 4.58054 7.63502 4.73519 7.95941 4.794C8.28381 4.85282 8.61838 4.81312 8.92 4.68H9C9.29577 4.55324 9.54802 4.34276 9.72569 4.07447C9.90337 3.80618 9.99872 3.49179 10 3.17V3C10 2.46957 10.2107 1.96086 10.5858 1.58579C10.9609 1.21071 11.4696 1 12 1C12.5304 1 13.0391 1.21071 13.4142 1.58579C13.7893 1.96086 14 2.46957 14 3V3.09C14.0013 3.41179 14.0966 3.72618 14.2743 3.99447C14.452 4.26276 14.7042 4.47324 15 4.6C15.3016 4.73312 15.6362 4.77282 15.9606 4.714C16.285 4.65519 16.5843 4.50054 16.82 4.27L16.88 4.21C17.0657 4.02405 17.2863 3.87653 17.5291 3.77588C17.7719 3.67523 18.0322 3.62343 18.295 3.62343C18.5578 3.62343 18.8181 3.67523 19.0609 3.77588C19.3037 3.87653 19.5243 4.02405 19.71 4.21C19.896 4.39575 20.0435 4.61632 20.1441 4.85912C20.2448 5.10192 20.2966 5.36217 20.2966 5.625C20.2966 5.88783 20.2448 6.14808 20.1441 6.39088C20.0435 6.63368 19.896 6.85425 19.71 7.04L19.65 7.1C19.4195 7.33568 19.2648 7.63502 19.206 7.95941C19.1472 8.28381 19.1869 8.61838 19.32 8.92V9C19.4468 9.29577 19.6572 9.54802 19.9255 9.72569C20.1938 9.90337 20.5082 9.99872 20.83 10H21C21.5304 10 22.0391 10.2107 22.4142 10.5858C22.7893 10.9609 23 11.4696 23 12C23 12.5304 22.7893 13.0391 22.4142 13.4142C22.0391 13.7893 21.5304 14 21 14H20.91C20.5882 14.0013 20.2738 14.0966 20.0055 14.2743C19.7372 14.452 19.5268 14.7042 19.4 15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  System Settings
                </button>
              </li>
            </ul>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="main-content">
          <div className="content-header">
            <div className="header-content">
              <div className="header-text">
                <h1 className="page-title">Analytics Dashboard</h1>
                <p className="page-subtitle">Comprehensive Jail Management Analytics & Insights</p>
              </div>
              <div className="header-controls">
                <select className="date-filter">
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                  <option>Last 90 days</option>
                  <option>Last year</option>
                </select>
                <button className="export-btn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 2.58579 20.4142C2.21071 20.0391 2 19.5304 2 19V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline points="7,10 12,15 17,10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Export
                </button>
              </div>
            </div>
          </div>

          {/* Key Performance Indicators */}
          <div className="kpi-grid">
            <div className="kpi-card primary">
              <div className="kpi-header">
                <div className="kpi-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                    <path d="M23 21V19C23 18.1645 22.7155 17.3541 22.2094 16.7007C21.7033 16.0473 20.9941 15.5899 20.2 15.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <div className="kpi-trend">
                  <span className={`trend-value ${analyticsData.kpis?.totalPopulation?.trendDirection || 'neutral'}`}>
                    {analyticsData.kpis?.totalPopulation?.trend >= 0 ? '+' : ''}{analyticsData.kpis?.totalPopulation?.trend || 0}%
                  </span>
                </div>
              </div>
              <div className="kpi-content">
                <div className="kpi-value">{loading ? '...' : (analyticsData.kpis?.totalPopulation?.value || 0)}</div>
                <div className="kpi-label">Total Population</div>
                <div className="kpi-sublabel">Current inmates in facility</div>
              </div>
              <div className="kpi-chart">
                <div className="mini-chart">
                  <div className="chart-line" style={{background: 'linear-gradient(90deg, rgba(59,130,246,0.3) 0%, rgba(59,130,246,1) 100%)'}}></div>
                </div>
              </div>
            </div>

            <div className="kpi-card secondary">
              <div className="kpi-header">
                <div className="kpi-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2V22M17 7H7M17 17H7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                  </svg>
                </div>
                <div className="kpi-trend">
                  <span className={`trend-value ${analyticsData.kpis?.healthRecords?.trendDirection || 'neutral'}`}>
                    {analyticsData.kpis?.healthRecords?.trend >= 0 ? '+' : ''}{analyticsData.kpis?.healthRecords?.trend || 0}%
                  </span>
                </div>
              </div>
              <div className="kpi-content">
                <div className="kpi-value">{loading ? '...' : (analyticsData.kpis?.healthRecords?.value || 0)}</div>
                <div className="kpi-label">Health Records</div>
                <div className="kpi-sublabel">Medical assessments completed</div>
              </div>
              <div className="kpi-chart">
                <div className="mini-chart">
                  <div className="chart-line" style={{background: 'linear-gradient(90deg, rgba(16,185,129,0.3) 0%, rgba(16,185,129,1) 100%)'}}></div>
                </div>
              </div>
            </div>

            <div className="kpi-card tertiary">
              <div className="kpi-header">
                <div className="kpi-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                    <circle cx="12" cy="12" r="3" fill="currentColor"/>
                  </svg>
                </div>
                <div className="kpi-trend">
                  <span className={`trend-value ${analyticsData.kpis?.capacityUtilization?.trendDirection || 'neutral'}`}>
                    {analyticsData.kpis?.capacityUtilization?.trend >= 0 ? '+' : ''}{analyticsData.kpis?.capacityUtilization?.trend || 0}%
                  </span>
                </div>
              </div>
              <div className="kpi-content">
                <div className="kpi-value">{loading ? '...' : (analyticsData.kpis?.capacityUtilization?.value || 0)}%</div>
                <div className="kpi-label">Capacity Utilization</div>
                <div className="kpi-sublabel">
                  {analyticsData.kpis?.capacityUtilization?.current || 0} of {analyticsData.kpis?.capacityUtilization?.total || 850} total capacity
                </div>
              </div>
              <div className="kpi-chart">
                <div className="capacity-indicator">
                  <div className="capacity-fill" style={{width: `${analyticsData.kpis?.capacityUtilization?.value || 0}%`}}></div>
                </div>
              </div>
            </div>

            <div className="kpi-card quaternary">
              <div className="kpi-header">
                <div className="kpi-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M16 4H18C18.5304 4 19.0391 4.21071 19.4142 4.58579C19.7893 4.96086 20 5.46957 20 6V20C20 20.5304 19.7893 21.0391 19.4142 21.4142C19.0391 21.7893 18.5304 22 18 22H6C5.46957 22 4.96086 21.7893 4.58579 21.4142C4.21071 21.0391 4 20.5304 4 20V6C4 5.46957 4.21071 4.96086 4.58579 4.58579C4.96086 4.21071 5.46957 4 6 4H8M16 4C16 2.89543 15.1046 2 14 2H10C8.89543 2 8 2.89543 8 4M16 4C16 5.10457 15.1046 6 14 6H10C8.89543 6 8 5.10457 8 4M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <div className="kpi-trend">
                  <span className={`trend-value ${analyticsData.kpis?.dailyBookings?.trendDirection || 'neutral'}`}>
                    {analyticsData.kpis?.dailyBookings?.trend >= 0 ? '+' : ''}{analyticsData.kpis?.dailyBookings?.trend || 0}%
                  </span>
                </div>
              </div>
              <div className="kpi-content">
                <div className="kpi-value">{loading ? '...' : (analyticsData.kpis?.dailyBookings?.value || 0)}</div>
                <div className="kpi-label">Daily Bookings</div>
                <div className="kpi-sublabel">New admissions today</div>
              </div>
              <div className="kpi-chart">
                <div className="mini-chart">
                  <div className="chart-line" style={{background: 'linear-gradient(90deg, rgba(245,158,11,0.3) 0%, rgba(245,158,11,1) 100%)'}}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Analytics Dashboard Grid */}
          <div className="analytics-grid">
            {/* Population Trends Chart */}
            <div className="analytics-card large-chart">
              <div className="card-header">
                <div className="header-left">
                  <h3>Population Trends</h3>
                  <p className="chart-subtitle">Inmate population over time with projections</p>
                </div>
                <div className="header-right">
                  <div className="chart-controls">
                    <button className="chart-period active">7D</button>
                    <button className="chart-period">30D</button>
                    <button className="chart-period">90D</button>
                    <button className="chart-period">1Y</button>
                  </div>
                  <button className="chart-action">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="12" cy="12" r="1" stroke="currentColor" strokeWidth="2"/>
                      <circle cx="19" cy="12" r="1" stroke="currentColor" strokeWidth="2"/>
                      <circle cx="5" cy="12" r="1" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                  </button>
                </div>
              </div>
              <div className="chart-container large">
                <div className="trend-chart">
                  <div className="chart-grid">
                    <div className="grid-line" style={{bottom: '0%'}}><span>600</span></div>
                    <div className="grid-line" style={{bottom: '25%'}}><span>650</span></div>
                    <div className="grid-line" style={{bottom: '50%'}}><span>700</span></div>
                    <div className="grid-line" style={{bottom: '75%'}}><span>750</span></div>
                    <div className="grid-line" style={{bottom: '100%'}}><span>800</span></div>
                  </div>
                  <svg className="trend-line" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <path d="M0,60 L15,55 L30,50 L45,45 L60,40 L75,35 L90,30 L100,25" 
                          stroke="#3b82f6" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
                    <path d="M0,60 L15,55 L30,50 L45,45 L60,40 L75,35 L90,30 L100,25 L100,100 L0,100 Z" 
                          fill="url(#trendGradient)" opacity="0.3"/>
                    <defs>
                      <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6"/>
                        <stop offset="100%" stopColor="transparent"/>
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="chart-points">
                    <div className="chart-point" style={{left: '0%', bottom: '60%'}} data-value="640"></div>
                    <div className="chart-point" style={{left: '15%', bottom: '55%'}} data-value="660"></div>
                    <div className="chart-point" style={{left: '30%', bottom: '50%'}} data-value="680"></div>
                    <div className="chart-point" style={{left: '45%', bottom: '45%'}} data-value="700"></div>
                    <div className="chart-point active" style={{left: '60%', bottom: '40%'}} data-value="722"></div>
                    <div className="chart-point projected" style={{left: '75%', bottom: '35%'}} data-value="740"></div>
                    <div className="chart-point projected" style={{left: '90%', bottom: '30%'}} data-value="760"></div>
                  </div>
                </div>
                <div className="chart-legend horizontal">
                  <div className="legend-item">
                    <span className="legend-dot actual"></span>
                    <span>Actual</span>
                  </div>
                  <div className="legend-item">
                    <span className="legend-dot projected"></span>
                    <span>Projected</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Age Demographics */}
            <div className="analytics-card medium-chart">
              <div className="card-header">
                <h3>Age Distribution</h3>
                <p className="chart-subtitle">Inmate age demographics</p>
              </div>
              <div className="chart-container medium">
                <div className="demographics-chart">
                  <div className="age-distribution">
                    <div className="age-bars">
                      {analyticsData.ageDistribution?.ageGroups?.map((ageGroup) => (
                        <div key={ageGroup.label} className="age-bar">
                          <div className="bar-info">
                            <span className="age-label">{ageGroup.label}</span>
                            <span className="age-value">{ageGroup.count}</span>
                          </div>
                          <div className="bar-container">
                            <div 
                              className={`bar-fill age-${ageGroup.label.replace('+', '-plus')}`} 
                              style={{width: `${ageGroup.width}%`}}
                            ></div>
                          </div>
                          <span className="bar-percentage">{ageGroup.percentage}%</span>
                        </div>
                      )) || (
                        // Fallback content when data is loading or unavailable
                        <>
                          <div className="age-bar">
                            <div className="bar-info">
                              <span className="age-label">18-25</span>
                              <span className="age-value">185</span>
                            </div>
                            <div className="bar-container">
                              <div className="bar-fill age-18-25" style={{width: '74%'}}></div>
                            </div>
                            <span className="bar-percentage">25.6%</span>
                          </div>
                          <div className="age-bar">
                            <div className="bar-info">
                              <span className="age-label">26-35</span>
                              <span className="age-value">230</span>
                            </div>
                            <div className="bar-container">
                              <div className="bar-fill age-26-35" style={{width: '92%'}}></div>
                            </div>
                            <span className="bar-percentage">31.9%</span>
                          </div>
                          <div className="age-bar">
                            <div className="bar-info">
                              <span className="age-label">36-45</span>
                              <span className="age-value">158</span>
                            </div>
                            <div className="bar-container">
                              <div className="bar-fill age-36-45" style={{width: '63%'}}></div>
                            </div>
                            <span className="bar-percentage">21.9%</span>
                          </div>
                          <div className="age-bar">
                            <div className="bar-info">
                              <span className="age-label">46+</span>
                              <span className="age-value">149</span>
                            </div>
                            <div className="bar-container">
                              <div className="bar-fill age-46-plus" style={{width: '60%'}}></div>
                            </div>
                            <span className="bar-percentage">20.6%</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Gender Demographics */}
            <div className="analytics-card medium-chart">
              <div className="card-header">
                <h3>Gender Distribution</h3>
                <p className="chart-subtitle">Male vs Female breakdown</p>
              </div>
              <div className="chart-container medium">
                <div className="demographics-chart">
                  <div className="gender-distribution">
                    <div className="gender-visual">
                      <div className="gender-arc">
                        <div 
                          className="arc-segment male" 
                          style={{'--percentage': analyticsData.genderDistribution?.distribution?.male?.percentage || 78}}
                        >
                          <div className="arc-label">
                            <span className="gender-count">
                              {analyticsData.genderDistribution?.distribution?.male?.count || 563}
                            </span>
                            <span className="gender-type">Male</span>
                            <span className="gender-percent">
                              {analyticsData.genderDistribution?.distribution?.male?.percentage || 78}%
                            </span>
                          </div>
                        </div>
                        <div 
                          className="arc-segment female" 
                          style={{'--percentage': analyticsData.genderDistribution?.distribution?.female?.percentage || 22}}
                        >
                          <div className="arc-label">
                            <span className="gender-count">
                              {analyticsData.genderDistribution?.distribution?.female?.count || 159}
                            </span>
                            <span className="gender-type">Female</span>
                            <span className="gender-percent">
                              {analyticsData.genderDistribution?.distribution?.female?.percentage || 22}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="gender-stats">
                      <div className="stat-item">
                        <span className="stat-label">Total Male</span>
                        <span className="stat-value male">
                          {analyticsData.genderDistribution?.distribution?.male?.count || 563}
                        </span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-label">Total Female</span>
                        <span className="stat-value female">
                          {analyticsData.genderDistribution?.distribution?.female?.count || 159}
                        </span>
                      </div>
                      <div className="stat-item">
                        <span className="stat-label">Total Inmates</span>
                        <span className="stat-value total">
                          {analyticsData.genderDistribution?.total || 722}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* System Activity Timeline */}
            <div className="analytics-card activity-timeline">
              <div className="card-header">
                <h3>System Activity</h3>
                <p className="chart-subtitle">Real-time operations monitoring</p>
                <button className="auto-refresh">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M23 4V10H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M20.49 15C19.9828 16.8412 18.8504 18.4205 17.3214 19.4721C15.7923 20.5237 13.9730 20.9762 12.1654 20.7513C10.3578 20.5264 8.6902 19.6394 7.46249 18.2417C6.23477 16.8441 5.53693 15.0296 5.49075 13.1411C5.44457 11.2525 6.05282 9.40588 7.21431 7.94374C8.3758 6.48159 10.0026 5.49492 11.7913 5.15195C13.5801 4.80898 15.4221 5.12842 17.0166 6.05711C18.6112 6.98581 19.8505 8.46225 20.49 10.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Auto-refresh
                </button>
              </div>
              <div className="timeline-container">
                <div className="timeline-items">
                  <div className="timeline-item priority-high">
                    <div className="timeline-marker"></div>
                    <div className="timeline-content">
                      <div className="activity-header">
                        <span className="activity-type">New Booking</span>
                        <span className="activity-time">5 min ago</span>
                      </div>
                      <div className="activity-description">John Doe - Case #2024-0156</div>
                      <div className="activity-details">Charge: Theft • Location: Block A</div>
                    </div>
                  </div>
                  <div className="timeline-item priority-medium">
                    <div className="timeline-marker"></div>
                    <div className="timeline-content">
                      <div className="activity-header">
                        <span className="activity-type">Health Update</span>
                        <span className="activity-time">12 min ago</span>
                      </div>
                      <div className="activity-description">Medical examination completed</div>
                      <div className="activity-details">Patient: Jane Smith • Status: Cleared</div>
                    </div>
                  </div>
                  <div className="timeline-item priority-low">
                    <div className="timeline-marker"></div>
                    <div className="timeline-content">
                      <div className="activity-header">
                        <span className="activity-type">Release</span>
                        <span className="activity-time">25 min ago</span>
                      </div>
                      <div className="activity-description">Inmate released</div>
                      <div className="activity-details">Case #2024-0142 • Duration: 30 days</div>
                    </div>
                  </div>
                  <div className="timeline-item priority-low">
                    <div className="timeline-marker"></div>
                    <div className="timeline-content">
                      <div className="activity-header">
                        <span className="activity-type">System Access</span>
                        <span className="activity-time">1 hour ago</span>
                      </div>
                      <div className="activity-description">Officer Martinez logged in</div>
                      <div className="activity-details">Session: Active • Location: Station 3</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Facility Analytics */}
            <div className="analytics-card facility-status">
              <div className="card-header">
                <h3>Facility Analytics</h3>
                <p className="chart-subtitle">Capacity and resource utilization</p>
              </div>
              <div className="facility-metrics">
                <div className="capacity-overview">
                  <div className="capacity-visual">
                    <div className="facility-layout">
                      <div className="block male-block">
                        <div className="block-header">
                          <span className="block-name">Male Block</span>
                          <span className="block-capacity">563/650</span>
                        </div>
                        <div className="capacity-meter">
                          <div className="meter-fill male" style={{height: '86.6%'}}>
                            <span className="meter-label">86.6%</span>
                          </div>
                        </div>
                      </div>
                      <div className="block female-block">
                        <div className="block-header">
                          <span className="block-name">Female Block</span>
                          <span className="block-capacity">159/200</span>
                        </div>
                        <div className="capacity-meter">
                          <div className="meter-fill female" style={{height: '79.5%'}}>
                            <span className="meter-label">79.5%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="facility-stats">
                  <div className="stat-row">
                    <span className="stat-label">Total Capacity</span>
                    <span className="stat-value">850</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">Available Beds</span>
                    <span className="stat-value highlight">128</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">Utilization Rate</span>
                    <span className="stat-value warning">84.9%</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">Critical Threshold</span>
                    <span className="stat-value">90%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Analytics Actions */}
            <div className="analytics-card quick-actions">
              <div className="card-header">
                <h3>Quick Actions</h3>
                <p className="chart-subtitle">Rapid access to key functions</p>
              </div>
              <div className="actions-grid">
                <button className="action-card primary" onClick={() => navigate('/jbr-wizard')}>
                  <div className="action-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div className="action-content">
                    <span className="action-title">New Booking</span>
                    <span className="action-subtitle">Add inmate record</span>
                  </div>
                </button>
                <button className="action-card secondary" onClick={() => navigate('/pdl-health-wizard')}>
                  <div className="action-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 2V22M17 7H7M17 17H7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <div className="action-content">
                    <span className="action-title">Health Record</span>
                    <span className="action-subtitle">Medical assessment</span>
                  </div>
                </button>
                <button className="action-card tertiary" onClick={() => navigate('/jail-booking-report-search')}>
                  <div className="action-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                      <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div className="action-content">
                    <span className="action-title">Search Records</span>
                    <span className="action-subtitle">Find inmate data</span>
                  </div>
                </button>
                <button className="action-card quaternary">
                  <div className="action-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div className="action-content">
                    <span className="action-title">Generate Report</span>
                    <span className="action-subtitle">Export analytics</span>
                  </div>
                </button>
              </div>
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
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<FrontPage />} />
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
