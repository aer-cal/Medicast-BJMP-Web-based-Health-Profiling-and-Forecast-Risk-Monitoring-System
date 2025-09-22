import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
// Use CSS modules for isolated styling
import searchStyles from '../css-isolated/jbr_search.module.css';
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

      <div className={pdlSearchStyles.phrSearchPage}>
        {/* Header */}
        <div className={pdlSearchStyles.phrSearchHeader}>
          <button onClick={() => navigate(-1)} className={pdlSearchStyles.phrSearchBackBtn}>← Back to Home</button>
          <h1 className={pdlSearchStyles.pdlHrTitle}>Search PDL Health Record</h1>
        </div>

      {/* Search Form */}
      <div className={pdlSearchStyles.jbrCard}>
        <form onSubmit={handleSearch}>
          <div className={pdlSearchStyles.jbrFormGrid}>
            <div>
              <label className={pdlSearchStyles.jbrLabel}>Last Name</label>
              <input
                type="text"
                name="lastName"
                value={searchData.lastName}
                onChange={handleInputChange}
                className={pdlSearchStyles.jbrInput}
                placeholder="Enter last name"
                autoComplete="off"
              />
            </div>

            <div>
              <label className={pdlSearchStyles.jbrLabel}>First Name</label>
              <input
                type="text"
                name="firstName"
                value={searchData.firstName}
                onChange={handleInputChange}
                className={pdlSearchStyles.jbrInput}
                placeholder="Enter first name"
                autoComplete="off"
              />
            </div>

            <div>
              <label className={pdlSearchStyles.jbrLabel}>Middle Name</label>
              <input
                type="text"
                name="middleName"
                value={searchData.middleName}
                onChange={handleInputChange}
                className={pdlSearchStyles.jbrInput}
                placeholder="Enter middle name"
                autoComplete="off"
              />
            </div>

            <div>
              <label className={pdlSearchStyles.jbrLabel}>AKA/Nickname</label>
              <input
                type="text"
                name="akaNickname"
                value={searchData.akaNickname}
                onChange={handleInputChange}
                className={pdlSearchStyles.jbrInput}
                placeholder="Enter AKA/nickname"
                autoComplete="off"
              />
            </div>
          </div>

          <button type="submit" className={pdlSearchStyles.phrHrSubmit} disabled={isLoading}>
            {isLoading ? (
              <>
                <span className={pdlSearchStyles.searchSpinner}></span>
                Searching...
              </>
            ) : (
              <>
                <span className={pdlSearchStyles.searchIcon}>🔍</span>
                Search
              </>
            )}
          </button>
        </form>
      </div>

      {/* Search Results Table */}
      <div className={pdlSearchStyles.pdlHrResults}>
        <h3>Search Results</h3>
        
        <div className={pdlSearchStyles.pdlHrTableContainer}>
          <table className={pdlSearchStyles.pdlHrTable}>
            <thead>
              <tr>
                <th className={pdlSearchStyles.pdlHrTh}>Last Name</th>
                <th className={pdlSearchStyles.pdlHrTh}>First Name</th>
                <th className={pdlSearchStyles.pdlHrTh}>Middle Name</th>
                <th className={pdlSearchStyles.pdlHrTh}>AKA/Nickname</th>
                <th className={pdlSearchStyles.pdlHrTh}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="5" className={pdlSearchStyles.pdlHrTd} style={{textAlign:'center'}}>Loading...</td>
                </tr>
              ) : searchResults.length > 0 ? (
                searchResults.map((record) => (
                  <tr key={record.id}>
                    <td className={pdlSearchStyles.pdlHrTd}>{record.last_name}</td>
                    <td className={pdlSearchStyles.pdlHrTd}>{record.first_name}</td>
                    <td className={pdlSearchStyles.pdlHrTd}>{record.middle_name}</td>
                    <td className={pdlSearchStyles.pdlHrTd}>{record.alias_nickname}</td>
                    <td className={pdlSearchStyles.pdlHrActions}>
                      <button onClick={() => handleView(record)} className={searchStyles.visionBtnView}>View</button>
                      <button onClick={() => handleUpdate(record)} className={searchStyles.visionBtnUpdate}>Update</button>
                      <button onClick={() => handleDelete(record)} className={searchStyles.visionBtnDelete}>Delete</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className={pdlSearchStyles.pdlHrTd} style={{textAlign:'center', fontStyle:'italic', color:'#6B7280'}}>
                    No records found. Use the search form above to find health records.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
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
