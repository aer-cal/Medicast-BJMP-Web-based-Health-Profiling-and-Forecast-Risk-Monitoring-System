import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUserMd } from 'react-icons/fa';
import API_BASE_URL from '../config';
// Use CSS modules for isolated styling
import pdlSearchStyles from '../css-isolated/jo_search_pdl.module.css';
import modalStyles from '../css-isolated/jo_modal_pdl.module.css';

function PdlHealthRecordSearch() {
  const navigate = useNavigate();
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isModalLoading, setIsModalLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [userData, setUserData] = useState(null);
  const [remarksFilter, setRemarksFilter] = useState('not_archived');
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc'); // 'asc' or 'desc'
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme === 'dark';
  });
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [pendingTheme, setPendingTheme] = useState(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [searchData, setSearchData] = useState({
    lastName: '',
    firstName: '',
    middleName: '',
    akaNickname: ''
  });

  // Filtering & Pagination
  const ITEMS_PER_PAGE = 10;
  const filteredResults = React.useMemo(() => {
    switch (remarksFilter) {
      case 'all':
        return searchResults;
      case 'Release':
      case 'Transfer':
      case 'Death':
        return searchResults.filter(r => (r.final_remarks || '').toLowerCase() === remarksFilter.toLowerCase());
      case 'not_archived':
      default:
        return searchResults.filter(r => !r.final_remarks);
    }
  }, [searchResults, remarksFilter]);

  // Reset to page 1 when search results or filter change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchResults, remarksFilter]);

  // Helper function to calculate age from date of birth
  const calculateAge = React.useCallback((dateOfBirth) => {
    if (!dateOfBirth) return 'N/A';
    
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    
    if (isNaN(birthDate.getTime())) return 'N/A';
    
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age >= 0 ? age : 'N/A';
  }, []);

  // Sorting logic
  const sortedResults = React.useMemo(() => {
    if (!sortColumn) return filteredResults;

    const sorted = [...filteredResults].sort((a, b) => {
      let aValue, bValue;

      switch (sortColumn) {
        case 'lastName':
          aValue = (a.last_name || '').toLowerCase();
          bValue = (b.last_name || '').toLowerCase();
          break;
        case 'firstName':
          aValue = (a.first_name || '').toLowerCase();
          bValue = (b.first_name || '').toLowerCase();
          break;
        case 'middleName':
          aValue = (a.middle_name || '').toLowerCase();
          bValue = (b.middle_name || '').toLowerCase();
          break;
        case 'aka':
          aValue = (a.alias_nickname || '').toLowerCase();
          bValue = (b.alias_nickname || '').toLowerCase();
          break;
        case 'age':
          const ageA = calculateAge(a.date_of_birth);
          const ageB = calculateAge(b.date_of_birth);
          aValue = ageA === 'N/A' ? 999999 : parseInt(ageA);
          bValue = ageB === 'N/A' ? 999999 : parseInt(ageB);
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [filteredResults, sortColumn, sortDirection, calculateAge]);

  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const getSortTooltip = (column) => {
    if (sortColumn !== column) return 'Sort A to Z';
    return sortDirection === 'asc' ? 'Sort Z to A' : 'Sort A to Z';
  };

  const renderSortIndicator = (column) => {
    if (sortColumn !== column) {
      return (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.3, marginLeft: '4px' }}>
          <path d="M7 10L12 5L17 10M7 14L12 19L17 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      );
    }
    return sortDirection === 'asc' ? (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginLeft: '4px' }}>
        <path d="M7 14L12 9L17 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ) : (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginLeft: '4px' }}>
        <path d="M7 10L12 15L17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    );
  };

  // Pagination - must be after sortedResults is defined
  const totalPages = Math.ceil(sortedResults.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentPageData = sortedResults.slice(startIndex, endIndex);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Load user data from localStorage
  React.useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUserData(parsedUser);
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
  }, []);

  // Update time every second
  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const toggleDarkMode = (newMode) => {
    setPendingTheme(newMode);
    setShowThemeModal(true);
  };

  const confirmThemeChange = async () => {
    // Close modal immediately
    setShowThemeModal(false);
    
    // Update local state and storage
    setIsDarkMode(pendingTheme);
    localStorage.setItem('theme', pendingTheme ? 'dark' : 'light');
    
    try {
      // Update database in background
      if (userData && userData.id) {
        await fetch(`${API_BASE_URL}/api/update-theme`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            user_id: userData.id,
            is_darkmode: pendingTheme ? 1 : 0
          })
        });
      }
    } catch (error) {
      console.error('Error updating theme:', error);
    } finally {
      setPendingTheme(null);
    }
  };

  const cancelThemeChange = () => {
    setShowThemeModal(false);
    setPendingTheme(null);
  };

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    // Preserve theme before clearing storage
    const currentTheme = localStorage.getItem('theme');
    
    localStorage.clear();
    sessionStorage.clear();
    
    // Restore theme
    if (currentTheme) {
      localStorage.setItem('theme', currentTheme);
    }
    
    setShowLogoutModal(false);
    navigate('/login_jo', { replace: true });
  };

  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

  const formatDate = (date) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDropdownOpen && !event.target.closest(`.${pdlSearchStyles.profileSection}`)) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleSearch = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const queryParams = new URLSearchParams(searchData).toString();
      const response = await fetch(`${API_BASE_URL}/api/hr-info/search?${queryParams}`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      setSearchResults(data);
    } catch (error) {
      console.error('Error fetching search results:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleView = async (record) => {
    setShowViewModal(true);
    setIsModalLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/hr-info/${record.id}`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      setSelectedRecord(data);
    } catch (error) {
      console.error('Error fetching record details:', error);
    } finally {
      setIsModalLoading(false);
    }
  };

  const closeModal = () => {
    setShowViewModal(false);
    setSelectedRecord(null);
    setCurrentPage(1);
  };

  // Removed update handler as Update action is no longer available


  const handleExportToPDF = () => {
    if (!selectedRecord) return;
    
    try {
      // Create a new window for printing
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        alert('Please allow pop-ups for this site to export PDF');
        return;
      }

      // Create the filename with the specified format
      const lastName = selectedRecord.last_name || '';
      const firstName = selectedRecord.first_name || '';
      const middleName = selectedRecord.middle_name || '';
      const aka = selectedRecord.alias_nickname || '';
      
      let filename = `PDL Health Record - ${lastName}, ${firstName}`;
      if (middleName) {
        filename += ` ${middleName}`;
      }
      if (aka) {
        filename += ` aka "${aka}"`;
      }

      // Generate HTML content for the PDF
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>${filename}</title>
          <style>
            * {
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            body { 
              font-family: Arial, sans-serif; 
              margin: 15px; 
              color: #333; 
              font-size: 12px;
              line-height: 1.4;
            }
            .header { 
              text-align: center; 
              margin-bottom: 25px; 
              border-bottom: 2px solid #3b82f6; 
              padding-bottom: 15px; 
            }
            .header h1 { 
              font-size: 18px; 
              margin: 0 0 5px 0; 
              color: #1e40af; 
            }
            .header h2 { 
              font-size: 16px; 
              margin: 0 0 5px 0; 
              color: #1e40af; 
            }
            .header h3 { 
              font-size: 14px; 
              margin: 0; 
              color: #1e40af; 
            }
            .section { 
              margin-bottom: 20px; 
              page-break-inside: avoid;
            }
            .section-title { 
              font-size: 14px; 
              font-weight: bold; 
              color: #3b82f6; 
              margin-bottom: 10px; 
              border-bottom: 1px solid #ddd; 
              padding-bottom: 5px; 
              background: #f8fafc;
              padding: 8px;
            }
            .field-grid { 
              display: grid; 
              grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
              gap: 10px; 
              margin-bottom: 15px;
            }
            .field { 
              margin-bottom: 8px; 
              break-inside: avoid;
            }
            .field-label { 
              font-weight: bold; 
              color: #555; 
              font-size: 11px; 
              margin-bottom: 2px; 
            }
            .field-value { 
              color: #333; 
              padding: 4px 6px; 
              background: #f8f9fa; 
              border-radius: 3px; 
              border: 1px solid #e2e8f0;
              font-size: 11px;
            }
            .full-width {
              grid-column: 1 / -1;
            }
            table { 
              width: 100%; 
              border-collapse: collapse; 
              margin: 10px 0;
              font-size: 10px;
            }
            th, td { 
              padding: 6px; 
              text-align: center; 
              border: 1px solid #ddd; 
            }
            th { 
              background: #f1f5f9; 
              font-weight: bold; 
              color: #475569; 
            }
            .page-break { 
              page-break-before: always; 
            }
            .subsection-title {
              font-size: 12px;
              font-weight: bold;
              color: #64748b;
              margin: 15px 0 8px 0;
              border-bottom: 1px solid #e2e8f0;
              padding-bottom: 3px;
            }
            @media print { 
              body { margin: 10px; }
              .section { page-break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🏛️ Republic of the Philippines</h1>
            <h2>BUREAU OF JAIL MANAGEMENT AND PENOLOGY</h2>
            <h3>PDL HEALTH RECORD</h3>
            <p style="margin: 10px 0 0 0; font-size: 11px; color: #666;">Generated on: ${new Date().toLocaleDateString('en-US', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}</p>
          </div>
          
          ${selectedRecord.photo_of_pdl ? `
          <div class="section" style="text-align: center; margin-bottom: 20px;">
            <div style="display: inline-block; padding: 10px; border: 2px solid #3b82f6; border-radius: 8px; background: #f8fafc;">
              <img src="${API_BASE_URL}/api/storage/${selectedRecord.photo_of_pdl}" alt="PDL Photo" style="width: 120px; height: 150px; object-fit: cover; border-radius: 4px; display: block;" />
              <p style="margin: 8px 0 0 0; font-size: 11px; color: #666; font-weight: bold;">PDL Photograph</p>
            </div>
          </div>
          ` : ''}
          
          <div class="section">
            <div class="section-title">I. Basic Information</div>
            <div class="field-grid">
              <div class="field">
                <div class="field-label">Last Name</div>
                <div class="field-value">${selectedRecord.last_name || 'N/A'}</div>
              </div>
              <div class="field">
                <div class="field-label">First Name</div>
                <div class="field-value">${selectedRecord.first_name || 'N/A'}</div>
              </div>
              <div class="field">
                <div class="field-label">Middle Name</div>
                <div class="field-value">${selectedRecord.middle_name || 'N/A'}</div>
              </div>
              <div class="field">
                <div class="field-label">Alias/Nickname</div>
                <div class="field-value">${selectedRecord.alias_nickname || 'N/A'}</div>
              </div>
              <div class="field">
                <div class="field-label">Sex</div>
                <div class="field-value">${selectedRecord.sex || 'N/A'}</div>
              </div>
              <div class="field">
                <div class="field-label">Age</div>
                <div class="field-value">${calculateAge(selectedRecord.date_of_birth)}</div>
              </div>
              <div class="field">
                <div class="field-label">Civil Status</div>
                <div class="field-value">${selectedRecord.civil_status || 'N/A'}</div>
              </div>
              <div class="field">
                <div class="field-label">Educational Attainment</div>
                <div class="field-value">${selectedRecord.educ_attainment || 'N/A'}</div>
              </div>
              <div class="field">
                <div class="field-label">Date of Birth</div>
                <div class="field-value">${selectedRecord.date_of_birth || 'N/A'}</div>
              </div>
              <div class="field">
                <div class="field-label">Place of Birth</div>
                <div class="field-value">${selectedRecord.place_of_birth || 'N/A'}</div>
              </div>
              <div class="field">
                <div class="field-label">Date of Commitment</div>
                <div class="field-value">${selectedRecord.date_of_commitment || 'N/A'}</div>
              </div>
              <div class="field">
                <div class="field-label">Name of Jail</div>
                <div class="field-value">${selectedRecord.name_of_jail || 'N/A'}</div>
              </div>
              <div class="field">
                <div class="field-label">Origin Lock-up</div>
                <div class="field-value">${selectedRecord.origin_lock_up || 'N/A'}</div>
              </div>
              <div class="field">
                <div class="field-label">Philhealth No.</div>
                <div class="field-value">${selectedRecord.philhealth_no || 'N/A'}</div>
              </div>
              <div class="field">
                <div class="field-label">Case No.</div>
                <div class="field-value">${selectedRecord.case_no || 'N/A'}</div>
              </div>
              <div class="field">
                <div class="field-label">Contact Person</div>
                <div class="field-value">${selectedRecord.name_of_contact_person || 'N/A'}</div>
              </div>
              <div class="field">
                <div class="field-label">Relationship</div>
                <div class="field-value">${selectedRecord.relationship || 'N/A'}</div>
              </div>
              <div class="field">
                <div class="field-label">Contact Address</div>
                <div class="field-value">${selectedRecord.add_of_contact_person || 'N/A'}</div>
              </div>
              <div class="field">
                <div class="field-label">Contact Phone/Email</div>
                <div class="field-value">${selectedRecord.phone_email || 'N/A'}</div>
              </div>
            </div>
          </div>

          <div style="margin-top: 40px; text-align: center; font-size: 10px; color: #666; border-top: 1px solid #ddd; padding-top: 15px;">
            <p><strong>PDL Health Record</strong> - Bureau of Jail Management and Penology</p>
            <p>This document is confidential and contains sensitive medical information.</p>
          </div>
        </body>
        </html>
      `;

      // Write content to the new window
      printWindow.document.write(htmlContent);
      printWindow.document.close();

      // Wait for content to load then trigger print
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);

    } catch (error) {
      console.error('Error exporting to PDF:', error);
      alert('Failed to export PDF. Please try again.');
    }
  };

  return (
    <div className={`${pdlSearchStyles.systemApp} ${isDarkMode ? pdlSearchStyles.darkMode : pdlSearchStyles.lightMode}`}>
      {/* System Header */}
      <header className={pdlSearchStyles.systemHeader}>
        <div className={pdlSearchStyles.headerLeft}>
          <div className={pdlSearchStyles.systemLogo}>
            <img src="/BJMPRO-CAR.png" alt="BJMP CAR Logo" className={pdlSearchStyles.systemLogoImg} />
            <div className={pdlSearchStyles.systemTitle}>
              <h1>MediCast: BJMP Health Monitoring System</h1>
              <p>Bureau of Jail Management and Penology</p>
            </div>
          </div>
        </div>
        <div className={pdlSearchStyles.headerRight}>
          <div className={pdlSearchStyles.systemInfo}>
            <div className={pdlSearchStyles.systemTime}>{currentTime.toLocaleTimeString()}</div>
            <div className={pdlSearchStyles.systemUser}>{formatDate(currentTime)}</div>
          </div>
          <div className={pdlSearchStyles.profileSection}>
            <div className={pdlSearchStyles.profileIcon} onClick={toggleDropdown}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="currentColor"/>
                <path d="M12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16 14 12 14Z" fill="currentColor"/>
              </svg>
            </div>
            {isDropdownOpen && (
              <div className={pdlSearchStyles.profileDropdown}>
                <div className={pdlSearchStyles.dropdownHeader}>
                  <div className={pdlSearchStyles.userInfo}>
                    <div className={pdlSearchStyles.userRole}>
                      {userData?.user_type === 'unit_nurse' ? 'Unit Nurse' : 
                       userData?.user_type === 'chief_nurse' ? 'Chief Nurse' : 'User'}
                    </div>
                    <div className={pdlSearchStyles.userName}>
                      {userData ? 
                        `${userData.last_name || ''}, ${userData.first_name || ''} ${userData.middle_name || ''}`.trim() 
                        : 'User Name'}
                    </div>
                  </div>
                </div>
                <div className={pdlSearchStyles.dropdownDivider}></div>
                <button className={pdlSearchStyles.dropdownItem} onClick={() => toggleDarkMode(!isDarkMode)}>
                  {isDarkMode ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 3V4M12 20V21M4 12H3M6.31412 6.31412L5.5 5.5M17.6859 6.31412L18.5 5.5M6.31412 17.69L5.5 18.5M17.6859 17.69L18.5 18.5M21 12H20M16 12C16 14.2091 14.2091 16 12 16C9.79086 16 8 14.2091 8 12C8 9.79086 9.79086 8 12 8C14.2091 8 16 9.79086 16 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="currentColor"/>
                    </svg>
                  )}
                  {isDarkMode ? 'Light Mode' : 'Dark Mode'}
                </button>
                <div className={pdlSearchStyles.dropdownDivider}></div>
                <button className={pdlSearchStyles.dropdownItem} onClick={handleLogout}>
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

      <div className={pdlSearchStyles.jbrSearchPage}>
        {/* Header with home button */}
        <div className={pdlSearchStyles.jbrHeader}>
          <button onClick={() => navigate('/')} className={pdlSearchStyles.jbrBackBtn}>← Back to Dashboard</button>
          <h1 className={pdlSearchStyles.jbrTitle}>Search PDL Health Records</h1>
        </div>

      {/* Search Form */}
      <div className={pdlSearchStyles.searchCard}>
        <div className={pdlSearchStyles.searchHeader}>
          <div className={pdlSearchStyles.searchHeaderIcon}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className={pdlSearchStyles.searchHeaderText}>
            <h2>Search PDL Health Records</h2>
            <p>Enter patient information to find health records</p>
          </div>
        </div>
          
        
        <form onSubmit={handleSearch} className={pdlSearchStyles.searchForm}>
          <div className={pdlSearchStyles.searchFormGrid}>
            <div className={pdlSearchStyles.inputGroup}>
              <div className={pdlSearchStyles.inputIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className={pdlSearchStyles.inputWrapper}>
                <label className={pdlSearchStyles.inputLabel}>Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={searchData.lastName}
                  onChange={handleInputChange}
                  className={pdlSearchStyles.searchInput}
                  placeholder="Enter last name"
                  autoComplete="off"
                />
              </div>
            </div>

            <div className={pdlSearchStyles.inputGroup}>
              <div className={pdlSearchStyles.inputIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className={pdlSearchStyles.inputWrapper}>
                <label className={pdlSearchStyles.inputLabel}>First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={searchData.firstName}
                  onChange={handleInputChange}
                  className={pdlSearchStyles.searchInput}
                  placeholder="Enter first name"
                  autoComplete="off"
                />
              </div>
            </div>

            <div className={pdlSearchStyles.inputGroup}>
              <div className={pdlSearchStyles.inputIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className={pdlSearchStyles.inputWrapper}>
                <label className={pdlSearchStyles.inputLabel}>Middle Name</label>
                <input
                  type="text"
                  name="middleName"
                  value={searchData.middleName}
                  onChange={handleInputChange}
                  className={pdlSearchStyles.searchInput}
                  placeholder="Enter middle name"
                  autoComplete="off"
                />
              </div>
            </div>

            <div className={pdlSearchStyles.inputGroup}>
              <div className={pdlSearchStyles.inputIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 14C8.13401 14 5 17.134 5 21H19C19 17.134 15.866 14 12 14Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className={pdlSearchStyles.inputWrapper}>
                <label className={pdlSearchStyles.inputLabel}>AKA/Nickname</label>
                <input
                  type="text"
                  name="akaNickname"
                  value={searchData.akaNickname}
                  onChange={handleInputChange}
                  className={pdlSearchStyles.searchInput}
                  placeholder="Enter AKA/nickname"
                  autoComplete="off"
                />
              </div>
            </div>
          </div>

          <div className={pdlSearchStyles.searchActions}>
            <button type="submit" className={pdlSearchStyles.searchButton} disabled={isLoading}>
              {isLoading ? (
                <>
                  <div className={pdlSearchStyles.searchSpinner}></div>
                  Searching...
                </>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Search Records
                </>
              )}
            </button>
            
            <button 
              type="button" 
              className={pdlSearchStyles.clearButton}
              onClick={() => setSearchData({ lastName: '', firstName: '', middleName: '', akaNickname: '' })}
            >
              Clear
            </button>
          </div>
        </form>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className={pdlSearchStyles.resultsSection}>
          <div className={pdlSearchStyles.resultsHeader}>
            <div className={pdlSearchStyles.resultsHeaderIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 11H15M9 15H15M17 21H7C5.89543 21 5 20.1046 5 19V5C5 3.89543 5.89543 3 7 3H12.5858C12.851 3 13.1054 3.10536 13.2929 3.29289L19.7071 9.70711C19.8946 9.89464 20 10.149 20 10.4142V19C20 20.1046 19.1046 21 18 21H17Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className={pdlSearchStyles.resultsHeaderText}>
              <h3>Searching...</h3>
              <p>Please wait while we search for health records</p>
            </div>
          </div>
          <div className={pdlSearchStyles.resultsContainer}>
            <div className={pdlSearchStyles.loadingState}>
              <div className={pdlSearchStyles.loadingSpinner}></div>
              <p>Searching health records...</p>
            </div>
          </div>
        </div>
      )}

      {/* Results Section */}
      {searchResults.length > 0 && (
        <div className={pdlSearchStyles.resultsSection}>
          <div className={pdlSearchStyles.resultsHeader}>
            <div className={pdlSearchStyles.resultsHeaderIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 11H15M9 15H15M17 21H7C5.89543 21 5 20.1046 5 19V5C5 3.89543 5.89543 3 7 3H12.5858C12.851 3 13.1054 3.10536 13.2929 3.29289L19.7071 9.70711C19.8946 9.89464 20 10.149 20 10.4142V19C20 20.1046 19.1046 21 18 21H17Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className={pdlSearchStyles.resultsHeaderText}>
              <h3>Health Records Found</h3>
              <p>Showing {filteredResults.length} of {searchResults.length} record(s)</p>
            </div>
            <div style={{ marginLeft: 'auto', minWidth: '220px' }}>
              <select
                className={pdlSearchStyles.searchInput}
                value={remarksFilter}
                onChange={(e) => setRemarksFilter(e.target.value)}
                style={{ marginTop: 0 }}
              >
                <option value="not_archived">Not Archived (No Remarks)</option>
                <option value="all">All (Archived + Not)</option>
                <option value="Release">Release</option>
                <option value="Transfer">Transfer</option>
                <option value="Death">Death</option>
              </select>
            </div>
          </div>

          <div className={pdlSearchStyles.resultsContainer}>
            <div className={pdlSearchStyles.resultsTableContainer}>
              <table className={pdlSearchStyles.resultsTable}>
                <thead>
                  <tr>
                    <th className={pdlSearchStyles.tableHeader}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        Current Cell
                      </div>
                    </th>
                    <th className={pdlSearchStyles.tableHeader} onClick={() => handleSort('lastName')} style={{ cursor: 'pointer', userSelect: 'none' }} title={getSortTooltip('lastName')}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        Last Name
                        {renderSortIndicator('lastName')}
                      </div>
                    </th>
                    <th className={pdlSearchStyles.tableHeader} onClick={() => handleSort('firstName')} style={{ cursor: 'pointer', userSelect: 'none' }} title={getSortTooltip('firstName')}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        First Name
                        {renderSortIndicator('firstName')}
                      </div>
                    </th>
                    <th className={pdlSearchStyles.tableHeader} onClick={() => handleSort('middleName')} style={{ cursor: 'pointer', userSelect: 'none' }} title={getSortTooltip('middleName')}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        Middle Name
                        {renderSortIndicator('middleName')}
                      </div>
                    </th>
                    <th className={pdlSearchStyles.tableHeader} onClick={() => handleSort('aka')} style={{ cursor: 'pointer', userSelect: 'none' }} title={getSortTooltip('aka')}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        AKA
                        {renderSortIndicator('aka')}
                      </div>
                    </th>
                    <th className={pdlSearchStyles.tableHeader} onClick={() => handleSort('age')} style={{ cursor: 'pointer', userSelect: 'none' }} title={getSortTooltip('age')}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        Age
                        {renderSortIndicator('age')}
                      </div>
                    </th>
                    <th className={pdlSearchStyles.tableHeader}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentPageData.map((record, index) => (
                    <tr key={record.id} className={pdlSearchStyles.tableRow}>
                      <td className={pdlSearchStyles.tableCell}>
                        <span className={`${pdlSearchStyles.cellBadge} ${record.cell ? pdlSearchStyles.cellBadgeAssigned : pdlSearchStyles.cellBadgeUnassigned}`}>
                          {record.cell?.cell_no || 'Unassigned'}
                        </span>
                      </td>
                      <td className={pdlSearchStyles.tableCell}>
                        <span className={pdlSearchStyles.cellText}>{record.last_name || 'N/A'}</span>
                      </td>
                      <td className={pdlSearchStyles.tableCell}>
                        <span className={pdlSearchStyles.cellText}>{record.first_name || 'N/A'}</span>
                      </td>
                      <td className={pdlSearchStyles.tableCell}>
                        <span className={pdlSearchStyles.cellText}>{record.middle_name || 'N/A'}</span>
                      </td>
                      <td className={pdlSearchStyles.tableCell}>
                        <span className={pdlSearchStyles.cellText}>{record.alias_nickname || 'N/A'}</span>
                      </td>
                      <td className={pdlSearchStyles.tableCell}>
                        <span className={pdlSearchStyles.cellText}>{calculateAge(record.date_of_birth)}</span>
                      </td>
                      <td className={pdlSearchStyles.tableCell}>
                        <div className={pdlSearchStyles.actionButtons}>
                          <button
                            className={`${pdlSearchStyles.actionButton} ${pdlSearchStyles.viewButton}`}
                            onClick={() => handleView(record)}
                            title="View Details"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M1 12S5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                            View
                          </button>
                          
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className={pdlSearchStyles.paginationContainer}>
                <button
                  className={pdlSearchStyles.paginationButton}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Previous
                </button>

                <div className={pdlSearchStyles.paginationInfo}>
                  <span className={pdlSearchStyles.paginationText}>
                    Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
                  </span>
                  <span className={pdlSearchStyles.paginationDivider}>•</span>
                  <span className={pdlSearchStyles.paginationText}>
                    Showing <strong>{startIndex + 1}</strong> to <strong>{Math.min(endIndex, filteredResults.length)}</strong> of <strong>{filteredResults.length}</strong> records
                  </span>
                </div>

                <button
                  className={pdlSearchStyles.paginationButton}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                >
                  Next
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* No records after filter */}
      {!isLoading && searchResults.length > 0 && filteredResults.length === 0 && (
        <div className={pdlSearchStyles.emptyState}>
          <svg className={pdlSearchStyles.emptyStateIcon} width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 10L14 14M14 10L10 14M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <h4>No Records For Filter</h4>
          <p>No records match the selected final remarks filter option.</p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && searchResults.length === 0 && (
        <div className={pdlSearchStyles.emptyState}>
          <div className={pdlSearchStyles.emptyStateIcon}>
            <FaUserMd size={48} />
          </div>
          <h4>No health records found</h4>
          <p>Try adjusting your search criteria or check if the patient information is correct.</p>
        </div>
      )}

      {/* View Modal */}
      {showViewModal && (
        <div className={`${modalStyles.jbrModalOverlay} ${!isDarkMode ? 'lightMode' : ''}`} onClick={closeModal}>
          <div className={modalStyles.jbrModalContent} onClick={(e) => e.stopPropagation()}>
            <div className={modalStyles.jbrModalHeader}>
              <div className={modalStyles.jbrHeaderLeft}>
                <div className={modalStyles.jbrLogo}>🏛️</div>
                <div className={modalStyles.jbrHeaderText}>
                  <h4 className={modalStyles.jbrGradientText}>Republic of the Philippines</h4>
                  <h5 className={modalStyles.jbrGradientText}>BUREAU OF JAIL MANAGEMENT AND PENOLOGY</h5>
                </div>
              </div>
              <div className={modalStyles.jbrHeaderActions}>
                <button className={modalStyles.jbrPdfBtn} onClick={handleExportToPDF} title="Save as PDF">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline points="10,9 9,9 8,9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  PDF
                </button>
                <button className={modalStyles.jbrCloseBtn} onClick={closeModal}>×</button>
              </div>
            </div>

            <div className={modalStyles.jbrModalBody}>
              {isModalLoading ? (
                <div className={modalStyles.jbrLoadingContainer}>
                  <div className={modalStyles.jbrLoadingSpinner}></div>
                  <span className={modalStyles.jbrGradientText}>Loading...</span>
                </div>
              ) : selectedRecord && (
                <>
                  <h2 className={modalStyles.jbrFormTitle}>
                    <span className={modalStyles.jbrInteractiveIcon}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9 11H15M9 15H15M17 21H7C5.89543 21 5 20.1046 5 19V5C5 3.89543 5.89543 3 7 3H12.5858C12.851 3 13.1054 3.10536 13.2929 3.29289L19.7071 9.70711C19.8946 9.89464 20 10.149 20 10.4142V19C20 20.1046 19.1046 21 18 21H17ZM17 21V10L13 6H7V19H17Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                    PDL Health Record
                  </h2>
                  
                  {/* Basic Information Content */}
                      <div className={`${modalStyles.jbrSection} ${modalStyles.jbrHoverLift}`}>
                        <h3 className={modalStyles.jbrSectionTitle}>
                          <span className={modalStyles.jbrInteractiveIcon}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </span>
                          I. Basic Information
                        </h3>
                        
                        {/* PDL Photo Section */}
                        <div className={modalStyles.jbrPhotoSection}>
                          <div className={modalStyles.jbrPhotoContainer}>
                            <div className={modalStyles.jbrPhotoFrame}>
                              {selectedRecord.photo_of_pdl ? (
                                <>
                                  <img 
                                    src={`${API_BASE_URL}/api/storage/${selectedRecord.photo_of_pdl}`} 
                                    alt="Person detained under law" 
                                    className={modalStyles.jbrPdlPhoto}
                                    onError={(e) => {
                                      e.target.style.display = 'none';
                                      e.target.nextSibling.style.display = 'flex';
                                    }}
                                  />
                                  <div className={modalStyles.jbrPhotoPlaceholder} style={{ display: 'none' }}>
                                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                      <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                      <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                    <span>Photo Load Error</span>
                                  </div>
                                </>
                              ) : (
                                <div className={modalStyles.jbrPhotoPlaceholder}>
                                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                  </svg>
                                  <span>No Photo Available</span>
                                </div>
                              )}
                            </div>
                            <div className={modalStyles.jbrPhotoLabel}>Photo of PDL</div>
                          </div>
                        </div>
                        
                        <div className={modalStyles.jbrGrid}>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>Last Name</label>
                            <div className={modalStyles.jbrFieldValue}>{selectedRecord.last_name || 'N/A'}</div>
                          </div>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>First Name</label>
                            <div className={modalStyles.jbrFieldValue}>{selectedRecord.first_name || 'N/A'}</div>
                          </div>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>Middle Name</label>
                            <div className={modalStyles.jbrFieldValue}>{selectedRecord.middle_name || 'N/A'}</div>
                          </div>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>Alias/Nickname</label>
                            <div className={modalStyles.jbrFieldValue}>{selectedRecord.alias_nickname || 'N/A'}</div>
                          </div>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>Sex</label>
                            <div className={modalStyles.jbrFieldValue}>{selectedRecord.sex || 'N/A'}</div>
                          </div>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>Age</label>
                            <div className={modalStyles.jbrFieldValue}>{calculateAge(selectedRecord.date_of_birth)}</div>
                          </div>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>Civil Status</label>
                            <div className={modalStyles.jbrFieldValue}>{selectedRecord.civil_status || 'N/A'}</div>
                          </div>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>Educational Attainment</label>
                            <div className={modalStyles.jbrFieldValue}>{selectedRecord.educ_attainment || 'N/A'}</div>
                          </div>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>Date of Birth</label>
                            <div className={modalStyles.jbrFieldValue}>{selectedRecord.date_of_birth || 'N/A'}</div>
                          </div>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>Place of Birth</label>
                            <div className={modalStyles.jbrFieldValue}>{selectedRecord.place_of_birth || 'N/A'}</div>
                          </div>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>Date of Commitment</label>
                            <div className={modalStyles.jbrFieldValue}>{selectedRecord.date_of_commitment || 'N/A'}</div>
                          </div>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>Name of Jail</label>
                            <div className={modalStyles.jbrFieldValue}>{selectedRecord.name_of_jail || 'N/A'}</div>
                          </div>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>Origin Lock-up</label>
                            <div className={modalStyles.jbrFieldValue}>{selectedRecord.origin_lock_up || 'N/A'}</div>
                          </div>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>Philhealth No.</label>
                            <div className={modalStyles.jbrFieldValue}>{selectedRecord.philhealth_no || 'N/A'}</div>
                          </div>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>Case No.</label>
                            <div className={modalStyles.jbrFieldValue}>{selectedRecord.case_no || 'N/A'}</div>
                          </div>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>Contact Person</label>
                            <div className={modalStyles.jbrFieldValue}>{selectedRecord.name_of_contact_person || 'N/A'}</div>
                          </div>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>Relationship</label>
                            <div className={modalStyles.jbrFieldValue}>{selectedRecord.relationship || 'N/A'}</div>
                          </div>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>Contact Address</label>
                            <div className={modalStyles.jbrFieldValue}>{selectedRecord.add_of_contact_person || 'N/A'}</div>
                          </div>
                          <div className={modalStyles.jbrFieldGroup}>
                            <label>Contact Phone/Email</label>
                            <div className={modalStyles.jbrFieldValue}>{selectedRecord.phone_email || 'N/A'}</div>
                          </div>
                        </div>
                      </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Theme Change Confirmation Modal */}
      {showThemeModal && (
        <div className={pdlSearchStyles.modalOverlay} onClick={cancelThemeChange}>
          <div className={pdlSearchStyles.modal} onClick={(e) => e.stopPropagation()} style={{ borderColor: '#f59e0b', background: isDarkMode ? '#1e293b' : '#ffffff' }}>
            <div className={pdlSearchStyles.themeIcon} style={{ background: 'rgba(245, 158, 11, 0.1)' }}>
              {pendingTheme ? (
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="currentColor"/>
                </svg>
              ) : (
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 3V4M12 20V21M4 12H3M6.31412 6.31412L5.5 5.5M17.6859 6.31412L18.5 5.5M6.31412 17.69L5.5 18.5M17.6859 17.69L18.5 18.5M21 12H20M16 12C16 14.2091 14.2091 16 12 16C9.79086 16 8 14.2091 8 12C8 9.79086 9.79086 8 12 8C14.2091 8 16 9.79086 16 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </div>
            <h3 style={{ color: '#f59e0b', textAlign: 'center' }}>Change Theme</h3>
            <p style={{ textAlign: 'center', color: isDarkMode ? '#e2e8f0' : '#475569' }}>Are you sure you want to switch to <strong>{pendingTheme ? 'Dark' : 'Light'} Mode</strong>?</p>
            <div style={{ display: 'flex', gap: '1rem', width: '100%' }}>
              <button className={pdlSearchStyles.cancelBtn} onClick={cancelThemeChange}>
                Cancel
              </button>
              <button className={pdlSearchStyles.themeBtn} onClick={confirmThemeChange}>
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className={pdlSearchStyles.modalOverlay} onClick={cancelLogout}>
          <div className={pdlSearchStyles.modal} onClick={(e) => e.stopPropagation()} style={{ borderColor: '#ef4444', background: isDarkMode ? '#1e293b' : '#ffffff' }}>
            <div className={pdlSearchStyles.themeIcon} style={{ background: 'rgba(239, 68, 68, 0.1)' }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <polyline points="16,17 21,12 16,7" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <line x1="21" y1="12" x2="9" y2="12" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h3 style={{ color: '#ef4444', textAlign: 'center' }}>Logout</h3>
            <p style={{ textAlign: 'center', color: isDarkMode ? '#e2e8f0' : '#475569' }}>Are you sure you want to logout?</p>
            <div style={{ display: 'flex', gap: '1rem', width: '100%' }}>
              <button className={pdlSearchStyles.cancelBtn} onClick={cancelLogout}>
                Cancel
              </button>
              <button className={pdlSearchStyles.logoutBtn} onClick={confirmLogout} style={{ background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', color: 'white', border: 'none' }}>
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      </div>
    </div>
  );
}

export default PdlHealthRecordSearch;
