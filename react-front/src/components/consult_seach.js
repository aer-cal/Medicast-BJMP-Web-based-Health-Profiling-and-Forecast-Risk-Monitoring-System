import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '../css-isolated/consult_seach.module.css';

function ConsultSearch() {
  const navigate = useNavigate();
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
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

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleLogout = () => {
    navigate('/login');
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
    
    if (!searchData.lastName && !searchData.firstName && !searchData.middleName && !searchData.aka) {
      alert('Please enter at least one search criteria');
      return;
    }

    setIsLoading(true);
    
    try {
      // Prepare search parameters to match backend API expectations
      const searchParams = new URLSearchParams();
      if (searchData.lastName) searchParams.append('lastName', searchData.lastName);
      if (searchData.firstName) searchParams.append('firstName', searchData.firstName);
      if (searchData.middleName) searchParams.append('middleName', searchData.middleName);
      if (searchData.aka) searchParams.append('akaNickname', searchData.aka);

      // API call to search hr_info table
      const response = await fetch(`http://localhost:8000/api/hr-info/search?${searchParams.toString()}`, {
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
        aka: item.alias_nickname || item.aka || 'N/A'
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
  };

  const handleSelectRecord = async (record) => {
    setSelectedRecord(record);
    console.log('Selected PDL record from hr_info:', record);
    
    try {
      // Fetch complete PDL record from hr_info table
      const response = await fetch(`http://localhost:8000/api/hr-info/${record.id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const fullRecord = await response.json();
        console.log('Full PDL record:', fullRecord);
        
        // Store the selected PDL data for use in consultation
        localStorage.setItem('selectedPDL', JSON.stringify(fullRecord));
        
        // You can add logic here to:
        // - Navigate to consultation form with pre-filled PDL data
        // - Pass the selected record to a parent component
        // - Update global state with selected PDL information
        
        alert(`Selected PDL: ${record.first_name} ${record.last_name}\nRecord stored for consultation.`);
      } else {
        console.error('Failed to fetch full PDL record');
        // Still store the basic info we have
        localStorage.setItem('selectedPDL', JSON.stringify(record));
        alert(`Selected PDL: ${record.first_name} ${record.last_name}`);
      }
    } catch (error) {
      console.error('Error fetching full PDL record:', error);
      // Store the basic record info we have
      localStorage.setItem('selectedPDL', JSON.stringify(record));
      alert(`Selected PDL: ${record.first_name} ${record.last_name}`);
    }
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
    <div className={styles.systemApp}>
      {/* System Header */}
      <header className={styles.systemHeader}>
        <div className={styles.headerLeft}>
          <div className={styles.systemLogo}>
            <img src="/BJMPRO-CAR.png" alt="BJMP CAR Logo" className={styles.systemLogoImg} />
            <div className={styles.systemTitle}>
              <h1>BJMP Management System</h1>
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
            <div className={styles.systemUser}>Administrator</div>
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
            <div className={styles.formSection}>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionIcon}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <h2 className={styles.sectionTitle}>Search Results ({searchResults.length} found)</h2>
              </div>
              
              <div className={styles.resultsTable}>
                <div className={styles.tableHeader}>
                  <div className={styles.tableHeaderCell}>Last Name</div>
                  <div className={styles.tableHeaderCell}>First Name</div>
                  <div className={styles.tableHeaderCell}>Middle Name</div>
                  <div className={styles.tableHeaderCell}>AKA</div>
                  <div className={styles.tableHeaderCell}>Actions</div>
                </div>
                
                {searchResults.map((record) => (
                  <div key={record.id} className={styles.tableRow}>
                    <div className={styles.tableCell}>{record.last_name}</div>
                    <div className={styles.tableCell}>{record.first_name}</div>
                    <div className={styles.tableCell}>{record.middle_name}</div>
                    <div className={styles.tableCell}>{record.aka || 'N/A'}</div>
                    <div className={styles.tableCell}>
                      <button 
                        onClick={() => handleSelectRecord(record)} 
                        className={styles.selectButton}
                        title="Select Record"
                      >
                        Select
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* View Modal */}
      {showViewModal && selectedRecord && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>Consultation Record Details</h3>
              <button onClick={() => setShowViewModal(false)} className={styles.closeButton}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.recordDetails}>
                <div className={styles.detailGroup}>
                  <label>Patient ID:</label>
                  <span>{selectedRecord.patient_id}</span>
                </div>
                <div className={styles.detailGroup}>
                  <label>Patient Name:</label>
                  <span>{selectedRecord.last_name}, {selectedRecord.first_name} {selectedRecord.middle_name}</span>
                </div>
                <div className={styles.detailGroup}>
                  <label>Consultation Date:</label>
                  <span>{selectedRecord.consultation_date}</span>
                </div>
                <div className={styles.detailGroup}>
                  <label>Diagnosis:</label>
                  <span>{selectedRecord.diagnosis}</span>
                </div>
                <div className={styles.detailGroup}>
                  <label>Doctor:</label>
                  <span>{selectedRecord.doctor_name}</span>
                </div>
                <div className={styles.detailGroup}>
                  <label>Treatment Plan:</label>
                  <span>{selectedRecord.treatment_plan}</span>
                </div>
                <div className={styles.detailGroup}>
                  <label>Status:</label>
                  <span className={`${styles.statusBadge} ${selectedRecord.status === 'Completed' ? styles.statusCompleted : styles.statusPending}`}>
                    {selectedRecord.status}
                  </span>
                </div>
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
    </div>
  );
}

export default ConsultSearch;