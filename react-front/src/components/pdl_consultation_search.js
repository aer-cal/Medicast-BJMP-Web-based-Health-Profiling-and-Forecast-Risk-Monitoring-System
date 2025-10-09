import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaSearch, FaArrowLeft, FaEye, FaEdit, FaTrash, FaFileExport, FaUserMd, FaCalendarAlt, FaClock, FaSignOutAlt } from 'react-icons/fa';
import styles from '../css-isolated/pdl_consultation_search.module.css';

function PdlConsultationSearch() {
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

  // Helper function to calculate age from date of birth
  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return 'N/A';
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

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
    navigate('/login');
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDropdownOpen) {
        const dropdown = document.querySelector(`.${styles.profileDropdown}`);
        const profileIcon = document.querySelector(`.${styles.profileIcon}`);
        
        if (dropdown && !dropdown.contains(event.target) && !profileIcon.contains(event.target)) {
          setIsDropdownOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isDropdownOpen]);

  const handleSearch = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // Simulate API call for consultation search
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock consultation data
      const mockResults = [
        {
          id: 1,
          patientName: 'Juan Dela Cruz',
          consultationDate: '2024-10-01',
          consultationType: 'General Checkup',
          doctor: 'Dr. Maria Santos',
          status: 'Completed',
          chief_complaint: 'Headache and fever'
        },
        {
          id: 2,
          patientName: 'Maria Garcia',
          consultationDate: '2024-10-02',
          consultationType: 'Follow-up',
          doctor: 'Dr. Juan Rodriguez',
          status: 'Pending',
          chief_complaint: 'Cough and cold'
        }
      ];
      
      setSearchResults(mockResults);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleView = async (record) => {
    setSelectedRecord(record);
    setShowViewModal(true);
    setIsModalLoading(true);
    
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Error loading record:', error);
    } finally {
      setIsModalLoading(false);
    }
  };

  const closeModal = () => {
    setShowViewModal(false);
    setSelectedRecord(null);
  };

  const handleUpdate = async (record) => {
    navigate('/pdl-consultation-form', { 
      state: { 
        consultationData: record,
        mode: 'update'
      }
    });
  };

  const handleDelete = (record) => {
    setRecordToDelete(record);
    setShowDeleteModal(true);
    setDeleteSuccess(false);
    setDeleteError('');
  };

  const confirmDelete = async () => {
    if (!recordToDelete) return;
    
    setIsDeleting(true);
    setDeleteError('');
    
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setSearchResults(prev => prev.filter(record => record.id !== recordToDelete.id));
      setDeleteSuccess(true);
      
      setTimeout(() => {
        setShowDeleteModal(false);
        setRecordToDelete(null);
        setDeleteSuccess(false);
      }, 1500);
      
    } catch (error) {
      console.error('Delete error:', error);
      setDeleteError('Failed to delete consultation record. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setRecordToDelete(null);
    setDeleteSuccess(false);
    setDeleteError('');
  };

  const clearForm = () => {
    setSearchData({
      lastName: '',
      firstName: '',
      middleName: '',
      akaNickname: ''
    });
    setSearchResults([]);
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className={styles.systemApp}>
      {/* System Header */}
      <header className={styles.systemHeader}>
        <div className={styles.headerLeft}>
          <div className={styles.systemLogo}>
            <img 
              src="/BJMPRO-CAR.png" 
              alt="BJMP Logo" 
              className={styles.systemLogoImg}
            />
            <div className={styles.systemTitle}>
              <h1>BJMP Health Record System</h1>
              <p>Bureau of Jail Management and Penology</p>
            </div>
          </div>
        </div>
        
        <div className={styles.headerRight}>
          <div className={styles.systemInfo}>
            <div className={styles.systemTime}>
              {formatTime(currentTime)}
            </div>
            <div className={styles.systemUser}>
              {formatDate(currentTime)}
            </div>
          </div>
          
          <div className={styles.profileSection}>
            <div 
              className={styles.profileIcon}
              onClick={toggleDropdown}
            >
              <FaUser size={16} />
            </div>
            
            {isDropdownOpen && (
              <div className={styles.profileDropdown}>
                <div className={styles.dropdownHeader}>
                  <div className={styles.userInfo}>
                    <div className={styles.userName}>Healthcare Admin</div>
                    <div className={styles.userRole}>System Administrator</div>
                  </div>
                </div>
                
                <div className={styles.dropdownDivider}></div>
                
                <button 
                  className={styles.dropdownItem}
                  onClick={handleLogout}
                >
                  <FaSignOutAlt size={14} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className={styles.jbrSearchPage}>
        <div className={styles.jbrHeader}>
          <button 
            className={styles.jbrBackBtn}
            onClick={() => navigate('/dashboard')}
          >
            <FaArrowLeft />
            Back to Dashboard
          </button>
          <h1 className={styles.jbrTitle}>PDL Consultation Search</h1>
        </div>

        {/* Search Form */}
        <div className={styles.searchCard}>
          <div className={styles.searchHeader}>
            <div className={styles.searchHeaderIcon}>
              <FaUserMd size={24} />
            </div>
            <div className={styles.searchHeaderText}>
              <h2>Search Consultation Records</h2>
              <p>Find consultation records by patient information</p>
            </div>
          </div>
          
          <form className={styles.searchForm} onSubmit={handleSearch}>
            <div className={styles.searchFormGrid}>
              <div className={styles.inputGroup}>
                <div className={styles.inputIcon}>
                  <FaUser />
                </div>
                <div className={styles.inputWrapper}>
                  <label className={styles.inputLabel}>Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={searchData.lastName}
                    onChange={handleInputChange}
                    className={styles.searchInput}
                    placeholder="Enter last name"
                  />
                </div>
              </div>

              <div className={styles.inputGroup}>
                <div className={styles.inputIcon}>
                  <FaUser />
                </div>
                <div className={styles.inputWrapper}>
                  <label className={styles.inputLabel}>First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    value={searchData.firstName}
                    onChange={handleInputChange}
                    className={styles.searchInput}
                    placeholder="Enter first name"
                  />
                </div>
              </div>

              <div className={styles.inputGroup}>
                <div className={styles.inputIcon}>
                  <FaUser />
                </div>
                <div className={styles.inputWrapper}>
                  <label className={styles.inputLabel}>Middle Name</label>
                  <input
                    type="text"
                    name="middleName"
                    value={searchData.middleName}
                    onChange={handleInputChange}
                    className={styles.searchInput}
                    placeholder="Enter middle name"
                  />
                </div>
              </div>

              <div className={styles.inputGroup}>
                <div className={styles.inputIcon}>
                  <FaUser />
                </div>
                <div className={styles.inputWrapper}>
                  <label className={styles.inputLabel}>AKA/Nickname</label>
                  <input
                    type="text"
                    name="akaNickname"
                    value={searchData.akaNickname}
                    onChange={handleInputChange}
                    className={styles.searchInput}
                    placeholder="Enter nickname or alias"
                  />
                </div>
              </div>
            </div>

            <div className={styles.searchActions}>
              <button
                type="button"
                className={styles.clearButton}
                onClick={clearForm}
              >
                Clear
              </button>
              <button
                type="submit"
                className={styles.searchButton}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className={styles.searchSpinner}></div>
                    Searching...
                  </>
                ) : (
                  <>
                    <FaSearch className={styles.searchIcon} />
                    Search Records
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Results Section */}
        {searchResults.length > 0 && (
          <div className={styles.resultsSection}>
            <div className={styles.resultsHeader}>
              <div className={styles.resultsHeaderIcon}>
                <FaUserMd size={20} />
              </div>
              <div className={styles.resultsHeaderText}>
                <h3>Consultation Records Found</h3>
                <p>{searchResults.length} record(s) found</p>
              </div>
            </div>

            <div className={styles.resultsContainer}>
              <div className={styles.resultsTableContainer}>
                <table className={styles.resultsTable}>
                  <thead>
                    <tr className={styles.tableHeader}>
                      <th className={styles.tableCell}>Patient Name</th>
                      <th className={styles.tableCell}>Consultation Date</th>
                      <th className={styles.tableCell}>Type</th>
                      <th className={styles.tableCell}>Doctor</th>
                      <th className={styles.tableCell}>Status</th>
                      <th className={styles.tableCell}>Chief Complaint</th>
                      <th className={styles.tableCell}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {searchResults.map((record, index) => (
                      <tr key={record.id} className={styles.tableRow}>
                        <td className={`${styles.tableCell} ${styles.patientCell}`}>
                          <div className={styles.patientAvatar}>
                            {record.patientName.split(' ').map(n => n[0]).join('')}
                          </div>
                          <span className={styles.cellText}>{record.patientName}</span>
                        </td>
                        <td className={styles.tableCell}>
                          <FaCalendarAlt size={14} style={{ marginRight: '8px', color: '#60a5fa' }} />
                          {new Date(record.consultationDate).toLocaleDateString()}
                        </td>
                        <td className={styles.tableCell}>{record.consultationType}</td>
                        <td className={styles.tableCell}>{record.doctor}</td>
                        <td className={styles.tableCell}>
                          <span className={`${styles.statusBadge} ${styles[`status${record.status}`]}`}>
                            {record.status}
                          </span>
                        </td>
                        <td className={styles.tableCell}>{record.chief_complaint}</td>
                        <td className={styles.tableCell}>
                          <div className={styles.actionButtons}>
                            <button
                              className={`${styles.actionButton} ${styles.viewButton}`}
                              onClick={() => handleView(record)}
                              title="View Details"
                            >
                              <FaEye size={14} />
                            </button>
                            <button
                              className={`${styles.actionButton} ${styles.updateButton}`}
                              onClick={() => handleUpdate(record)}
                              title="Update Record"
                            >
                              <FaEdit size={14} />
                            </button>
                            <button
                              className={`${styles.actionButton} ${styles.deleteButton}`}
                              onClick={() => handleDelete(record)}
                              title="Delete Record"
                            >
                              <FaTrash size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && searchResults.length === 0 && (
          <div className={styles.emptyState}>
            <div className={styles.emptyStateIcon}>
              <FaUserMd size={48} />
            </div>
            <h4>No consultation records found</h4>
            <p>Try adjusting your search criteria or check if the patient has any consultation records.</p>
          </div>
        )}
      </div>

      {/* View Modal */}
      {showViewModal && selectedRecord && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3>Consultation Details</h3>
              <button className={styles.modalCloseBtn} onClick={closeModal}>
                ×
              </button>
            </div>
            
            {isModalLoading ? (
              <div className={styles.modalLoading}>
                <div className={styles.loadingSpinner}></div>
                <p>Loading consultation details...</p>
              </div>
            ) : (
              <div className={styles.modalBody}>
                <div className={styles.detailsGrid}>
                  <div className={styles.detailItem}>
                    <label>Patient Name:</label>
                    <span>{selectedRecord.patientName}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <label>Consultation Date:</label>
                    <span>{new Date(selectedRecord.consultationDate).toLocaleDateString()}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <label>Consultation Type:</label>
                    <span>{selectedRecord.consultationType}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <label>Doctor:</label>
                    <span>{selectedRecord.doctor}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <label>Status:</label>
                    <span>{selectedRecord.status}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <label>Chief Complaint:</label>
                    <span>{selectedRecord.chief_complaint}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && recordToDelete && (
        <div className={styles.modalOverlay}>
          <div className={styles.deleteModal}>
            <div className={styles.deleteModalHeader}>
              <h3>Confirm Deletion</h3>
            </div>
            
            <div className={styles.deleteModalBody}>
              {deleteSuccess ? (
                <div className={styles.successMessage}>
                  <div className={styles.successIcon}>✓</div>
                  <p>Consultation record deleted successfully!</p>
                </div>
              ) : (
                <>
                  <p>Are you sure you want to delete this consultation record?</p>
                  <div className={styles.recordInfo}>
                    <strong>Patient:</strong> {recordToDelete.patientName}<br/>
                    <strong>Date:</strong> {new Date(recordToDelete.consultationDate).toLocaleDateString()}<br/>
                    <strong>Type:</strong> {recordToDelete.consultationType}
                  </div>
                  {deleteError && (
                    <div className={styles.errorMessage}>
                      {deleteError}
                    </div>
                  )}
                </>
              )}
            </div>
            
            {!deleteSuccess && (
              <div className={styles.deleteModalActions}>
                <button 
                  className={styles.jbrBtnCancel}
                  onClick={cancelDelete}
                  disabled={isDeleting}
                >
                  Cancel
                </button>
                <button 
                  className={styles.jbrBtnConfirmDelete}
                  onClick={confirmDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <>
                      <div className={styles.deleteSpinner}></div>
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

export default PdlConsultationSearch;
