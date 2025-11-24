import React from 'react';
import ReactDOM from 'react-dom';
import { useNavigate } from 'react-router-dom';
import styles from '../css-isolated/sa_homepage.module.css';
import SaAdduser from './sa_adduser';
import SaResetUserPassword from './sa_edituser'; // Updated import path
import SaAddCell from './sa_add_cell';
import SaEditCell from './sa_edit_cell';
import SaAuditLogin from './sa_auditlogin';

function SaHomepage() {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = React.useState(new Date());
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);
  const [currentView, setCurrentView] = React.useState('overview'); // State to manage current view
  const [showSuccessModal, setShowSuccessModal] = React.useState(false);
  const [showErrorModal, setShowErrorModal] = React.useState(false);
  const [successMessage, setSuccessMessage] = React.useState('');
  const [errorModalMessage, setErrorModalMessage] = React.useState('');
  const [showCellSuccessModal, setShowCellSuccessModal] = React.useState(false);
  const [showCellErrorModal, setShowCellErrorModal] = React.useState(false);
  const [cellSuccessMessage, setCellSuccessMessage] = React.useState('');
  const [cellErrorMessage, setCellErrorMessage] = React.useState('');

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login-admin');
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDropdownOpen && !event.target.closest(`.${styles.profileSection}`)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isDropdownOpen]);

  return (
    <div className={styles.systemApp}>
      {/* System Header */}
      <header className={styles.systemHeader}>
        <div className={styles.headerLeft}>
          <div className={styles.systemLogo}>
            <img src="/BJMPRO-CAR.png" alt="BJMP Logo" className={styles.systemLogoImg} />
            <div className={styles.systemTitle}>
              <h1>BJMP Management System</h1>
              <p>Bureau of Jail Management and Penology - System Admin</p>
            </div>
          </div>
        </div>

        <div className={styles.headerRight}>
          <div className={styles.systemInfo}>
            <div className={styles.systemTime}>
              {currentTime.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: true
              })}
            </div>
            <div className={styles.systemUser}>System Admin Portal</div>
          </div>

          <div className={styles.profileSection}>
            <div className={styles.profileIcon} onClick={toggleDropdown}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            
            {isDropdownOpen && (
              <div className={styles.profileDropdown}>
                <div className={styles.dropdownHeader}>
                  <div className={styles.userInfo}>
                    <div className={styles.userName}>System Administrator</div>
                    <div className={styles.userRole}>Admin</div>
                  </div>
                </div>
                <div className={styles.dropdownDivider}></div>
                <button className={styles.dropdownItem}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Profile Settings
                </button>
                <button className={styles.dropdownItem}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                    <path d="M12 1v6M12 17v6M4.22 4.22l4.24 4.24M15.54 15.54l4.24 4.24M1 12h6M17 12h6M4.22 19.78l4.24-4.24M15.54 8.46l4.24-4.24" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  System Settings
                </button>
                <button className={styles.dropdownItem} onClick={handleLogout}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline points="16,17 21,12 16,7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Dashboard Container */}
      <div className={styles.dashboardContainer}>
        {/* Sidebar */}
        <nav className={styles.sidebar}>
          <div className={styles.sidebarSection}>
            <div className={styles.sidebarTitle}>Dashboard</div>
            <ul className={styles.sidebarMenu}>
              <li className={styles.sidebarItem}>
                <button 
                  className={`${styles.sidebarLink} ${currentView === 'overview' ? styles.active : ''}`}
                  onClick={() => setCurrentView('overview')}
                >
                  <svg className={styles.sidebarIcon} width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <rect x="14" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <rect x="14" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <rect x="3" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Overview
                </button>
              </li>
              <li className={styles.sidebarItem}>
                <button 
                  className={`${styles.sidebarLink} ${currentView === 'analytics' ? styles.active : ''}`}
                  onClick={() => setCurrentView('analytics')}
                >
                  <svg className={styles.sidebarIcon} width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M3 3h7v9H3z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M14 3h7v5h-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M14 12h7v9h-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M3 16h7v5H3z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Analytics
                </button>
              </li>
            </ul>
          </div>

          <div className={styles.sidebarSection}>
            <div className={styles.sidebarTitle}>User Management</div>
            <ul className={styles.sidebarMenu}>
              <li className={styles.sidebarItem}>
                <button 
                  className={`${styles.sidebarLink} ${currentView === 'adduser' ? styles.active : ''}`}
                  onClick={() => setCurrentView('adduser')}
                >
                  <svg className={styles.sidebarIcon} width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Add Users
                </button>
              </li>
              <li className={styles.sidebarItem}>
                <button 
                  className={`${styles.sidebarLink} ${currentView === 'resetpassword' ? styles.active : ''}`}
                  onClick={() => setCurrentView('resetpassword')}
                >
                  <svg className={styles.sidebarIcon} width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Edit Users
                </button>
              </li>
            </ul>
          </div>

          <div className={styles.sidebarSection}>
            <div className={styles.sidebarTitle}>Cell Management</div>
            <ul className={styles.sidebarMenu}>
              <li className={styles.sidebarItem}>
                <button 
                  className={`${styles.sidebarLink} ${currentView === 'addcell' ? styles.active : ''}`}
                  onClick={() => setCurrentView('addcell')}
                >
                  <svg className={styles.sidebarIcon} width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="12" y1="8" x2="12" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="8" y1="12" x2="16" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Add Cell
                </button>
              </li>
              <li className={styles.sidebarItem}>
                <button 
                  className={`${styles.sidebarLink} ${currentView === 'editcell' ? styles.active : ''}`}
                  onClick={() => setCurrentView('editcell')}
                >
                  <svg className={styles.sidebarIcon} width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Edit Cell
                </button>
              </li>
            </ul>
          </div>

          <div className={styles.sidebarSection}>
            <div className={styles.sidebarTitle}>Security & Audit</div>
            <ul className={styles.sidebarMenu}>
              <li className={styles.sidebarItem}>
                <button 
                  className={`${styles.sidebarLink} ${currentView === 'auditlogs' ? styles.active : ''}`}
                  onClick={() => setCurrentView('auditlogs')}
                >
                  <svg className={styles.sidebarIcon} width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M21 12c.552 0 1-.448 1-1V5c0-.552-.448-1-1-1H3c-.552 0-1 .448-1 1v6c0 .552.448 1 1 1h18z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M12 12v7a1 1 0 01-1 1H5a1 1 0 01-1-1v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Audit Logs
                </button>
              </li>
              
              <li className={styles.sidebarItem}>
                <button className={styles.sidebarLink}>
                  <svg className={styles.sidebarIcon} width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="12" cy="16" r="1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Security Settings
                </button>
              </li>
            </ul>
          </div>
        </nav>

        {/* Main Content */}
        <main className={styles.mainContent}>
          {/* Content Header */}
          <div className={styles.contentHeader}>
            <div className={styles.headerContent}>
              <div className={styles.headerText}>
                <h1 className={styles.pageTitle}>
                  {currentView === 'overview' && 'System Admin Dashboard'}
                  {currentView === 'adduser' && 'User Management'}
                  {currentView === 'resetpassword' && 'Edit Users'}
                  {currentView === 'addcell' && 'Add Cell'}
                  {currentView === 'editcell' && 'Edit Cell'}
                  {currentView === 'analytics' && 'Analytics'}
                  {currentView === 'auditlogs' && 'Audit Logs'}
                </h1>
                <p className={styles.pageSubtitle}>
                  {currentView === 'overview' && 'System administration and management overview'}
                  {currentView === 'adduser' && 'Add and manage system users'}
                  {currentView === 'resetpassword' && 'Edit and manage user accounts'}
                  {currentView === 'addcell' && 'Add new cells to the facility'}
                  {currentView === 'editcell' && 'Edit existing cell information'}
                  {currentView === 'analytics' && 'System analytics and reporting'}
                  {currentView === 'auditlogs' && 'Track and monitor user login activity'}
                </p>
              </div>
            </div>
          </div>

          {/* Dynamic Content Area */}
          <div className={styles.contentArea}>
            {currentView === 'overview' && (
              <div className={styles.overviewContent}>
                <p style={{ color: '#94a3b8', textAlign: 'center', padding: '2rem' }}>
                  Dashboard overview content will be displayed here.
                </p>
              </div>
            )}
            
            {currentView === 'adduser' && (
              <SaAdduser 
                onSuccess={(message) => {
                  setSuccessMessage(message);
                  setShowSuccessModal(true);
                }}
                onError={(message) => {
                  setErrorModalMessage(message);
                  setShowErrorModal(true);
                }}
              />
            )}
            
            {currentView === 'resetpassword' && (
              <SaResetUserPassword />
            )}
            
            {currentView === 'addcell' && (
              <SaAddCell 
                onSuccess={(message) => {
                  setCellSuccessMessage(message);
                  setShowCellSuccessModal(true);
                }}
                onError={(message) => {
                  setCellErrorMessage(message);
                  setShowCellErrorModal(true);
                }}
              />
            )}
            
            {currentView === 'editcell' && (
              <SaEditCell />
            )}
            
            {currentView === 'analytics' && (
              <div className={styles.analyticsContent}>
                <p style={{ color: '#94a3b8', textAlign: 'center', padding: '2rem' }}>
                  Analytics content will be displayed here.
                </p>
              </div>
            )}
            
            {currentView === 'auditlogs' && (
              <SaAuditLogin />
            )}
          </div>
        </main>
      </div>

      {/* Success Modal */}
      {showSuccessModal && ReactDOM.createPortal(
        <div className={styles.modalOverlay} onClick={() => setShowSuccessModal(false)}>
          <div className={styles.successModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.successIcon}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                <path d="M8 12L11 15L16 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h3>User Created Successfully!</h3>
            <p>{successMessage}</p>
            <button className={styles.successBtn} onClick={() => setShowSuccessModal(false)}>
              OK
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* Error Modal */}
      {showErrorModal && ReactDOM.createPortal(
        <div className={styles.modalOverlay} onClick={() => setShowErrorModal(false)}>
          <div className={styles.errorModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.errorIcon}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                <path d="M12 8V12M12 16H12.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <h3>Error Creating User</h3>
            <p>{errorModalMessage}</p>
            <button className={styles.errorBtn} onClick={() => setShowErrorModal(false)}>
              Close
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* Cell Success Modal */}
      {showCellSuccessModal && ReactDOM.createPortal(
        <div className={styles.modalOverlay} onClick={() => setShowCellSuccessModal(false)}>
          <div className={styles.successModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.successIcon}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h3>Cell Added Successfully!</h3>
            <p>{cellSuccessMessage}</p>
            <button className={styles.successBtn} onClick={() => setShowCellSuccessModal(false)}>
              OK
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* Cell Error Modal */}
      {showCellErrorModal && ReactDOM.createPortal(
        <div className={styles.modalOverlay} onClick={() => setShowCellErrorModal(false)}>
          <div className={styles.errorModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.errorIcon}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                <line x1="15" y1="9" x2="9" y2="15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <line x1="9" y1="9" x2="15" y2="15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <h3>Error Adding Cell</h3>
            <p>{cellErrorMessage}</p>
            <button className={styles.errorBtn} onClick={() => setShowCellErrorModal(false)}>
              Close
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

export default SaHomepage;
