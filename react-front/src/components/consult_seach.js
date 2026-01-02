import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API_BASE_URL from '../config';
import styles from '../css-isolated/consult_seach.module.css';

function ConsultSearch() {
  const navigate = useNavigate();
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchData, setSearchData] = useState({
    lastName: '',
    firstName: '',
    middleName: '',
    aka: ''
  });
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedPDLForConfirm, setSelectedPDLForConfirm] = useState(null);
  const [pdlDetailsLoading, setPdlDetailsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [selectedPDL, setSelectedPDL] = useState(null);
  
  // Theme State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    return savedTheme !== 'light';
  });
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [pendingTheme, setPendingTheme] = useState(null);

  console.log('ConsultSearch component rendered, selectedPDL:', selectedPDL);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Load selected PDL from localStorage on mount
  useEffect(() => {
    const storedPDL = localStorage.getItem('selectedPDL');
    console.log('Loading selected PDL from localStorage:', storedPDL);
    if (storedPDL) {
      try {
        const pdlData = JSON.parse(storedPDL);
        console.log('Parsed PDL data:', pdlData);
        setSelectedPDL(pdlData);
      } catch (error) {
        console.error('Error parsing selected PDL:', error);
      }
    }
  }, []);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleLogout = () => {
    navigate('/login');
  };
  
  const toggleDarkMode = () => {
    setPendingTheme(!isDarkMode);
    setShowThemeModal(true);
  };

  const confirmThemeChange = async () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
    
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      if (user && user.user_id) {
        await fetch(`${API_BASE_URL}/api/update-theme`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            user_id: user.user_id,
            is_darkmode: newTheme
          }),
        });
      }
    } catch (error) {
      console.error('Error updating theme:', error);
    }
    
    setShowThemeModal(false);
    setPendingTheme(null);
  };

  const cancelThemeChange = () => {
    setShowThemeModal(false);
    setPendingTheme(null);
  };

  const formatDate = (date) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDropdownOpen && !event.target.closest('.profile-section')) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
    };
  }, [isDropdownOpen]);

  const handleSearch = async (e) => {
    e.preventDefault();

    setIsLoading(true);
    
    try {
      // Prepare search parameters to match backend API expectations
      const searchParams = new URLSearchParams();
      if (searchData.lastName) searchParams.append('lastName', searchData.lastName);
      if (searchData.firstName) searchParams.append('firstName', searchData.firstName);
      if (searchData.middleName) searchParams.append('middleName', searchData.middleName);
      if (searchData.aka) searchParams.append('akaNickname', searchData.aka);

      // API call to search hr_info table - if no params, it will return all records
      const response = await fetch(`${API_BASE_URL}/api/hr-info/search?${searchParams.toString()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const results = await response.json();
      
      // Transform the results to match the expected format
      const transformedResults = results.map(item => ({
        id: item.id,
        last_name: item.last_name || item.surname,
        first_name: item.first_name || item.firstName,
        middle_name: item.middle_name || item.middleName,
        aka: item.alias_nickname || item.aka || 'N/A',
        date_of_birth: item.date_of_birth || item.dateOfBirth,
        current_cell: item.current_cell || item.currentCell
      }));
      
      setSearchResults(transformedResults);
      setIsLoading(false);
    } catch (error) {
      console.error('Error searching HR info records:', error);
      
      // Fallback to mock data if API fails
      const mockResults = [
        {
          id: 1,
          last_name: 'Santos',
          first_name: 'Juan',
          middle_name: 'Cruz',
          aka: 'Johnny'
        },
        {
          id: 2,
          last_name: 'Reyes',
          first_name: 'Ana',
          middle_name: 'Lopez',
          aka: 'Annie'
        }
      ];
      
      setSearchResults(mockResults);
      setIsLoading(false);
    }
  };

  const handleClearSearch = () => {
    setSearchData({
      lastName: '',
      firstName: '',
      middleName: '',
      aka: ''
    });
    setSearchResults([]);
    setCurrentPage(1);
  };

  // Pagination calculations
  const totalPages = Math.ceil(searchResults.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = searchResults.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    // Scroll to top of results
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectRecord = async (record) => {
    console.log('Initiating PDL selection process for:', record);
    setPdlDetailsLoading(true);
    
    try {
      // Fetch complete PDL record from hr_info table with cell relationship
      const response = await fetch(`${API_BASE_URL}/api/hr-info/${record.id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const fullRecord = await response.json();
        console.log('Full PDL record:', fullRecord);
        console.log('Cell ID:', fullRecord.cell_id);
        console.log('Cell data:', fullRecord.cell);
        console.log('Cell no:', fullRecord.cell_no);
        
        // Set the selected PDL for confirmation modal
        setSelectedPDLForConfirm(fullRecord);
        setShowConfirmModal(true);
      } else {
        console.error('Failed to fetch full PDL record');
        // Still show confirmation with basic info we have
        setSelectedPDLForConfirm(record);
        setShowConfirmModal(true);
      }
    } catch (error) {
      console.error('Error fetching full PDL record:', error);
      // Show confirmation with basic record info we have
      setSelectedPDLForConfirm(record);
      setShowConfirmModal(true);
    } finally {
      setPdlDetailsLoading(false);
    }
  };

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return 'N/A';
    
    try {
      const today = new Date();
      const birthDate = new Date(dateOfBirth);
      
      if (isNaN(birthDate.getTime())) {
        return 'N/A';
      }
      
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      
      return age.toString();
    } catch (error) {
      console.error('Error calculating age:', error);
      return 'N/A';
    }
  };

  const confirmSelection = () => {
    if (!selectedPDLForConfirm) return;
    
    console.log('=== PDL Confirmation Debug ===');
    console.log('selectedPDLForConfirm:', selectedPDLForConfirm);
    console.log('photo_2x2 field:', selectedPDLForConfirm.photo_2x2);
    console.log('All keys:', Object.keys(selectedPDLForConfirm));
    
    // Format PDL data with proper structure including photo
    const pdlDataForStorage = {
      id: selectedPDLForConfirm.id,
      fullName: `${selectedPDLForConfirm.first_name || ''} ${selectedPDLForConfirm.middle_name || ''} ${selectedPDLForConfirm.last_name || ''}`.trim(),
      alsoKnownAs: selectedPDLForConfirm.alias_nickname || selectedPDLForConfirm.aka || '',
      age: selectedPDLForConfirm.age || calculateAge(selectedPDLForConfirm.date_of_birth),
      currentCell: selectedPDLForConfirm.cell_no || selectedPDLForConfirm.cell?.cell_no || 'Unassigned',
      photo: selectedPDLForConfirm.photo_of_pdl || null
    };
    
    // Store the formatted PDL data for use in consultation
    localStorage.setItem('selectedPDL', JSON.stringify(pdlDataForStorage));
    
    console.log('=== PDL Photo Debug ===');
    console.log('Photo field from API (photo_of_pdl):', selectedPDLForConfirm.photo_of_pdl);
    console.log('Full photo URL:', pdlDataForStorage.photo);
    console.log('Complete PDL data for storage:', pdlDataForStorage);
    
    // Update the displayed selected PDL
    setSelectedPDL(pdlDataForStorage);
    
    // Close modal and show success
    setShowConfirmModal(false);
    alert(`PDL Selected Successfully!\n\n${selectedPDLForConfirm.first_name} ${selectedPDLForConfirm.last_name} has been selected for consultation.`);
    
    // Optional: Navigate to consultation form
    // navigate('/health-consultation', { state: { selectedPDL: selectedPDLForConfirm } });
  };

  const cancelSelection = () => {
    setShowConfirmModal(false);
    setSelectedPDLForConfirm(null);
  };

  const clearSelectedPDL = () => {
    setSelectedPDL(null);
    localStorage.removeItem('selectedPDL');
  };

  const confirmDelete = async () => {
    if (!recordToDelete) return;
    
    setIsDeleting(true);
    setDeleteError('');
    
    try {
      // Simulate API call - replace with actual delete endpoint
      setTimeout(() => {
        setSearchResults(prevResults => prevResults.filter(r => r.id !== recordToDelete.id));
        setDeleteSuccess(true);
        
        setTimeout(() => {
          setShowDeleteModal(false);
          setRecordToDelete(null);
          setDeleteSuccess(false);
        }, 1500);
        
        setIsDeleting(false);
      }, 1000);
      
    } catch (error) {
      console.error('Error deleting consultation record:', error);
      setDeleteError('Failed to delete the consultation record. Please try again.');
      setIsDeleting(false);
    }
  };

  return (
    <div className={`${styles.systemApp} ${isDarkMode ? '' : styles.lightMode}`}>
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
          <button 
            type="button" 
            className={styles.dashboardBtn}
            onClick={() => navigate('/dashboard')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 12L5 10M5 10L12 3L19 10M5 10V20C5 20.5523 5.44772 21 6 21H9M19 10L21 12M19 10V20C19 20.5523 18.5523 21 18 21H15M9 21C9.55228 21 10 20.5523 10 20V16C10 15.4477 10.4477 15 11 15H13C13.5523 15 14 15.4477 14 16V20C14 20.5523 14.4477 21 15 21M9 21H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Dashboard
          </button>
          <div className={styles.systemInfo}>
            <div className={styles.systemTime}>{currentTime.toLocaleTimeString()}</div>
            <div className={styles.systemUser}>{formatDate(currentTime)}</div>
          </div>
          <div className={styles.profileSection}>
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
                    <div className={styles.userName}>Administrator</div>
                    <div className={styles.userRole}>System Admin</div>
                  </div>
                </div>
                <div className={styles.dropdownDivider}></div>
                <button 
                  className={styles.dropdownItem}
                  onClick={toggleDarkMode}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {isDarkMode ? (
                      <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    ) : (
                      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    )}
                  </svg>
                  {isDarkMode ? 'Light Mode' : 'Dark Mode'}
                </button>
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

      {/* Main Content */}
      <main className={styles.mainContent}>
        <div className={styles.contentWrapper}>
          {/* Page Header */}
          <div className={styles.headerContainer}>
            <div className={styles.headerCard}>
              <h1 className={styles.mainTitle}>PDL Records Search</h1>
              <p className={styles.subTitle}>Search and manage PDL records</p>
            </div>
          </div>

          {/* Selected PDL Display */}
          {selectedPDL && (
            <div className={styles.selectedPdlContainer}>
              <div className={styles.selectedPdlCard}>
                <div className={styles.selectedPdlHeader}>
                  <div className={styles.selectedPdlHeaderTitle}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M16 21V19C16 17.9391 15.5786 16.9217 14.8284 16.1716C14.0783 15.4214 13.0609 15 12 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <circle cx="8.5" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                      <path d="M20 8V14M23 11H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    <h3>Selected PDL</h3>
                  </div>
                  <button 
                    type="button" 
                    onClick={clearSelectedPDL}
                    className={styles.clearPdlButton}
                    title="Clear selection"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </div>
                <div className={styles.selectedPdlContent}>
                  <div className={styles.selectedPdlInfo}>
                    <div className={styles.selectedPdlRow}>
                      <span className={styles.selectedPdlLabel}>Full Name:</span>
                      <span className={styles.selectedPdlValue}>{selectedPDL.fullName}</span>
                    </div>
                    <div className={styles.selectedPdlRow}>
                      <span className={styles.selectedPdlLabel}>Also Known As:</span>
                      <span className={styles.selectedPdlValue}>{selectedPDL.alsoKnownAs || 'N/A'}</span>
                    </div>
                    <div className={styles.selectedPdlRow}>
                      <span className={styles.selectedPdlLabel}>Age:</span>
                      <span className={styles.selectedPdlValue}>{selectedPDL.age}</span>
                    </div>
                    <div className={styles.selectedPdlRow}>
                      <span className={styles.selectedPdlLabel}>Current Cell:</span>
                      <span className={styles.selectedPdlValue}>{selectedPDL.currentCell || 'Unassigned'}</span>
                    </div>
                  </div>
                  <div className={styles.selectedPdlPhoto}>
                    {selectedPDL.photo ? (
                      <>
                        <img 
                          src={`/api/storage/${selectedPDL.photo}`} 
                          alt={selectedPDL.fullName}
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextSibling.style.display = 'flex';
                          }}
                        />
                        <div className={styles.photoPlaceholder} style={{display: 'none'}}>
                          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                          <span>No Photo</span>
                        </div>
                      </>
                    ) : (
                      <div className={styles.photoPlaceholder}>
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                          <span>No Photo</span>
                        </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Search Form Section */}
          <div className={`${styles.formSection} ${styles.searchFormSection}`}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionIcon}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                  <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </div>
              <h2 className={styles.sectionTitle}>Search Criteria</h2>
            </div>
            
            <form onSubmit={handleSearch} className={styles.searchForm}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Last Name</label>
                  <input 
                    type="text" 
                    name="lastName" 
                    value={searchData.lastName} 
                    onChange={handleInputChange} 
                    className={styles.formInput} 
                    placeholder="Enter last name"
                    autoComplete="off" 
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>First Name</label>
                  <input 
                    type="text" 
                    name="firstName" 
                    value={searchData.firstName} 
                    onChange={handleInputChange} 
                    className={styles.formInput} 
                    placeholder="Enter first name"
                    autoComplete="off" 
                  />
                </div>
              </div>
              
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Middle Name</label>
                  <input 
                    type="text" 
                    name="middleName" 
                    value={searchData.middleName} 
                    onChange={handleInputChange} 
                    className={styles.formInput} 
                    placeholder="Enter middle name"
                    autoComplete="off" 
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>AKA</label>
                  <input 
                    type="text" 
                    name="aka" 
                    value={searchData.aka} 
                    onChange={handleInputChange} 
                    className={styles.formInput} 
                    placeholder="Also Known As"
                    autoComplete="off" 
                  />
                </div>
              </div>
              
              <div className={styles.formActions}>
                <button 
                  type="button" 
                  onClick={handleClearSearch} 
                  className={styles.clearButton}
                  disabled={isLoading}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Clear
                </button>
                <button 
                  type="submit" 
                  className={styles.searchButton}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <div className={styles.spinner}></div>
                      Searching...
                    </>
                  ) : (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                        <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                      Search PDL
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Search Results Section */}
          {searchResults.length > 0 && (
            <div className={styles.resultsTableCard}>
              <div className={styles.tableCardHeader}>
                <h3>Search Results</h3>
                <span className={styles.recordCount}>Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, searchResults.length)} of {searchResults.length}</span>
              </div>
              
              <div className={styles.tableWrapper}>
                <table className={styles.resultsTable}>
                  <thead>
                    <tr>
                      <th>Current Cell</th>
                      <th>Last Name</th>
                      <th>First Name</th>
                      <th>Middle Name</th>
                      <th>AKA</th>
                      <th>Age</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentItems.map((record) => (
                      <tr key={record.id}>
                        <td>
                          <span className={styles.cellBadge}>
                            {record.current_cell || 'UNASSIGNED'}
                          </span>
                        </td>
                        <td>{record.last_name}</td>
                        <td>{record.first_name}</td>
                        <td>{record.middle_name}</td>
                        <td>{record.aka || 'N/A'}</td>
                        <td>{calculateAge(record.date_of_birth)}</td>
                        <td>
                          <button 
                            onClick={() => handleSelectRecord(record)} 
                            className={styles.selectButton}
                            title="Select Record"
                            disabled={pdlDetailsLoading}
                          >
                            {pdlDetailsLoading ? (
                              <>
                                <div className={styles.spinner}></div>
                                Loading...
                              </>
                            ) : (
                              <>
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2"/>
                                </svg>
                                Select
                              </>
                            )}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className={styles.paginationContainer}>
                  <button 
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    className={styles.paginationButton}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Previous
                  </button>
                  
                  <div className={styles.paginationNumbers}>
                    {[...Array(totalPages)].map((_, index) => {
                      const pageNumber = index + 1;
                      // Show first page, last page, current page, and pages around current
                      if (
                        pageNumber === 1 ||
                        pageNumber === totalPages ||
                        (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                      ) {
                        return (
                          <button
                            key={pageNumber}
                            onClick={() => handlePageChange(pageNumber)}
                            className={`${styles.paginationNumber} ${currentPage === pageNumber ? styles.active : ''}`}
                          >
                            {pageNumber}
                          </button>
                        );
                      } else if (
                        pageNumber === currentPage - 2 ||
                        pageNumber === currentPage + 2
                      ) {
                        return <span key={pageNumber} className={styles.paginationEllipsis}>...</span>;
                      }
                      return null;
                    })}
                  </div>
                  
                  <button 
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                    className={styles.paginationButton}
                  >
                    Next
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* PDL Selection Confirmation Modal */}
      {showConfirmModal && selectedPDLForConfirm && (
        <div className={styles.modalOverlay}>
          <div className={styles.confirmModalContent}>
            <div className={styles.modalHeader}>
              <h3>Confirm PDL Selection</h3>
              <button onClick={cancelSelection} className={styles.closeButton}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
            
            <div className={styles.modalBody}>
              <div className={styles.confirmMessage}>
                <p>Are you sure you want to select this PDL for consultation?</p>
              </div>
              
              <div className={styles.pdlDetailsCard}>
                {/* PDL Photo Section */}
                <div className={styles.pdlPhotoSection}>
                  {selectedPDLForConfirm.photo_of_pdl ? (
                    <img 
                      src={`/api/storage/${selectedPDLForConfirm.photo_of_pdl}`} 
                      alt="PDL"
                      className={styles.pdlPhoto}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className={styles.pdlPhotoPlaceholder} style={{display: selectedPDLForConfirm.photo_of_pdl ? 'none' : 'flex'}}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                      <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                    <span>No Photo</span>
                  </div>
                </div>

                {/* PDL Details */}
                <div className={styles.pdlDetailsGrid}>
                  <div className={styles.pdlDetailItem}>
                    <label>Full Name:</label>
                    <span>
                      {selectedPDLForConfirm.last_name}, {selectedPDLForConfirm.first_name} 
                      {selectedPDLForConfirm.middle_name && ` ${selectedPDLForConfirm.middle_name}`}
                    </span>
                  </div>

                  <div className={styles.pdlDetailItem}>
                    <label>AKA / Alias:</label>
                    <span>{selectedPDLForConfirm.alias_nickname || selectedPDLForConfirm.aka || 'N/A'}</span>
                  </div>

                  <div className={styles.pdlDetailItem}>
                    <label>Sex:</label>
                    <span>{selectedPDLForConfirm.sex || 'N/A'}</span>
                  </div>

                  <div className={styles.pdlDetailItem}>
                    <label>Age:</label>
                    <span>{calculateAge(selectedPDLForConfirm.date_of_birth)} years old</span>
                  </div>

                  <div className={styles.pdlDetailItem}>
                    <label>Civil Status:</label>
                    <span>{selectedPDLForConfirm.civil_status || 'N/A'}</span>
                  </div>

                  <div className={styles.pdlDetailItem}>
                    <label>Current Cell:</label>
                    <span>
                      {selectedPDLForConfirm.cell?.cell_no || 'Unassigned'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className={styles.confirmActions}>
                <button 
                  onClick={cancelSelection} 
                  className={styles.cancelConfirmButton}
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmSelection} 
                  className={styles.confirmSelectButton}
                >
                  Confirm Selection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>Confirm Deletion</h3>
            </div>
            <div className={styles.modalBody}>
              {deleteSuccess ? (
                <div className={styles.successMessage}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="#10b981" strokeWidth="2"/>
                  </svg>
                  <p>Consultation record deleted successfully!</p>
                </div>
              ) : (
                <>
                  <p>Are you sure you want to delete the consultation record for:</p>
                  <div className={styles.recordInfo}>
                    <strong>{recordToDelete?.last_name}, {recordToDelete?.first_name}</strong>
                    <br />
                    Patient ID: {recordToDelete?.patient_id}
                  </div>
                  {deleteError && (
                    <div className={styles.errorMessage}>{deleteError}</div>
                  )}
                  <div className={styles.modalActions}>
                    <button 
                      onClick={() => setShowDeleteModal(false)} 
                      className={styles.cancelButton}
                      disabled={isDeleting}
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={confirmDelete} 
                      className={styles.confirmDeleteButton}
                      disabled={isDeleting}
                    >
                      {isDeleting ? (
                        <>
                          <div className={styles.spinner}></div>
                          Deleting...
                        </>
                      ) : (
                        'Delete Record'
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Theme Change Confirmation Modal */}
      {showThemeModal && (
        <div className={styles.modalOverlay} onClick={cancelThemeChange}>
          <div className={styles.confirmModalContent} onClick={(e) => e.stopPropagation()} style={{
            maxWidth: '400px',
            border: '1px solid #3b82f6'
          }}>
            <div className={styles.modalHeader} style={{
              background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
              borderBottom: '1px solid rgba(59, 130, 246, 0.3)'
            }}>
              <h3>🎨 Change Theme</h3>
              <button 
                className={styles.closeButton}
                onClick={cancelThemeChange}
              >
                ×
              </button>
            </div>
            
            <div className={styles.modalBody} style={{ textAlign: 'center', padding: '2rem' }}>
              <div style={{
                fontSize: '3rem',
                marginBottom: '1rem'
              }}>
                {pendingTheme ? '🌙' : '☀️'}
              </div>
              <p style={{ 
                fontSize: '1.1rem',
                marginBottom: '0.5rem',
                color: isDarkMode ? '#e2e8f0' : '#1e293b',
                fontWeight: 600
              }}>
                Switch to {pendingTheme ? 'Dark' : 'Light'} Mode?
              </p>
              <p style={{ 
                fontSize: '0.875rem',
                color: isDarkMode ? '#94a3b8' : '#64748b',
                marginBottom: '1.5rem'
              }}>
                Your preference will be saved
              </p>
            </div>
            
            <div className={styles.confirmActions}>
              <button 
                className={styles.cancelConfirmButton}
                onClick={cancelThemeChange}
              >
                Cancel
              </button>
              <button 
                className={styles.confirmSelectButton}
                onClick={confirmThemeChange}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ConsultSearch;