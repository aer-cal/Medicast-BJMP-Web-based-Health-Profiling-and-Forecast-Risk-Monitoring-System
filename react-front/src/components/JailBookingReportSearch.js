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
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [searchData, setSearchData] = useState({
    lastName: '',
    firstName: '',
    middleName: '',
    akaNickname: ''
  });

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchData(prev => ({
      ...prev,
      [name]: value
    }));
  };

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
    <div className={`jbr-search-page ${isDarkMode ? 'dark-mode' : ''}`}>
      {/* Header */}
      <div className="jbr-header">
        <button onClick={() => navigate('/')} className="jbr-back-btn">
          <span>←</span> Back to Home
        </button>
        <h1 className="jbr-title">Search Jail Booking Report</h1>
        <div className="jbr-theme-toggle">
          <button onClick={toggleDarkMode} className="theme-toggle-btn">
            <span className="theme-icon">{isDarkMode ? '☀️' : '🌙'}</span>
            <span className="theme-text">{isDarkMode ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </div>

      {/* Search Form */}
      <div className="jbr-card">
        <form onSubmit={handleSearch}>
          <div className="jbr-form-grid">
            <div>
              <label className="jbr-label">Last Name</label>
              <input
                type="text"
                name="lastName"
                value={searchData.lastName}
                onChange={handleInputChange}
                className="jbr-input"
                placeholder="Enter last name"
              />
            </div>

            <div>
              <label className="jbr-label">First Name</label>
              <input
                type="text"
                name="firstName"
                value={searchData.firstName}
                onChange={handleInputChange}
                className="jbr-input"
                placeholder="Enter first name"
              />
            </div>

            <div>
              <label className="jbr-label">Middle Name</label>
              <input
                type="text"
                name="middleName"
                value={searchData.middleName}
                onChange={handleInputChange}
                className="jbr-input"
                placeholder="Enter middle name"
              />
            </div>

            <div>
              <label className="jbr-label">AKA/Nickname</label>
              <input
                type="text"
                name="akaNickname"
                value={searchData.akaNickname}
                onChange={handleInputChange}
                className="jbr-input"
                placeholder="Enter AKA/nickname"
              />
            </div>
          </div>

          <button type="submit" className="jbr-submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <span className="search-spinner"></span>
                Searching...
              </>
            ) : (
              <>
                <span className="search-icon">🔍</span>
                Search
              </>
            )}
          </button>
        </form>
      </div>

      {/* Search Results Table */}
      <div className="jbr-results">
        <h3>Search Results</h3>
        
        <div style={{ overflowX: 'auto' }}>
          <table className="jbr-table">
            <thead>
              <tr>
                <th className="jbr-th">Last Name</th>
                <th className="jbr-th">First Name</th>
                <th className="jbr-th">Middle Name</th>
                <th className="jbr-th">AKA/Nickname</th>
                <th className="jbr-th jbr-th-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="jbr-td" style={{textAlign:'center'}}>Loading...</td>
                </tr>
              ) : searchResults.length > 0 ? (
                searchResults.map((record) => (
                  <tr key={record.id}>
                    <td className="jbr-td">{record.last_name}</td>
                    <td className="jbr-td">{record.first_name}</td>
                    <td className="jbr-td">{record.middle_name}</td>
                    <td className="jbr-td">{record.alias_nickname}</td>
                    <td className="jbr-actions">
                      <button onClick={() => handleView(record)} className="btn-view">View</button>
                      <button onClick={() => handleUpdate(record)} className="btn-update">Update</button>
                      <button onClick={() => handleDelete(record)} className="btn-delete">Delete</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className={`jbr-td ${isDarkMode ? 'no-records-dark' : 'no-records-light'}`} style={{textAlign:'center', fontStyle:'italic'}}>
                    No records found. Use the search form above to find jail booking reports.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      {showViewModal && (
        <div className="jbr-modal-overlay" onClick={closeModal}>
          <div className={`jbr-modal-content ${isDarkMode ? 'dark-mode' : ''}`} onClick={(e) => e.stopPropagation()}>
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
  );
}

export default JailBookingReportSearch;
