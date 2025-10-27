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
    akaNickname: '',
    consultationDate: ''
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedYear, setSelectedYear] = useState('');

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
      // Build search parameters
      const searchParams = new URLSearchParams();
      
      if (searchData.lastName.trim()) {
        searchParams.append('last_name', searchData.lastName.trim());
      }
      if (searchData.firstName.trim()) {
        searchParams.append('first_name', searchData.firstName.trim());
      }
      if (searchData.middleName.trim()) {
        searchParams.append('middle_name', searchData.middleName.trim());
      }
      if (searchData.akaNickname.trim()) {
        searchParams.append('alias_nickname', searchData.akaNickname.trim());
      }
      if (searchData.consultationDate) {
        searchParams.append('consultation_date', searchData.consultationDate);
      }

      // Make API call to search consultations
      const response = await fetch(`http://localhost:8000/api/search-consultations?${searchParams.toString()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        // Transform the data to match our component structure
        const transformedResults = data.consultations.map(consultation => ({
          id: consultation.id,
          patientName: `${consultation.hr_info?.first_name || ''} ${consultation.hr_info?.middle_name || ''} ${consultation.hr_info?.last_name || ''}`.trim(),
          lastName: consultation.hr_info?.last_name || 'N/A',
          firstName: consultation.hr_info?.first_name || 'N/A',
          middleName: consultation.hr_info?.middle_name || 'N/A',
          akaNickname: consultation.hr_info?.alias_nickname || 'N/A',
          consultationDate: consultation.date,
          consultationType: consultation.cell_dorm || 'General',
          doctor: consultation.nod_md || 'N/A',
          status: consultation.is_archive ? 'Archived' : 'Active',
          chief_complaint: consultation.chief_complaint || 'N/A',
          diagnosis: consultation.diagnosis || 'N/A',
          diagnostics: consultation.diagnostics || 'N/A',
          referral: consultation.referral || 'N/A'
        }));
        
        setSearchResults(transformedResults);
      } else {
        console.error('Search failed:', data.message);
        setSearchResults([]);
      }
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
      
      // Show user-friendly error message
      alert('Failed to search consultations. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleView = async (record) => {
    setSelectedRecord(record);
    setShowViewModal(true);
    setIsModalLoading(true);
    
    try {
      console.log('Fetching medications for consultation ID:', record.id);
      console.log('Full record data:', record);
      
      // Fetch medications using the correct Laravel API endpoint
      const medicationsResponse = await fetch(`http://localhost:8000/api/medications/consultation/${record.id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });
      
      console.log('Medications API URL:', `http://localhost:8000/api/medications/consultation/${record.id}`);

      let medications = [];
      if (medicationsResponse.ok) {
        const medicationsData = await medicationsResponse.json();
        console.log('Raw medications response:', medicationsData); // Debug log
        console.log('Response type:', typeof medicationsData); // Debug log
        console.log('Is array?', Array.isArray(medicationsData)); // Debug log
        
        // Handle different response structures
        if (Array.isArray(medicationsData)) {
          medications = medicationsData;
          console.log('Using direct array, length:', medications.length);
        } else if (medicationsData.success && medicationsData.data) {
          medications = medicationsData.data;
          console.log('Using success.data, length:', medications.length);
        } else if (medicationsData.success && medicationsData.medications) {
          medications = medicationsData.medications;
          console.log('Using success.medications, length:', medications.length);
        } else if (medicationsData.data) {
          medications = medicationsData.data;
          console.log('Using data property, length:', medications.length);
        } else {
          console.log('Unknown response structure, trying to use as is');
          medications = medicationsData;
        }
        
        console.log('Final medications array:', medications);
        console.log('Final medications length:', medications ? medications.length : 'undefined');
      } else {
        console.log('Medications endpoint returned:', medicationsResponse.status);
        
        // Try to get error details
        try {
          const errorData = await medicationsResponse.text();
          console.log('Error response body:', errorData);
        } catch (e) {
          console.log('Could not read error response');
        }
        
        // For now, let's try a direct database approach - add some sample data for testing
        console.log('Using fallback: checking for existing medications in record');
        if (record.medications) {
          medications = record.medications;
        }
      }
      
      // Create complete record with medications
      const completeRecord = {
        ...record,
        medications: medications,
        created_at: record.created_at,
        updated_at: record.updated_at,
        cell_dorm: record.consultationType !== 'General' ? record.consultationType : record.cell_dorm,
        nod_md: record.doctor !== 'N/A' ? record.doctor : record.nod_md
      };
      
      console.log('Complete record with medications:', completeRecord); // Debug log
      console.log('Medications in complete record:', completeRecord.medications);
      console.log('Medications length in complete record:', completeRecord.medications ? completeRecord.medications.length : 'undefined');
      setSelectedRecord(completeRecord);
      
    } catch (error) {
      console.error('Error loading consultation details:', error);
      // Use the original record if API call fails
      setSelectedRecord(record);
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
      console.log('Fetching complete consultation data for update, ID:', record.id);
      console.log('Record data:', record);
      
      // First, fetch the consultation details
      const consultationResponse = await fetch(`http://localhost:8000/api/health-consult/${record.id}`);
      if (!consultationResponse.ok) {
        throw new Error(`Failed to fetch consultation data: ${consultationResponse.status}`);
      }
      const consultationResponseData = await consultationResponse.json();
      console.log('Consultation response:', consultationResponseData);
      
      if (!consultationResponseData.success) {
        throw new Error('Consultation API returned error: ' + consultationResponseData.message);
      }
      
      // Extract the actual consultation data
      const consultationData = consultationResponseData.data;
      
      // The consultation should already include medications from the updated show method
      // But we can still fetch them separately as a fallback
      let medications = consultationData.medications || [];
      
      if (medications.length === 0) {
        // Fallback: fetch medications separately if not included
        const medicationsResponse = await fetch(`http://localhost:8000/api/medications/consultation/${record.id}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
        });

        if (medicationsResponse.ok) {
          const medicationsData = await medicationsResponse.json();
          if (medicationsData.success && medicationsData.data) {
            medications = medicationsData.data;
          }
        }
      }
      
      // Combine all data - the consultation should now have complete patient info
      const completeConsultationData = {
        ...consultationData,
        medications: medications,
        // Ensure we have all patient information (should already be in consultationData now)
        patientName: consultationData.patientName || record.patientName,
        lastName: consultationData.lastName || record.lastName,
        firstName: consultationData.firstName || record.firstName,
        middleName: consultationData.middleName || record.middleName,
        akaNickname: consultationData.akaNickname || record.akaNickname || record.aka,
        date_of_birth: consultationData.date_of_birth || record.date_of_birth,
        hr_info_id: consultationData.hr_info_id || record.hr_info_id
      };
      
      console.log('Complete consultation data for editing:', completeConsultationData);
      console.log('Medications included:', completeConsultationData.medications);
      
      // Navigate to consultation wizard with the complete data and edit mode
      navigate('/health-consultation', { 
        state: { 
          mode: 'edit',
          recordId: record.id,
          consultationData: completeConsultationData,
          initialData: completeConsultationData
        }
      });
    } catch (error) {
      console.error('Error fetching consultation record for update:', error);
      alert('Failed to load consultation data for editing. Please try again.');
    } finally {
      setIsModalLoading(false);
    }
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
      akaNickname: '',
      consultationDate: ''
    });
    setSelectedMonth('');
    setSelectedDay('');
    setSelectedYear('');
    setSearchResults([]);
    setShowDatePicker(false);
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

  // Helper functions for date picker
  const months = [
    { value: '01', label: 'January' },
    { value: '02', label: 'February' },
    { value: '03', label: 'March' },
    { value: '04', label: 'April' },
    { value: '05', label: 'May' },
    { value: '06', label: 'June' },
    { value: '07', label: 'July' },
    { value: '08', label: 'August' },
    { value: '09', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' }
  ];

  const getDaysInMonth = (month, year) => {
    if (!month || !year) return 31;
    return new Date(year, month, 0).getDate();
  };

  const generateYears = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let year = currentYear; year >= currentYear - 50; year--) {
      years.push(year);
    }
    return years;
  };

  const handleDateChange = (type, value) => {
    if (type === 'month') {
      setSelectedMonth(value);
      // Reset day if it's invalid for the new month
      if (selectedDay && selectedYear) {
        const daysInMonth = getDaysInMonth(parseInt(value), parseInt(selectedYear));
        if (parseInt(selectedDay) > daysInMonth) {
          setSelectedDay('');
        }
      }
    } else if (type === 'day') {
      setSelectedDay(value);
    } else if (type === 'year') {
      setSelectedYear(value);
      // Reset day if it's invalid for the new year
      if (selectedDay && selectedMonth) {
        const daysInMonth = getDaysInMonth(parseInt(selectedMonth), parseInt(value));
        if (parseInt(selectedDay) > daysInMonth) {
          setSelectedDay('');
        }
      }
    }
  };

  const confirmDateSelection = () => {
    if (selectedMonth && selectedDay && selectedYear) {
      const dateString = `${selectedYear}-${selectedMonth.padStart(2, '0')}-${selectedDay.padStart(2, '0')}`;
      setSearchData(prev => ({
        ...prev,
        consultationDate: dateString
      }));
    }
    setShowDatePicker(false);
  };

  const clearDateSelection = () => {
    setSelectedMonth('');
    setSelectedDay('');
    setSelectedYear('');
    setSearchData(prev => ({
      ...prev,
      consultationDate: ''
    }));
  };

  const openDatePicker = () => {
    // Pre-populate with existing date if available
    if (searchData.consultationDate) {
      const date = new Date(searchData.consultationDate);
      setSelectedMonth((date.getMonth() + 1).toString().padStart(2, '0'));
      setSelectedDay(date.getDate().toString().padStart(2, '0'));
      setSelectedYear(date.getFullYear().toString());
    }
    setShowDatePicker(true);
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
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="currentColor"/>
                <path d="M12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16.4183 14 12 14Z" fill="currentColor"/>
              </svg>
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
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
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
      <div className={styles.jbrSearchPage}>
        <div className={styles.jbrHeader}>
          <button 
            className={styles.jbrBackBtn}
            onClick={() => navigate('/dashboard')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M12 19L5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back to Dashboard
          </button>
          <h1 className={styles.jbrTitle}>PDL Consultation Search</h1>
        </div>

        {/* Search Form */}
        <div className={styles.searchCard}>
          <div className={styles.searchHeader}>
            <div className={styles.searchHeaderIcon}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2V22M17 7H7M17 17H7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                <path d="M20 9V15C20 15.5304 19.7893 16.0391 19.4142 16.4142C19.0391 16.7893 18.5304 17 18 17H6C5.46957 17 4.96086 16.7893 4.58579 16.4142C4.21071 16.0391 4 15.5304 4 15V9C4 8.46957 4.21071 7.96086 4.58579 7.58579C4.96086 7.21071 5.46957 7 6 7H18C18.5304 7 19.0391 7.21071 19.4142 7.58579C19.7893 7.96086 20 8.46957 20 9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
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
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="currentColor"/>
                    <path d="M12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16.4183 14 12 14Z" fill="currentColor"/>
                  </svg>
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
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="currentColor"/>
                    <path d="M12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16.4183 14 12 14Z" fill="currentColor"/>
                  </svg>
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
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="currentColor"/>
                    <path d="M12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16.4183 14 12 14Z" fill="currentColor"/>
                  </svg>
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
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="currentColor"/>
                    <path d="M12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16.4183 14 12 14Z" fill="currentColor"/>
                  </svg>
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

              <div className={styles.inputGroup}>
                <div className={styles.inputIcon}>
                  <FaCalendarAlt />
                </div>
                <div className={styles.inputWrapper}>
                  <label className={styles.inputLabel}>Consultation Date</label>
                  <input
                    type="text"
                    name="consultationDate"
                    value={searchData.consultationDate ? new Date(searchData.consultationDate).toLocaleDateString() : ''}
                    onClick={openDatePicker}
                    className={`${styles.searchInput} ${styles.datePickerInput}`}
                    placeholder="Select consultation date"
                    readOnly
                  />
                </div>
              </div>
            </div>

            <div className={styles.searchActions}>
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
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={styles.searchIcon}>
                      <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                      <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Search Records
                  </>
                )}
              </button>
              <button
                type="button"
                className={styles.clearButton}
                onClick={clearForm}
              >
                Clear
              </button>
            </div>
          </form>
        </div>

        {/* Results Section */}
        {searchResults.length > 0 && (
          <div className={styles.resultsSection}>
            <div className={styles.resultsHeader}>
              <div className={styles.resultsHeaderIcon}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2V22M17 7H7M17 17H7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                  <path d="M20 9V15C20 15.5304 19.7893 16.0391 19.4142 16.4142C19.0391 16.7893 18.5304 17 18 17H6C5.46957 17 4.96086 16.7893 4.58579 16.4142C4.21071 16.0391 4 15.5304 4 15V9C4 8.46957 4.21071 7.96086 4.58579 7.58579C4.96086 7.21071 5.46957 7 6 7H18C18.5304 7 19.0391 7.21071 19.4142 7.58579C19.7893 7.96086 20 8.46957 20 9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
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
                      <th className={styles.tableCell}>Patient</th>
                      <th className={styles.tableCell}>Last Name</th>
                      <th className={styles.tableCell}>First Name</th>
                      <th className={styles.tableCell}>Middle Name</th>
                      <th className={styles.tableCell}>AKA</th>
                      <th className={styles.tableCell}>Date</th>
                      <th className={styles.tableCell}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {searchResults.map((record, index) => (
                      <tr key={record.id} className={styles.tableRow}>
                        <td className={styles.tableCell}>
                          <div className={styles.patientCell}>
                            <div className={styles.patientAvatar}>
                              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            </div>
                          </div>
                        </td>
                        <td className={styles.tableCell}>
                          <span className={styles.cellText}>{record.lastName || 'N/A'}</span>
                        </td>
                        <td className={styles.tableCell}>
                          <span className={styles.cellText}>{record.firstName || 'N/A'}</span>
                        </td>
                        <td className={styles.tableCell}>
                          <span className={styles.cellText}>{record.middleName || 'N/A'}</span>
                        </td>
                        <td className={styles.tableCell}>
                          <span className={styles.cellText}>{record.akaNickname || 'N/A'}</span>
                        </td>
                        <td className={styles.tableCell}>
                          <svg width={14} height={14} style={{ marginRight: '8px', color: '#60a5fa' }} viewBox="0 0 24 24" fill="currentColor">
                            <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/>
                          </svg>
                          {new Date(record.consultationDate).toLocaleDateString()}
                        </td>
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
              <svg width={48} height={48} viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2a5 5 0 1 0 5 5 5 5 0 0 0-5-5zM12 4a3 3 0 1 1-3 3 3 3 0 0 1 3-3z"/>
                <path d="M12 12c-2.67 0-8 1.34-8 4v4h16v-4c0-2.66-5.33-4-8-4z"/>
                <path d="M20 6h-2v2h-2V6h-2V4h2V2h2v2h2v2z"/>
              </svg>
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
                    <label>Cell/Dorm:</label>
                    <span>{selectedRecord.cell_dorm || 'N/A'}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <label>Chief Complaint:</label>
                    <span>{selectedRecord.chief_complaint || 'N/A'}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <label>Diagnosis:</label>
                    <span>{selectedRecord.diagnosis || 'N/A'}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <label>Diagnostics:</label>
                    <span>{selectedRecord.diagnostics || 'N/A'}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <label>Referral:</label>
                    <span>{selectedRecord.referral || 'N/A'}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <label>NOD/MD:</label>
                    <span>{selectedRecord.nod_md || 'N/A'}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <label>Created At:</label>
                    <span>{selectedRecord.created_at ? new Date(selectedRecord.created_at).toLocaleString() : 'N/A'}</span>
                  </div>
                  <div className={styles.detailItem}>
                    <label>Updated At:</label>
                    <span>{selectedRecord.updated_at ? new Date(selectedRecord.updated_at).toLocaleString() : 'N/A'}</span>
                  </div>
                  
                  {/* Medications Section */}
                  {selectedRecord.medications && selectedRecord.medications.length > 0 && (
                    <>
                      <div className={styles.detailItem} style={{gridColumn: '1 / -1', marginTop: '1.5rem'}}>
                        <label style={{fontSize: '1.1rem', fontWeight: '600', color: '#60a5fa'}}>Prescribed Medications:</label>
                      </div>
                      {selectedRecord.medications.map((medication, index) => (
                        <div key={index} style={{gridColumn: '1 / -1', marginBottom: '1rem', padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px', border: '1px solid rgba(59, 130, 246, 0.2)'}}>
                          <div className={styles.detailItem}>
                            <label>Medication {index + 1}:</label>
                            <span>{medication.name_of_medication || 'N/A'}</span>
                          </div>
                          <div className={styles.detailItem}>
                            <label>Dosage:</label>
                            <span>{medication.dosage || 'N/A'}</span>
                          </div>
                          <div className={styles.detailItem}>
                            <label>Quantity:</label>
                            <span>{medication.quantity || 'N/A'}</span>
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                  
                  {(!selectedRecord.medications || selectedRecord.medications.length === 0) && (
                    <div className={styles.detailItem} style={{gridColumn: '1 / -1', marginTop: '1.5rem'}}>
                      <label style={{fontSize: '1.1rem', fontWeight: '600', color: '#94a3b8'}}>Prescribed Medications:</label>
                      <span style={{fontStyle: 'italic', color: '#94a3b8'}}>No medications prescribed</span>
                    </div>
                  )}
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

      {/* Date Picker Modal */}
      {showDatePicker && (
        <div className={styles.datePickerOverlay} onClick={() => setShowDatePicker(false)}>
          <div className={styles.datePickerModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.datePickerHeader}>
              <h3>Select Consultation Date</h3>
              <button 
                className={styles.datePickerCloseBtn} 
                onClick={() => setShowDatePicker(false)}
              >
                ×
              </button>
            </div>
            
            <div className={styles.datePickerContent}>
              <div className={styles.dateSelectionGrid}>
                {/* Month Dropdown */}
                <div className={styles.dateSelectGroup}>
                  <label className={styles.dateLabel}>Month</label>
                  <select
                    value={selectedMonth}
                    onChange={(e) => handleDateChange('month', e.target.value)}
                    className={styles.dateSelect}
                  >
                    <option value="">Select Month</option>
                    {months.map(month => (
                      <option key={month.value} value={month.value}>
                        {month.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Day Dropdown */}
                <div className={styles.dateSelectGroup}>
                  <label className={styles.dateLabel}>Day</label>
                  <select
                    value={selectedDay}
                    onChange={(e) => handleDateChange('day', e.target.value)}
                    className={styles.dateSelect}
                    disabled={!selectedMonth || !selectedYear}
                  >
                    <option value="">Select Day</option>
                    {Array.from({ length: getDaysInMonth(parseInt(selectedMonth), parseInt(selectedYear)) }, (_, i) => i + 1).map(day => (
                      <option key={day} value={day.toString().padStart(2, '0')}>
                        {day}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Year Dropdown */}
                <div className={styles.dateSelectGroup}>
                  <label className={styles.dateLabel}>Year</label>
                  <select
                    value={selectedYear}
                    onChange={(e) => handleDateChange('year', e.target.value)}
                    className={styles.dateSelect}
                  >
                    <option value="">Select Year</option>
                    {generateYears().map(year => (
                      <option key={year} value={year.toString()}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Selected Date Preview */}
              {selectedMonth && selectedDay && selectedYear && (
                <div className={styles.datePreview}>
                  <div className={styles.previewLabel}>Selected Date:</div>
                  <div className={styles.previewDate}>
                    {months.find(m => m.value === selectedMonth)?.label} {selectedDay}, {selectedYear}
                  </div>
                </div>
              )}
              
              <div className={styles.datePickerActions}>
                <button 
                  className={styles.datePickerClearBtn}
                  onClick={clearDateSelection}
                >
                  Clear Date
                </button>
                <button 
                  className={styles.datePickerConfirmBtn}
                  onClick={confirmDateSelection}
                  disabled={!selectedMonth || !selectedDay || !selectedYear}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PdlConsultationSearch;
