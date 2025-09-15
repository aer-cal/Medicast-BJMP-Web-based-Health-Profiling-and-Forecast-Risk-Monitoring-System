import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../css/jbr_search.css';
import '../css/JailBookingReportModal.css';

function JailBookingReportSearch() {
  const navigate = useNavigate();
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isModalLoading, setIsModalLoading] = useState(false);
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
      const response = await fetch(`/api/jbr/search?${queryParams}`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      setSearchResults(data);
    } catch (error) {
      console.error('Error fetching search results:', error);
      // You might want to set an error state here to show in the UI
    } finally {
      setIsLoading(false);
    }
  };

  const handleView = async (record) => {
    setShowViewModal(true);
    setIsModalLoading(true);
    try {
      const response = await fetch(`/api/jbr-info/${record.id}`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      setSelectedRecord(data);
    } catch (error) {
      console.error('Error fetching record details:', error);
      // Optionally handle error in UI
    } finally {
      setIsModalLoading(false);
    }
  };

  const closeModal = () => {
    setShowViewModal(false);
    setSelectedRecord(null);
  };

  const handleUpdate = async (record) => {
    setIsModalLoading(true);
    try {
      // Fetch complete record data including all related information
      const response = await fetch(`http://localhost:8000/api/jbr-info/${record.id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch record data');
      }
      const fullRecord = await response.json();
      console.log('Full record data for editing:', fullRecord);
      
      // Navigate to JBR wizard with the record data and edit mode
      navigate('/jbr-wizard', { 
        state: { 
          mode: 'edit', 
          recordId: record.id,
          initialData: fullRecord 
        } 
      });
    } catch (error) {
      console.error('Error fetching record for update:', error);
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
      const response = await fetch(`/api/jbr-info/${recordToDelete.id}`, {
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

      <div className="jbr-search-page">
        {/* Header with home button */}
        <div className="jbr-header">
          <button onClick={() => navigate('/')} className="jbr-back-btn">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <polyline points="9,22 9,12 15,12 15,22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>

      {/* Search Form Container */}
      <div className="vision-glass-card premium-search-card">
        <div className="search-hero-section">
          <div className="search-title-container">
            <div className="search-icon-hero">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2.5"/>
                <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="2.5"/>
              </svg>
            </div>
            <div className="search-title-content">
              <h1 className="vision-title">Search Jail Booking Report</h1>
              <p className="vision-subtitle">Enter search criteria to find jail booking records</p>
            </div>
          </div>
          
          <form onSubmit={handleSearch} className="vision-form">
            <div className="vision-input-grid">
              <div className="vision-input-group">
                <label className="vision-label">
                  <svg className="label-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2"/>
                    <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Last Name
                </label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    name="lastName"
                    value={searchData.lastName}
                    onChange={handleInputChange}
                    className="vision-input"
                    placeholder="Enter last name"
                    autoComplete="off"
                  />
                  <div className="input-glow"></div>
                </div>
              </div>

              <div className="vision-input-group">
                <label className="vision-label">
                  <svg className="label-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2"/>
                    <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  First Name
                </label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    name="firstName"
                    value={searchData.firstName}
                    onChange={handleInputChange}
                    className="vision-input"
                    placeholder="Enter first name"
                    autoComplete="off"
                  />
                  <div className="input-glow"></div>
                </div>
              </div>

              <div className="vision-input-group">
                <label className="vision-label">
                  <svg className="label-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2"/>
                    <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Middle Name
                </label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    name="middleName"
                    value={searchData.middleName}
                    onChange={handleInputChange}
                    className="vision-input"
                    placeholder="Enter middle name"
                    autoComplete="off"
                  />
                  <div className="input-glow"></div>
                </div>
              </div>

              <div className="vision-input-group">
                <label className="vision-label">
                  <svg className="label-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="currentColor" strokeWidth="2"/>
                    <path d="M12 14C8.13401 14 5 17.134 5 21H19C19 17.134 15.866 14 12 14Z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  AKA/Nickname
                </label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    name="akaNickname"
                    value={searchData.akaNickname}
                    onChange={handleInputChange}
                    className="vision-input"
                    placeholder="Enter AKA/nickname"
                    autoComplete="off"
                  />
                  <div className="input-glow"></div>
                </div>
              </div>
            </div>

            <div className="search-action-container">
              <button type="submit" className="vision-search-btn" disabled={isLoading}>
                <div className="btn-content">
                  {isLoading ? (
                    <>
                      <div className="vision-spinner"></div>
                      <span className="btn-text">Searching...</span>
                    </>
                  ) : (
                    <>
                      <svg className="btn-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2.5"/>
                        <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="2.5"/>
                      </svg>
                      <span className="btn-text">SEARCH RECORDS</span>
                    </>
                  )}
                </div>
                <div className="btn-shimmer"></div>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Search Results */}
      <div className="vision-glass-card premium-results-card">
        <div className="results-hero-section">
          <div className="results-header-container">
            <div className="results-icon-hero">
              <svg className="results-hero-icon" width="36" height="36" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2.5"/>
              </svg>
              <div className="icon-pulse"></div>
            </div>
            <div className="results-header-content">
              <h2 className="vision-results-title">Search Results</h2>
              <div className="results-stats">
                {searchResults.length > 0 ? (
                  <div className="stats-container">
                    <span className="stats-number">{searchResults.length}</span>
                    <span className="stats-label">record{searchResults.length === 1 ? '' : 's'} found</span>
                  </div>
                ) : (
                  <p className="no-search-message">Enter search criteria above to find records</p>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <div className="vision-table-container">
          <div className="table-wrapper">
            <table className="vision-table">
              <thead>
                <tr className="vision-table-header">
                  <th className="vision-th">
                    <div className="th-content">
                      <svg className="th-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2"/>
                        <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                      <span>Last Name</span>
                    </div>
                  </th>
                  <th className="vision-th">
                    <div className="th-content">
                      <svg className="th-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2"/>
                        <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                      <span>First Name</span>
                    </div>
                  </th>
                  <th className="vision-th">
                    <div className="th-content">
                      <svg className="th-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2"/>
                        <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                      <span>Middle Name</span>
                    </div>
                  </th>
                  <th className="vision-th">
                    <div className="th-content">
                      <svg className="th-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="currentColor" strokeWidth="2"/>
                        <path d="M12 14C8.13401 14 5 17.134 5 21H19C19 17.134 15.866 14 12 14Z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                      <span>AKA/Nickname</span>
                    </div>
                  </th>
                  <th className="vision-th actions-header">
                    <div className="th-content">
                      <svg className="th-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                        <path d="M12 1V3M12 21V23M4.22 4.22L5.64 5.64M18.36 18.36L19.78 19.78M1 12H3M21 12H23M4.22 19.78L5.64 18.36M18.36 5.64L19.78 4.22" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                      <span>Actions</span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan="5" className="vision-td loading-cell">
                      <div className="vision-loading-container">
                        <div className="vision-loading-spinner"></div>
                        <div className="loading-text">
                          <span className="loading-title">Searching Records</span>
                          <span className="loading-subtitle">Please wait while we find matching records...</span>
                        </div>
                      </div>
                    </td>
                  </tr>
                ) : searchResults.length > 0 ? (
                  searchResults.map((record, index) => (
                    <tr key={record.id} className="vision-table-row" style={{animationDelay: `${index * 0.1}s`}}>
                      <td className="vision-td">
                        <div className="cell-content">
                          <span className="cell-value">{record.last_name}</span>
                        </div>
                      </td>
                      <td className="vision-td">
                        <div className="cell-content">
                          <span className="cell-value">{record.first_name}</span>
                        </div>
                      </td>
                      <td className="vision-td">
                        <div className="cell-content">
                          <span className="cell-value">{record.middle_name}</span>
                        </div>
                      </td>
                      <td className="vision-td">
                        <div className="cell-content">
                          <span className="cell-value">{record.alias_nickname}</span>
                        </div>
                      </td>
                      <td className="vision-td">
                        <div className="vision-actions">
                          <button onClick={() => handleView(record)} className="vision-btn vision-btn-view">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M1 12S5 4 12 4C19 4 23 12 23 12S19 20 12 20C5 20 1 12 1 12Z" stroke="currentColor" strokeWidth="2"/>
                              <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                            </svg>
                            <span>View</span>
                            <div className="btn-ripple"></div>
                          </button>
                          <button onClick={() => handleUpdate(record)} className="vision-btn vision-btn-update">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13" stroke="currentColor" strokeWidth="2"/>
                              <path d="M18.5 2.50023C18.8978 2.1024 19.4374 1.87891 20 1.87891C20.5626 1.87891 21.1022 2.1024 21.5 2.50023C21.8978 2.89805 22.1213 3.43762 22.1213 4.00023C22.1213 4.56284 21.8978 5.1024 21.5 5.50023L12 15.0002L8 16.0002L9 12.0002L18.5 2.50023Z" stroke="currentColor" strokeWidth="2"/>
                            </svg>
                            <span>Update</span>
                            <div className="btn-ripple"></div>
                          </button>
                          <button onClick={() => handleDelete(record)} className="vision-btn vision-btn-delete">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M3 6H5H21" stroke="currentColor" strokeWidth="2"/>
                              <path d="M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z" stroke="currentColor" strokeWidth="2"/>
                            </svg>
                            <span>Delete</span>
                            <div className="btn-ripple"></div>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="vision-td no-records-cell">
                      <div className="vision-no-records">
                        <div className="no-records-icon-container">
                          <svg className="no-records-icon" width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                            <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="2"/>
                            <line x1="8" y1="11" x2="14" y2="11" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                          <div className="icon-glow"></div>
                        </div>
                        <div className="no-records-content">
                          <h3 className="no-records-title">No Records Found</h3>
                          <p className="no-records-message">Use the search form above to find jail booking reports</p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* View Modal */}
      {showViewModal && (
        <div className="jbr-modal-overlay" onClick={closeModal}>
          <div className="jbr-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="jbr-modal-header">
              <div className="jbr-header-left">
                <div className="jbr-logo">🏛️</div>
                <div className="jbr-header-text">
                  <h4 className="jbr-gradient-text">Republic of the Philippines</h4>
                  <h5 className="jbr-gradient-text">BUREAU OF JAIL MANAGEMENT AND PENOLOGY</h5>
                </div>
              </div>
              <button className="jbr-close-btn" onClick={closeModal}>×</button>
            </div>

            <div className="jbr-modal-body">
              {isModalLoading ? (
                <div style={{ textAlign: 'center', padding: '50px' }}>
                  <div className="jbr-interactive-icon">⏳</div>
                  <span className="jbr-gradient-text">Loading...</span>
                </div>
              ) : selectedRecord && (
                <>
                  <h2 className="jbr-form-title">
                    <span className="jbr-interactive-icon">📋</span>
                    Jail Booking Report
                  </h2>

                  {/* Personal Information Section */}
                  <div className="jbr-section jbr-hover-lift">
                    <h3 className="jbr-section-title">
                      <span className="jbr-interactive-icon">👤</span>
                      Personal Information
                    </h3>
                    <div className="jbr-grid">
                      <div className="jbr-field-group" style={{ gridColumn: '1 / -1' }}>
                        <label>Name (Last, First, Middle)</label>
                        <div className="jbr-field-value">{`${selectedRecord.last_name || ''}, ${selectedRecord.first_name || ''}, ${selectedRecord.middle_name || ''}`}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Alias/Nickname</label>
                        <div className="jbr-field-value">{selectedRecord.alias_nickname || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Date of Birth</label>
                        <div className="jbr-field-value">{selectedRecord.date_of_birth || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Age</label>
                        <div className="jbr-field-value">{selectedRecord.age || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Sex</label>
                        <div className="jbr-field-value">{selectedRecord.sex || ''}</div>
                      </div>
                      <div className="jbr-field-group" style={{ gridColumn: '1 / -1' }}>
                        <label>Place of Birth</label>
                        <div className="jbr-field-value">{selectedRecord.place_of_birth || ''}</div>
                      </div>
                      <div className="jbr-field-group" style={{ gridColumn: '1 / -1' }}>
                        <label>Present Address</label>
                        <div className="jbr-field-value">{selectedRecord.present_address || ''}</div>
                      </div>
                      <div className="jbr-field-group" style={{ gridColumn: '1 / -1' }}>
                        <label>City/Provincial Address</label>
                        <div className="jbr-field-value">{selectedRecord.city_prov_address || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Telephone No/s</label>
                        <div className="jbr-field-value">{selectedRecord.telephone_no || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Civil Status</label>
                        <div className="jbr-field-value">{selectedRecord.civil_status || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Citizenship</label>
                        <div className="jbr-field-value">{selectedRecord.citizenship || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Religion</label>
                        <div className="jbr-field-value">{selectedRecord.religion || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Occupation</label>
                        <div className="jbr-field-value">{selectedRecord.occupation || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Highest Educational Attainment</label>
                        <div className="jbr-field-value">{selectedRecord.highest_educ_attain || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Skill/s</label>
                        <div className="jbr-field-value">{selectedRecord.skills || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>No. of Children</label>
                        <div className="jbr-field-value">{selectedRecord.no_of_children || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>GSIS/SSS/PAG-IBIG/TAN/TIN/CTC No</label>
                        <div className="jbr-field-value">{selectedRecord.gsis_sss_pagibig_tan_tin_ctc_no || ''}</div>
                      </div>
                    </div>
                  </div>

                  {/* Physical Characteristics Section */}
                  <div className="jbr-section jbr-hover-lift">
                    <h3 className="jbr-section-title">
                      <span className="jbr-interactive-icon">📏</span>
                      Physical Characteristics
                    </h3>
                    <div className="jbr-grid">
                      <div className="jbr-field-group">
                        <label>Height</label>
                        <div className="jbr-field-value">{selectedRecord.height || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Weight</label>
                        <div className="jbr-field-value">{selectedRecord.weight || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Race</label>
                        <div className="jbr-field-value">{selectedRecord.race || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Complexion</label>
                        <div className="jbr-field-value">{selectedRecord.complexion || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Hair</label>
                        <div className="jbr-field-value">{selectedRecord.hair || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Eyes</label>
                        <div className="jbr-field-value">{selectedRecord.eyes || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Build</label>
                        <div className="jbr-field-value">{selectedRecord.build || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Blood Type</label>
                        <div className="jbr-field-value">{selectedRecord.blood_type || ''}</div>
                      </div>
                       <div className="jbr-field-group">
                        <label>Gang Affiliation</label>
                        <div className="jbr-field-value">{selectedRecord.gang_affiliation || ''}</div>
                      </div>
                    </div>
                  </div>

                  {/* Spouse Information Section */}
                  <div className="jbr-section jbr-hover-lift">
                    <h3 className="jbr-section-title">
                      <span className="jbr-interactive-icon">💑</span>
                      Spouse Information
                    </h3>
                    <div className="jbr-grid">
                      <div className="jbr-field-group">
                        <label>Husband/Wife</label>
                        <div className="jbr-field-value">{selectedRecord.husband_wife || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Occupation</label>
                        <div className="jbr-field-value">{selectedRecord.occupation_spouse || ''}</div>
                      </div>
                      <div className="jbr-field-group" style={{ gridColumn: '1 / -1' }}>
                        <label>Address</label>
                        <div className="jbr-field-value">{selectedRecord.address_spouse || ''}</div>
                      </div>
                      <div className="jbr-field-group" style={{ gridColumn: '1 / -1' }}>
                        <label>Place of Birth</label>
                        <div className="jbr-field-value">{selectedRecord.place_of_birth_spouse || ''}</div>
                      </div>
                    </div>
                  </div>

                  {/* Parent Information Section */}
                  <div className="jbr-section jbr-hover-lift">
                    <h3 className="jbr-section-title">
                      <span className="jbr-interactive-icon">👨‍👩‍👧‍👦</span>
                      Parent Information
                    </h3>
                    <div className="jbr-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                      <div>
                        <div className="jbr-field-group">
                          <label>Father's Name</label>
                          <div className="jbr-field-value">{selectedRecord.parent_info?.father_name || ''}</div>
                        </div>
                        <div className="jbr-field-group">
                          <label>Father's Place of Birth</label>
                          <div className="jbr-field-value">{selectedRecord.parent_info?.father_place_of_birth || ''}</div>
                        </div>
                        <div className="jbr-field-group">
                          <label>Father's Occupation</label>
                          <div className="jbr-field-value">{selectedRecord.parent_info?.father_occupation || ''}</div>
                        </div>
                        <div className="jbr-field-group">
                          <label>Father's Address</label>
                          <div className="jbr-field-value">{selectedRecord.parent_info?.father_address || ''}</div>
                        </div>
                      </div>
                      <div>
                        <div className="jbr-field-group">
                          <label>Mother's Name</label>
                          <div className="jbr-field-value">{selectedRecord.parent_info?.mother_name || ''}</div>
                        </div>
                        <div className="jbr-field-group">
                          <label>Mother's Place of Birth</label>
                          <div className="jbr-field-value">{selectedRecord.parent_info?.mother_place_of_birth || ''}</div>
                        </div>
                        <div className="jbr-field-group">
                          <label>Mother's Occupation</label>
                          <div className="jbr-field-value">{selectedRecord.parent_info?.mother_occupation || ''}</div>
                        </div>
                        <div className="jbr-field-group">
                          <label>Mother's Address</label>
                          <div className="jbr-field-value">{selectedRecord.parent_info?.mother_address || ''}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Case Information Section */}
                  <div className="jbr-section jbr-hover-lift">
                    <h3 className="jbr-section-title">
                      <span className="jbr-interactive-icon">⚖️</span>
                      Case Information
                    </h3>
                    <div className="jbr-grid">
                      <div className="jbr-field-group">
                        <label>Crim. Case No.</label>
                        <div className="jbr-field-value">{selectedRecord.offenses?.map(o => o.case_no).join(', ') || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Offense Charged</label>
                        <div className="jbr-field-value">{selectedRecord.offenses?.map(o => o.offense_charged).join(', ') || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Court of Origin</label>
                        <div className="jbr-field-value">{selectedRecord.offenses?.map(o => o.court_origin).join(', ') || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Prison No</label>
                        <div className="jbr-field-value">{selectedRecord.prison_no || ''}</div>
                      </div>
                    </div>
                  </div>

                  {/* Apprehension Data Section */}
                  <div className="jbr-section">
                    <h3 className="jbr-section-title">Apprehension Data</h3>
                    <div className="jbr-grid">
                      <div className="jbr-field-group" style={{ gridColumn: '1 / -1' }}>
                        <label>Place of Arrest</label>
                        <div className="jbr-field-value">{selectedRecord.arrest_info?.place_of_arrest || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Time and Date of Arrest</label>
                        <div className="jbr-field-value">{selectedRecord.arrest_info?.arrest_datetime || ''}</div>
                      </div>
                      <div className="jbr-field-group">
                        <label>Arresting Officer/Unit</label>
                        <div className="jbr-field-value">{selectedRecord.arrest_info?.arresting_officer || ''}</div>
                      </div>
                      <div className="jbr-field-group" style={{ gridColumn: '1 / -1' }}>
                        <label>Circumstances Surrounding Arrest</label>
                        <div className="jbr-field-value">{selectedRecord.arrest_info?.circumstances || ''}</div>
                      </div>
                      <div className="jbr-field-group" style={{ gridColumn: '1 / -1' }}>
                        <label>Time and Date Received for Confinement</label>
                        <div className="jbr-field-value">{selectedRecord.arrest_info?.received_datetime || ''}</div>
                      </div>
                    </div>
                  </div>

                  {/* Previous Criminal Records Section */}
                  <div className="jbr-section">
                    <h3 className="jbr-section-title">Previous Criminal Records</h3>
                    <div style={{ overflowX: 'auto' }}>
                      <table className="jbr-table">
                        <thead>
                          <tr>
                            <th>Criminal Case No/s</th>
                            <th>Offense/s</th>
                            <th>Court</th>
                            <th>Sentence</th>
                            <th>Date Arrested</th>
                            <th>Date Released</th>
                            <th>Authority for Release</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedRecord.criminal_records && selectedRecord.criminal_records.length > 0 ? (
                            selectedRecord.criminal_records.map((rec, index) => (
                              <tr key={index}>
                                <td>{rec.case_no || ''}</td>
                                <td>{rec.offense || ''}</td>
                                <td>{rec.court || ''}</td>
                                <td>{rec.sentence || ''}</td>
                                <td>{rec.date_arrested || ''}</td>
                                <td>{rec.date_released || ''}</td>
                                <td>{rec.authority_release || ''}</td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="7" style={{ textAlign: 'center' }}>No criminal records found.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Remanded to RTC Section */}
                  <div className="jbr-section">
                    <h3 className="jbr-section-title">Remanded to RTC</h3>
                    <div style={{ overflowX: 'auto' }}>
                      <table className="jbr-table">
                        <thead>
                          <tr>
                            <th style={{ width: '100px' }}>Letter</th>
                            <th>SC</th>
                            <th>BR</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedRecord.rtc_records && selectedRecord.rtc_records.length > 0 ? (
                            selectedRecord.rtc_records.map((rtc, index) => (
                              <tr key={index}>
                                <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{rtc.letter || ''}</td>
                                <td>{rtc.sc || ''}</td>
                                <td>{rtc.br || ''}</td>
                              </tr>
                            ))
                          ) : (
                            <>
                              <tr>
                                <td style={{ textAlign: 'center', fontWeight: 'bold' }}>a</td>
                                <td>SC-</td>
                                <td>Br</td>
                              </tr>
                              <tr>
                                <td style={{ textAlign: 'center', fontWeight: 'bold' }}>b</td>
                                <td>SC-</td>
                                <td>Br</td>
                              </tr>
                              <tr>
                                <td style={{ textAlign: 'center', fontWeight: 'bold' }}>c</td>
                                <td>SC-</td>
                                <td>Br</td>
                              </tr>
                            </>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="jbr-modal-overlay">
          <div className="delete-modal-content">
            <div className="delete-modal-header">
              <h3>Confirm Deletion</h3>
            </div>
            
            <div className="delete-modal-body">
              {deleteSuccess ? (
                <div className="delete-success">
                  <div className="success-icon">✓</div>
                  <p>Record deleted successfully!</p>
                </div>
              ) : (
                <>
                  <div className="delete-warning">
                    <div className="warning-icon">⚠️</div>
                    <p>Are you sure you want to delete this record?</p>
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

export default JailBookingReportSearch;
