import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
// Use CSS modules for isolated styling
import pdlSearchStyles from '../css-isolated/pdl_health_record_search.module.css';
import modalStyles from '../css-isolated/pdl_health_record_modal.module.css';

function PdlHealthRecordSearch() {
  const navigate = useNavigate();
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isModalLoading, setIsModalLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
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
    akaNickname: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchData(prev => ({
      ...prev,
      [name]: value
    }));
  };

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

  const handleLogout = () => {
    console.log('Logout clicked');
    navigate('/');
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDropdownOpen && !event.target.closest('.profile-section')) {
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
      const response = await fetch(`/api/hr-info/search?${queryParams}`);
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
      const response = await fetch(`http://localhost:8000/api/hr-info/${record.id}`);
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

  const handleUpdate = async (record) => {
    setIsModalLoading(true);
    try {
      // Fetch complete record data including all related information
      const response = await fetch(`http://localhost:8000/api/hr-info/${record.id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch record data');
      }
      const fullRecord = await response.json();
      console.log('Full HR record data for editing:', fullRecord);
      
      // Navigate to HR wizard with the record data and edit mode
      navigate('/pdl-health-wizard', { 
        state: { 
          mode: 'edit', 
          recordId: record.id,
          initialData: fullRecord 
        } 
      });
    } catch (error) {
      console.error('Error fetching HR record for update:', error);
      alert('Failed to load record data for editing. Please try again.');
    } finally {
      setIsModalLoading(false);
    }
  };

  const handleDelete = (record) => {
    setRecordToDelete(record);
    setShowDeleteModal(true);
    setDeleteError('');
    setDeleteSuccess(false);
  };

  const confirmDelete = async () => {
    if (!recordToDelete) return;
    
    setIsDeleting(true);
    setDeleteError('');
    
    try {
      const response = await fetch(`/api/hr-info/${recordToDelete.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete the record.');
      }

      // Remove the deleted record from the state
      setSearchResults(prevResults => prevResults.filter(r => r.id !== recordToDelete.id));
      setDeleteSuccess(true);
      
      // Auto-close modal after success
      setTimeout(() => {
        setShowDeleteModal(false);
        setRecordToDelete(null);
        setDeleteSuccess(false);
      }, 1500);

    } catch (error) {
      console.error('Error deleting record:', error);
      setDeleteError('Failed to delete the record. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setRecordToDelete(null);
    setDeleteError('');
    setDeleteSuccess(false);
  };

  return (
    <div className={pdlSearchStyles.systemApp}>
      {/* System Header */}
      <header className={pdlSearchStyles.systemHeader}>
        <div className={pdlSearchStyles.headerLeft}>
          <div className={pdlSearchStyles.systemLogo}>
            <img src="/BJMPRO-CAR.png" alt="BJMP CAR Logo" className={pdlSearchStyles.systemLogoImg} />
            <div className={pdlSearchStyles.systemTitle}>
              <h1>BJMP Management System</h1>
              <p>Bureau of Jail Management and Penology</p>
            </div>
          </div>
        </div>
        <div className={pdlSearchStyles.headerRight}>
          <div className={pdlSearchStyles.systemInfo}>
            <div className={pdlSearchStyles.systemTime}>{currentTime.toLocaleTimeString()}</div>
            <div className={pdlSearchStyles.systemUser}>Administrator</div>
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
                    <div className={pdlSearchStyles.userName}>Administrator</div>
                    <div className={pdlSearchStyles.userRole}>System Admin</div>
                  </div>
                </div>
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
          <button onClick={() => navigate('/')} className={pdlSearchStyles.jbrBackBtn}>← Back to Home</button>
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
                  <span className={pdlSearchStyles.searchSpinner}></span>
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span>Search Records</span>
                </>
              )}
            </button>
            
            <button 
              type="button" 
              className={pdlSearchStyles.clearButton}
              onClick={() => setSearchData({ lastName: '', firstName: '', middleName: '', akaNickname: '' })}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span>Clear</span>
            </button>
          </div>
        </form>
      </div>

      {/* Search Results */}
      <div className={pdlSearchStyles.resultsSection}>
        <div className={pdlSearchStyles.resultsHeader}>
          <div className={pdlSearchStyles.resultsHeaderIcon}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className={pdlSearchStyles.resultsHeaderText}>
            <h3>Search Results</h3>
            <p>{searchResults.length > 0 ? `Found ${searchResults.length} record${searchResults.length !== 1 ? 's' : ''}` : 'No records found'}</p>
          </div>
        </div>
        
        <div className={pdlSearchStyles.resultsContainer}>
          {isLoading ? (
            <div className={pdlSearchStyles.loadingState}>
              <div className={pdlSearchStyles.loadingSpinner}></div>
              <p>Searching health records...</p>
            </div>
          ) : searchResults.length > 0 ? (
            <div className={pdlSearchStyles.resultsTableContainer}>
              <table className={pdlSearchStyles.resultsTable}>
            <thead>
              <tr>
                <th className={pdlSearchStyles.tableHeader}>Patient</th>
                <th className={pdlSearchStyles.tableHeader}>Last Name</th>
                <th className={pdlSearchStyles.tableHeader}>First Name</th>
                <th className={pdlSearchStyles.tableHeader}>Middle Name</th>
                <th className={pdlSearchStyles.tableHeader}>AKA/Nickname</th>
                <th className={pdlSearchStyles.tableHeader}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {searchResults.map((record) => (
                <tr key={record.id} className={pdlSearchStyles.tableRow}>
                  <td className={pdlSearchStyles.tableCell}>
                    <div className={pdlSearchStyles.patientCell}>
                      <div className={pdlSearchStyles.patientAvatar}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                    </div>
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
                    <div className={pdlSearchStyles.actionButtons}>
                      <button 
                        onClick={() => handleView(record)} 
                        className={`${pdlSearchStyles.actionButton} ${pdlSearchStyles.viewButton}`}
                        title="View Record"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M1 12S5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span>View</span>
                      </button>
                      
                      <button 
                        onClick={() => handleUpdate(record)} 
                        className={`${pdlSearchStyles.actionButton} ${pdlSearchStyles.updateButton}`}
                        title="Update Record"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M18.5 2.50023C18.8978 2.1024 19.4374 1.87891 20 1.87891C20.5626 1.87891 21.1022 2.1024 21.5 2.50023C21.8978 2.89805 22.1213 3.43762 22.1213 4.00023C22.1213 4.56284 21.8978 5.1024 21.5 5.50023L12 15.0002L8 16.0002L9 12.0002L18.5 2.50023Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span>Update</span>
                      </button>
                      
                      <button 
                        onClick={() => handleDelete(record)} 
                        className={`${pdlSearchStyles.actionButton} ${pdlSearchStyles.deleteButton}`}
                        title="Delete Record"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <polyline points="3,6 5,6 21,6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span>Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
              </table>
            </div>
          ) : (
            <div className={pdlSearchStyles.emptyState}>
              <div className={pdlSearchStyles.emptyStateIcon}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h4>No Health Records Found</h4>
              <p>Try adjusting your search criteria or check if the patient information is correct.</p>
            </div>
          )}
        </div>
      </div>

      {/* View Modal */}
      {showViewModal && (
        <div className={modalStyles.phrModalOverlay}>
          <div className={modalStyles.phrModalContent}>
            <div className={modalStyles.phrModalHeader}>
              <div className={modalStyles.phrHeaderLeft}>
                <div className={modalStyles.phrLogo}>🏛️</div>
                <div className={modalStyles.phrHeaderText}>
                  <h4>Republic of the Philippines</h4>
                  <h5>BUREAU OF JAIL MANAGEMENT AND PENOLOGY</h5>
                </div>
              </div>
              <button className={modalStyles.phrCloseBtn} onClick={closeModal}>×</button>
            </div>

            <div className={modalStyles.phrModalBody}>
              {isModalLoading ? (
                <div style={{ textAlign: 'center', padding: '50px' }}>Loading...</div>
              ) : selectedRecord && (
                <>
                  <div className={modalStyles.phrModalTitle}>PDL HEALTH RECORD</div>
                  
                  {/* Page Navigation */}
                  <div className={modalStyles.phrPageNavigation}>
                    <button 
                      className={`${modalStyles.phrPageBtn} ${currentPage === 1 ? modalStyles.active : ''}`}
                      onClick={() => setCurrentPage(1)}
                    >
                      Page 1
                    </button>
                    <button 
                      className={`${modalStyles.phrPageBtn} ${currentPage === 2 ? modalStyles.active : ''}`}
                      onClick={() => setCurrentPage(2)}
                    >
                      Page 2
                    </button>
                  </div>

                  {/* Page 1 Content */}
                  {currentPage === 1 && (
                    <>
                      <div className="phr-section">
                        <div className="phr-section-title">I. Basic Information</div>
                    <div className="phr-grid">
                      <div className="phr-field-group">
                        <label>Last Name</label>
                        <div className="phr-field-value">{selectedRecord.last_name || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>First Name</label>
                        <div className="phr-field-value">{selectedRecord.first_name || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Middle Name</label>
                        <div className="phr-field-value">{selectedRecord.middle_name || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Alias/Nickname</label>
                        <div className="phr-field-value">{selectedRecord.alias_nickname || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Sex</label>
                        <div className="phr-field-value">{selectedRecord.sex || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Age</label>
                        <div className="phr-field-value">{selectedRecord.age || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Civil Status</label>
                        <div className="phr-field-value">{selectedRecord.civil_status || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Educational Attainment</label>
                        <div className="phr-field-value">{selectedRecord.educ_attainment || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Date of Birth</label>
                        <div className="phr-field-value">{selectedRecord.date_of_birth || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Place of Birth</label>
                        <div className="phr-field-value">{selectedRecord.place_of_birth || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Date of Commitment</label>
                        <div className="phr-field-value">{selectedRecord.date_of_commitment || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Name of Jail</label>
                        <div className="phr-field-value">{selectedRecord.name_of_jail || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Origin Lock-up</label>
                        <div className="phr-field-value">{selectedRecord.origin_lock_up || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Philhealth No.</label>
                        <div className="phr-field-value">{selectedRecord.philhealth_no || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Case No.</label>
                        <div className="phr-field-value">{selectedRecord.case_no || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Contact Person</label>
                        <div className="phr-field-value">{selectedRecord.name_of_contact_person || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Relationship</label>
                        <div className="phr-field-value">{selectedRecord.relationship || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Contact Address</label>
                        <div className="phr-field-value">{selectedRecord.add_of_contact_person || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Contact Phone/Email</label>
                        <div className="phr-field-value">{selectedRecord.phone_email || 'N/A'}</div>
                      </div>
                    </div>
                  </div>

                  <div className="phr-section">
                    <div className="phr-section-title">II. Initial Health Assessment</div>
                    <div className="phr-grid">
                      <div className="phr-field-group">
                        <label>Present Health Condition</label>
                        <div className="phr-field-value">{selectedRecord.medical_history?.present_health_condition || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Blood Type</label>
                        <div className="phr-field-value">{selectedRecord.medical_history?.blood_type || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Pediatric History</label>
                        <div className="phr-field-value">{selectedRecord.medical_history?.pediatric_history || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Major Adult Illnesses</label>
                        <div className="phr-field-value">{selectedRecord.medical_history?.major_adult_illnesses || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Major Surgeries</label>
                        <div className="phr-field-value">{selectedRecord.medical_history?.major_surgeries || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Serious Physical Injuries</label>
                        <div className="phr-field-value">{selectedRecord.medical_history?.serious_physical_injuries || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Limitations in Motion</label>
                        <div className="phr-field-value">{selectedRecord.medical_history?.limit_in_range_of_motion || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Medications History</label>
                        <div className="phr-field-value">{selectedRecord.medical_history?.medications_history || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>History of Transfusions</label>
                        <div className="phr-field-value">{selectedRecord.medical_history?.history_of_transfussions || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Mental/Emotional Problems</label>
                        <div className="phr-field-value">{selectedRecord.medical_history?.mental_emotional_problems || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Allergies</label>
                        <div className="phr-field-value">{selectedRecord.medical_history?.allergies || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Family History - Others</label>
                        <div className="phr-field-value">{selectedRecord.medical_history?.fm_others || 'N/A'}</div>
                      </div>
                    </div>
                  </div>

                  <div className="phr-section">
                    <div className="phr-section-title">III. Psychiatric History</div>
                    <div className="phr-grid">
                      <div className="phr-field-group">
                        <label>Consulted Psychiatrist</label>
                        <div className="phr-field-value">{selectedRecord.psychiatric_history?.consulted_psychiatrist ? 'Yes' : 'No'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Consultation Date</label>
                        <div className="phr-field-value">{selectedRecord.psychiatric_history?.consultation_date || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Confined in Facility</label>
                        <div className="phr-field-value">{selectedRecord.psychiatric_history?.confined ? 'Yes' : 'No'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Confinement Date</label>
                        <div className="phr-field-value">{selectedRecord.psychiatric_history?.confinement_date || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Confinement Place</label>
                        <div className="phr-field-value">{selectedRecord.psychiatric_history?.confinement_place || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Diagnosis</label>
                        <div className="phr-field-value">{selectedRecord.psychiatric_history?.diagnosis || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Medication Taken</label>
                        <div className="phr-field-value">{selectedRecord.psychiatric_history?.medication || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>ARV Treatment</label>
                        <div className="phr-field-value">{selectedRecord.psychiatric_history?.arv_treatment ? 'Yes' : 'No'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>ARV Start Date</label>
                        <div className="phr-field-value">{selectedRecord.psychiatric_history?.arv_start || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>ARV Place</label>
                        <div className="phr-field-value">{selectedRecord.psychiatric_history?.arv_place || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>OB/GYNE - LMP</label>
                        <div className="phr-field-value">{selectedRecord.psychiatric_history?.lmp || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>OB/GYNE - G/P</label>
                        <div className="phr-field-value">{`${selectedRecord.psychiatric_history?.g_gravida || ''} / ${selectedRecord.psychiatric_history?.p_para || ''}`}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Vaccines</label>
                        <div className="phr-field-value">{selectedRecord.psychiatric_history?.vaccines || 'N/A'}</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="phr-section">
                    <div className="phr-section-title">IV. Alcohol, Smoking, and Drugs History</div>
                    <div className="phr-grid">
                      <div className="phr-field-group">
                        <label>Alcohol Drinker</label>
                        <div className="phr-field-value">{selectedRecord.drugs_history?.alcohol_drinker ? 'Yes' : 'No'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Alcohol Age of Onset</label>
                        <div className="phr-field-value">{selectedRecord.drugs_history?.alcohol_age_at_onset || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Frequency (Alcohol)</label>
                        <div className="phr-field-value">{selectedRecord.drugs_history?.use_per_week || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Type of Drinks</label>
                        <div className="phr-field-value">{selectedRecord.drugs_history?.type_of_drinks || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Volume of Alcohol</label>
                        <div className="phr-field-value">{selectedRecord.drugs_history?.volume_of_alcohol || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Smoking Status</label>
                        <div className="phr-field-value">{selectedRecord.drugs_history?.smoking || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Smoking Age of Onset</label>
                        <div className="phr-field-value">{selectedRecord.drugs_history?.smoking_age_at_onset || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Cigarettes a Day</label>
                        <div className="phr-field-value">{selectedRecord.drugs_history?.cigarette_a_day || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Use of Illicit Drugs</label>
                        <div className="phr-field-value">{selectedRecord.drugs_history?.use_drugs ? 'Yes' : 'No'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Drugs Age of Onset</label>
                        <div className="phr-field-value">{selectedRecord.drugs_history?.drugs_age_at_onset || 'N/A'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Injecting Drugs</label>
                        <div className="phr-field-value">{selectedRecord.drugs_history?.injecting_drugs ? 'Yes' : 'No'}</div>
                      </div>
                      <div className="phr-field-group">
                        <label>Uses More Than One Drug</label>
                        <div className="phr-field-value">{selectedRecord.drugs_history?.use_more_than_one_drugs ? 'Yes' : 'No'}</div>
                      </div>
                    </div>
                    <h5 style={{marginTop: '2rem', marginBottom: '1rem'}}>Drug Use Details</h5>
                    <table className="phr-table">
                      <thead>
                        <tr>
                          <th>Type</th>
                          <th>Drug</th>
                          <th>Frequency</th>
                          <th>Last Intake</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>Primary</td>
                          <td>{selectedRecord.drugs_history?.primary_use || 'N/A'}</td>
                          <td>{selectedRecord.drugs_history?.pri_frequency || 'N/A'}</td>
                          <td>{selectedRecord.drugs_history?.pri_last_intake || 'N/A'}</td>
                        </tr>
                        <tr>
                          <td>Secondary</td>
                          <td>{selectedRecord.drugs_history?.secondary_use || 'N/A'}</td>
                          <td>{selectedRecord.drugs_history?.sec_frequency || 'N/A'}</td>
                          <td>{selectedRecord.drugs_history?.sec_last_intake || 'N/A'}</td>
                        </tr>
                        <tr>
                          <td>Other</td>
                          <td>{selectedRecord.drugs_history?.other_use || 'N/A'}</td>
                          <td>{selectedRecord.drugs_history?.oth_frequency || 'N/A'}</td>
                          <td>{selectedRecord.drugs_history?.oth_last_intake || 'N/A'}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                    </>
                  )}

                  {/* Page 2 Content */}
                  {currentPage === 2 && (
                    <>
                      <div className="phr-section">
                        <div className="phr-section-title">B. PHYSICAL EXAMINATION ON ARRIVAL</div>
                        <div className="phr-grid">
                          <div className="phr-field-group">
                            <label>Temperature (°C)</label>
                            <div className="phr-field-value">{selectedRecord.hr_b_physical_examination?.temp || 'N/A'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>BP (mmHg)</label>
                            <div className="phr-field-value">{selectedRecord.hr_b_physical_examination?.bp || 'N/A'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>HR (bpm)</label>
                            <div className="phr-field-value">{selectedRecord.hr_b_physical_examination?.hr || 'N/A'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>RR (cpm)</label>
                            <div className="phr-field-value">{selectedRecord.hr_b_physical_examination?.rr || 'N/A'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Height (m)</label>
                            <div className="phr-field-value">{selectedRecord.hr_b_physical_examination?.height || 'N/A'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Weight (kg)</label>
                            <div className="phr-field-value">{selectedRecord.hr_b_physical_examination?.weight || 'N/A'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>BMI (kg/m²)</label>
                            <div className="phr-field-value">{selectedRecord.hr_b_physical_examination?.bmi || 'N/A'}</div>
                          </div>
                        </div>

                        <h5 style={{marginTop: '2rem', marginBottom: '1rem'}}>Physical Examination Findings</h5>
                        <div className="phr-grid">
                          <div className="phr-field-group">
                            <label>General Appearance</label>
                            <div className="phr-field-value">{selectedRecord.hr_b_physical_examination?.general_appearance ? 'Abnormal' : 'Normal'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Head, Eyes, Ears, Nose and Throat</label>
                            <div className="phr-field-value">{selectedRecord.hr_b_physical_examination?.head ? 'Abnormal' : 'Normal'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Neck</label>
                            <div className="phr-field-value">{selectedRecord.hr_b_physical_examination?.neck ? 'Abnormal' : 'Normal'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Chest/Lungs</label>
                            <div className="phr-field-value">{selectedRecord.hr_b_physical_examination?.chest ? 'Abnormal' : 'Normal'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Heart</label>
                            <div className="phr-field-value">{selectedRecord.hr_b_physical_examination?.heart ? 'Abnormal' : 'Normal'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Abdomen</label>
                            <div className="phr-field-value">{selectedRecord.hr_b_physical_examination?.abdomen ? 'Abnormal' : 'Normal'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Genito-urinary</label>
                            <div className="phr-field-value">{selectedRecord.hr_b_physical_examination?.genito_urinary ? 'Abnormal' : 'Normal'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Musculo-skeletal</label>
                            <div className="phr-field-value">{selectedRecord.hr_b_physical_examination?.musculo_skeletal ? 'Abnormal' : 'Normal'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Extremities</label>
                            <div className="phr-field-value">{selectedRecord.hr_b_physical_examination?.extremities ? 'Abnormal' : 'Normal'}</div>
                          </div>
                          <div className="phr-field-group" style={{ gridColumn: '1 / -1' }}>
                            <label>Other Significant Findings</label>
                            <div className="phr-field-value">{selectedRecord.hr_b_physical_examination?.other_findings || 'N/A'}</div>
                          </div>
                          <div className="phr-field-group" style={{ gridColumn: '1 / -1' }}>
                            <label>Detailed Findings</label>
                            <div className="phr-field-value">{selectedRecord.hr_b_physical_examination?.detailed_findings || 'N/A'}</div>
                          </div>
                        </div>
                      </div>

                      <div className="phr-section">
                        <div className="phr-section-title">C. TB ENTRY SCREENING CHECKLIST</div>
                        <div className="phr-grid">
                          <div className="phr-field-group">
                            <label>Unexplained Cough</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_screening?.unexplained_cough ? 'Yes' : 'No'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>BMI &lt; 18.5</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_screening?.bmi_low ? 'Yes' : 'No'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Known Medical Condition</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_screening?.known_medical_condition || 'N/A'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Blood-streaked Sputum</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_screening?.blood_streaked_sputum ? 'Yes' : 'No'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Weight Loss</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_screening?.weight_loss ? 'Yes' : 'No'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Persistent Fever</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_screening?.persistent_fever ? 'Yes' : 'No'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Chest X-ray Suggestion of TB</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_screening?.xray_suggestion ? 'Yes' : 'No'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>History of Previous TB Treatment</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_screening?.tb_treatment_history ? 'Yes' : 'No'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>TB Treatment Specify</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_screening?.tb_tratment_specify || 'N/A'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Exposure to TB</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_screening?.exposure_to_tb ? 'Yes' : 'No'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Exposure Specify</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_screening?.exposure_specify || 'N/A'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Remarks</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_screening?.remarks || 'N/A'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Final Result</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_screening?.final_result || 'N/A'}</div>
                          </div>
                        </div>
                      </div>

                      <div className="phr-section">
                        <div className="phr-section-title">Conclusion</div>
                        <div className="phr-grid">
                          <div className="phr-field-group">
                            <label>No Physical Injury</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_conclusion?.no_physical_injury ? 'Yes' : 'No'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>No Skin Markings</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_conclusion?.no_skin_markings ? 'Yes' : 'No'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Practically Healthy</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_conclusion?.practically_healthy ? 'Yes' : 'No'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Require SBJRT</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_conclusion?.require_sbjrt ? 'Yes' : 'No'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Require PHILPEN</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_conclusion?.require_philpen ? 'Yes' : 'No'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Require Neuro Evaluation</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_conclusion?.require_neuro_eval ? 'Yes' : 'No'}</div>
                          </div>
                          <div className="phr-field-group">
                            <label>Require Ill Treatment Documentation</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_conclusion?.require_ill_treatment_doc ? 'Yes' : 'No'}</div>
                          </div>
                          <div className="phr-field-group" style={{ gridColumn: '1 / -1' }}>
                            <label>Other Impressions</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_conclusion?.other_impressions || 'N/A'}</div>
                          </div>
                          <div className="phr-field-group" style={{ gridColumn: '1 / -1' }}>
                            <label>Recommendation</label>
                            <div className="phr-field-value">{selectedRecord.hr_c_tb_conclusion?.recommendation || 'N/A'}</div>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="phr-modal-overlay">
          <div className="delete-modal-content">
            <div className="delete-modal-header">
              <h3>Confirm Deletion</h3>
            </div>
            
            <div className="delete-modal-body">
              {deleteSuccess ? (
                <div className="delete-success">
                  <div className="success-icon">✓</div>
                  <p>Health record deleted successfully!</p>
                </div>
              ) : (
                <>
                  <div className="delete-warning">
                    <div className="warning-icon">⚠️</div>
                    <p>Are you sure you want to delete this health record?</p>
                  </div>
                  
                  {recordToDelete && (
                    <div className="record-details">
                      <strong>{recordToDelete.first_name} {recordToDelete.last_name}</strong>
                      <br />
                      <small>This action cannot be undone.</small>
                    </div>
                  )}
                  
                  {deleteError && (
                    <div className="delete-error">
                      <p>{deleteError}</p>
                    </div>
                  )}
                </>
              )}
            </div>
            
            {!deleteSuccess && (
              <div className="delete-modal-actions">
                <button 
                  onClick={cancelDelete} 
                  className="btn-cancel"
                  disabled={isDeleting}
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDelete} 
                  className="btn-confirm-delete"
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <>
                      <span className="loading-spinner"></span>
                      Deleting...
                    </>
                  ) : (
                    'Delete Record'
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export default PdlHealthRecordSearch;
