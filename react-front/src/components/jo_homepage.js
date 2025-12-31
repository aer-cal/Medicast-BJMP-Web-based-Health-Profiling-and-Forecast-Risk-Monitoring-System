import React from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '../css-isolated/jo_homepage.module.css';

function JoHomepage() {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = React.useState(new Date());
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);

  // Check authentication on mount
  React.useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/login-jailofficers', { replace: true });
      return;
    }
    try {
      JSON.parse(storedUser);
    } catch (error) {
      console.error('Error parsing user data:', error);
      navigate('/login-jailofficers', { replace: true });
    }
  }, [navigate]);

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
    // Clear all stored authentication data
    localStorage.removeItem('user');
    localStorage.clear();
    sessionStorage.clear();
    // Use replace to prevent back button navigation
    navigate('/login-jailofficers', { replace: true });
    // Force page reload to clear any cached state
    window.location.href = '/login-jailofficers';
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
    <div className={styles.systemApp}>
      {/* System Header */}
      <header className={styles.systemHeader}>
        <div className={styles.headerLeft}>
          <div className={styles.systemLogo}>
            <img src="/BJMPRO-CAR.png" alt="BJMP CAR Logo" className={styles.systemLogoImg} />
            <div className={styles.systemTitle}>
              <h1>MediCast: BJMP Health Monitoring System</h1>
              <p>Bureau of Jail Management and Penology</p>
            </div>
          </div>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.systemInfo}>
            <div className={styles.systemTime}>{currentTime.toLocaleTimeString()}</div>
            <div className={styles.systemUser}>Jail Officer</div>
          </div>
          <div className={`${styles.profileSection} profile-section`}>
            <div className={styles.profileIcon} onClick={toggleDropdown}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="currentColor"/>
                <path d="M12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16 14 12 14Z" fill="currentColor"/>
              </svg>
            </div>
            {isDropdownOpen && (
              <div className={styles.profileDropdown}>
                <div className={styles.dropdownHeader}>
                  <div className={styles.userInfo}>
                    <div className={styles.userName}>Jail Officer</div>
                    <div className={styles.userRole}>Officer</div>
                  </div>
                </div>
                <div className={styles.dropdownDivider}></div>
                <button className={styles.dropdownItem} onClick={handleLogout}>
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
      <div className={styles.dashboardContainer}>
        {/* Sidebar Navigation */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarSection}>
            <div className={styles.sidebarTitle}>Main Modules</div>
            <ul className={styles.sidebarMenu}>
              <li className={styles.sidebarItem}>
                <button type="button" className={`${styles.sidebarLink} ${styles.active}`}>
                  <svg className={styles.sidebarIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 12L5 10M5 10L12 3L19 10M5 10V20C5 20.5523 5.44772 21 6 21H9M19 10L21 12M19 10V20C19 20.5523 18.5523 21 18 21H15M9 21C9.55228 21 10 20.5523 10 20V16C10 15.4477 10.4477 15 11 15H13C13.5523 15 14 15.4477 14 16V20C14 20.5523 14.4477 21 15 21M9 21H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Dashboard
                </button>
              </li>
            </ul>
          </div>
          
          <div className={styles.sidebarSection}>
            <div className={styles.sidebarTitle}>Search & Reports</div>
            <ul className={styles.sidebarMenu}>
              <li className={styles.sidebarItem}>
                <button type="button" className={styles.sidebarLink} onClick={() => navigate('/jo-search-pdl')}>
                  <svg className={styles.sidebarIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="11.5" cy="14.5" r="2.5" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M13.3 16.3L15 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  Search PDL
                </button>
              </li>
              <li className={styles.sidebarItem}>
                <button type="button" className={styles.sidebarLink} onClick={() => navigate('/jo-pdl-cell')}>
                  <svg className={styles.sidebarIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M9 3V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M3 9H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M3 15H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  PDL Cell
                </button>
              </li>
            </ul>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className={styles.mainContent}>
          <div className={styles.contentHeader}>
            <div className={styles.headerContent}>
              <div className={styles.headerText}>
                <h1 className={styles.pageTitle}>Jail Officer Dashboard</h1>
                <p className={styles.pageSubtitle}>Jail Management Operations & Monitoring</p>
              </div>
              <div className={styles.headerControls}>
                <select className={styles.dateFilter}>
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                  <option>Last 90 days</option>
                  <option>Last year</option>
                </select>
                <button className={styles.exportBtn}>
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

          {/* Analytics Dashboard Grid - WITHOUT KPI CARDS */}
          <div className={styles.analyticsGrid}>
            {/* Age Demographics */}
            <div className={`${styles.analyticsCard} ${styles.mediumChart}`}>
              <div className={styles.cardHeader}>
                <h3>Age Distribution</h3>
                <p className={styles.chartSubtitle}>Inmate age demographics</p>
              </div>
              <div className={`${styles.chartContainer} ${styles.medium}`}>
                <div className={styles.demographicsChart}>
                  <div className={styles.ageDistribution}>
                    <div className={styles.ageBars}>
                      <div className={styles.ageBar}>
                        <div className={styles.barInfo}>
                          <span className={styles.ageLabel}>18-25</span>
                          <span className={styles.ageValue}>185</span>
                        </div>
                        <div className={styles.barContainer}>
                          <div className={`${styles.barFill} ${styles.age1825}`} style={{width: '74%'}}></div>
                        </div>
                        <span className={styles.barPercentage}>25.6%</span>
                      </div>
                      <div className={styles.ageBar}>
                        <div className={styles.barInfo}>
                          <span className={styles.ageLabel}>26-35</span>
                          <span className={styles.ageValue}>230</span>
                        </div>
                        <div className={styles.barContainer}>
                          <div className={`${styles.barFill} ${styles.age2635}`} style={{width: '92%'}}></div>
                        </div>
                        <span className={styles.barPercentage}>31.9%</span>
                      </div>
                      <div className={styles.ageBar}>
                        <div className={styles.barInfo}>
                          <span className={styles.ageLabel}>36-45</span>
                          <span className={styles.ageValue}>158</span>
                        </div>
                        <div className={styles.barContainer}>
                          <div className={`${styles.barFill} ${styles.age3645}`} style={{width: '63%'}}></div>
                        </div>
                        <span className={styles.barPercentage}>21.9%</span>
                      </div>
                      <div className={styles.ageBar}>
                        <div className={styles.barInfo}>
                          <span className={styles.ageLabel}>46+</span>
                          <span className={styles.ageValue}>149</span>
                        </div>
                        <div className={styles.barContainer}>
                          <div className={`${styles.barFill} ${styles.age46Plus}`} style={{width: '60%'}}></div>
                        </div>
                        <span className={styles.barPercentage}>20.6%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Gender Demographics */}
            <div className={`${styles.analyticsCard} ${styles.mediumChart}`}>
              <div className={styles.cardHeader}>
                <h3>Gender Distribution</h3>
                <p className={styles.chartSubtitle}>Male vs Female breakdown</p>
              </div>
              <div className={`${styles.chartContainer} ${styles.medium}`}>
                <div className={styles.demographicsChart}>
                  <div className={styles.genderDistribution}>
                    <div className={styles.genderVisual}>
                      <div className={styles.genderArc}>
                        <div 
                          className={`${styles.arcSegment} ${styles.male}`} 
                          style={{'--percentage': 78}}
                        >
                          <div className={styles.arcLabel}>
                            <span className={styles.genderCount}>563</span>
                            <span className={styles.genderType}>Male</span>
                            <span className={styles.genderPercent}>78%</span>
                          </div>
                        </div>
                        <div 
                          className={`${styles.arcSegment} ${styles.female}`} 
                          style={{'--percentage': 22}}
                        >
                          <div className={styles.arcLabel}>
                            <span className={styles.genderCount}>159</span>
                            <span className={styles.genderType}>Female</span>
                            <span className={styles.genderPercent}>22%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className={styles.genderStats}>
                      <div className={styles.statItem}>
                        <span className={styles.statLabel}>Total Male</span>
                        <span className={`${styles.statValue} ${styles.male}`}>563</span>
                      </div>
                      <div className={styles.statItem}>
                        <span className={styles.statLabel}>Total Female</span>
                        <span className={`${styles.statValue} ${styles.female}`}>159</span>
                      </div>
                      <div className={styles.statItem}>
                        <span className={styles.statLabel}>Total Inmates</span>
                        <span className={`${styles.statValue} ${styles.total}`}>722</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* System Activity Timeline */}
            <div className={`${styles.analyticsCard} ${styles.activityTimeline}`}>
              <div className={styles.cardHeader}>
                <h3>System Activity</h3>
                <p className={styles.chartSubtitle}>Real-time operations monitoring</p>
                <button className={styles.autoRefresh}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M23 4V10H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M20.49 15C19.9828 16.8412 18.8504 18.4205 17.3214 19.4721C15.7923 20.5237 13.9730 20.9762 12.1654 20.7513C10.3578 20.5264 8.6902 19.6394 7.46249 18.2417C6.23477 16.8441 5.53693 15.0296 5.49075 13.1411C5.44457 11.2525 6.05282 9.40588 7.21431 7.94374C8.3758 6.48159 10.0026 5.49492 11.7913 5.15195C13.5801 4.80898 15.4221 5.12842 17.0166 6.05711C18.6112 6.98581 19.8505 8.46225 20.49 10.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Auto-refresh
                </button>
              </div>
              <div className={styles.timelineContainer}>
                <div className={styles.timelineItems}>
                  <div className={`${styles.timelineItem} ${styles.priorityHigh}`}>
                    <div className={styles.timelineMarker}></div>
                    <div className={styles.timelineContent}>
                      <div className={styles.activityHeader}>
                        <span className={styles.activityType}>New Booking</span>
                        <span className={styles.activityTime}>5 min ago</span>
                      </div>
                      <div className={styles.activityDescription}>John Doe - Case #2024-0156</div>
                      <div className={styles.activityDetails}>Charge: Theft • Location: Block A</div>
                    </div>
                  </div>
                  <div className={`${styles.timelineItem} ${styles.priorityMedium}`}>
                    <div className={styles.timelineMarker}></div>
                    <div className={styles.timelineContent}>
                      <div className={styles.activityHeader}>
                        <span className={styles.activityType}>Health Update</span>
                        <span className={styles.activityTime}>12 min ago</span>
                      </div>
                      <div className={styles.activityDescription}>Medical examination completed</div>
                      <div className={styles.activityDetails}>Patient: Jane Smith • Status: Cleared</div>
                    </div>
                  </div>
                  <div className={`${styles.timelineItem} ${styles.priorityLow}`}>
                    <div className={styles.timelineMarker}></div>
                    <div className={styles.timelineContent}>
                      <div className={styles.activityHeader}>
                        <span className={styles.activityType}>Release</span>
                        <span className={styles.activityTime}>25 min ago</span>
                      </div>
                      <div className={styles.activityDescription}>Inmate released</div>
                      <div className={styles.activityDetails}>Case #2024-0142 • Duration: 30 days</div>
                    </div>
                  </div>
                  <div className={`${styles.timelineItem} ${styles.priorityLow}`}>
                    <div className={styles.timelineMarker}></div>
                    <div className={styles.timelineContent}>
                      <div className={styles.activityHeader}>
                        <span className={styles.activityType}>System Access</span>
                        <span className={styles.activityTime}>1 hour ago</span>
                      </div>
                      <div className={styles.activityDescription}>Officer Martinez logged in</div>
                      <div className={styles.activityDetails}>Session: Active • Location: Station 3</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default JoHomepage;