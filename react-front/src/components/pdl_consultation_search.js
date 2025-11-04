import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCalendarAlt } from 'react-icons/fa';
import styles from '../css-isolated/pdl_consultation_search.module.css';

function PdlConsultationSearch() {
  const navigate = useNavigate();
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isModalLoading, setIsModalLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth());
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState(null);
  
  // Get current date in YYYY-MM-DD format
  const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  
  const [searchData, setSearchData] = useState({
    lastName: '',
    firstName: '',
    middleName: '',
    akaNickname: '',
    consultationDate: getCurrentDate() // Set current date as default
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Format date to MM/DD/YYYY for display
  const formatDateForDisplay = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const year = date.getFullYear();
    return `${month} / ${day} / ${year}`;
  };

  // Handle manual date input with auto-formatting
  const handleDateInput = (e) => {
    let value = e.target.value.replace(/\D/g, ''); // Remove non-digits
    
    if (value.length >= 2) {
      value = value.slice(0, 2) + '/' + value.slice(2);
    }
    if (value.length >= 5) {
      value = value.slice(0, 5) + '/' + value.slice(5, 9);
    }
    
    e.target.value = value;
    
    // If complete date is entered (MM/DD/YYYY)
    if (value.length === 10) {
      const [month, day, year] = value.split('/');
      if (month && day && year && year.length === 4) {
        const dateString = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        setSearchData(prev => ({
          ...prev,
          consultationDate: dateString
        }));
      }
    }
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
      
      console.log('Search API Response:', data); // Debug log
      
      if (data.success) {
        // Transform the data to match our component structure
        const transformedResults = data.consultations.map(consultation => {
          console.log('Consultation data:', consultation); // Debug each consultation
          console.log('Account data:', consultation.account); // Debug account relationship
          
          return {
            id: consultation.id,
            patientName: `${consultation.hr_info?.first_name || ''} ${consultation.hr_info?.middle_name || ''} ${consultation.hr_info?.last_name || ''}`.trim(),
            lastName: consultation.hr_info?.last_name || 'N/A',
            firstName: consultation.hr_info?.first_name || 'N/A',
            middleName: consultation.hr_info?.middle_name || 'N/A',
            akaNickname: consultation.hr_info?.alias_nickname || 'N/A',
            date_of_birth: consultation.hr_info?.date_of_birth,
            cell: consultation.cell,
            consultationDate: consultation.date,
            consultationType: consultation.cell_dorm || 'General',
            doctor: consultation.nod_md || 'N/A',
            status: consultation.is_archive ? 'Archived' : 'Active',
            chief_complaint: consultation.chief_complaint || 'N/A',
            diagnosis: consultation.diagnosis || 'N/A',
            diagnostics: consultation.diagnostics || 'N/A',
            referral: consultation.referral || 'N/A',
            account: consultation.account,
            nod_md: consultation.nod_md
          };
        });
        
        console.log('Transformed results:', transformedResults); // Debug transformed data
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
      console.log('Account in complete record:', completeRecord.account); // Debug account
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
      setSelectedDate(date);
      setCalendarMonth(date.getMonth());
      setCalendarYear(date.getFullYear());
      setSelectedMonth((date.getMonth() + 1).toString().padStart(2, '0'));
      setSelectedDay(date.getDate().toString().padStart(2, '0'));
      setSelectedYear(date.getFullYear().toString());
    } else {
      const today = new Date();
      setCalendarMonth(today.getMonth());
      setCalendarYear(today.getFullYear());
    }
    setShowDatePicker(true);
  };

  // Calendar helper functions
  const getDaysInCalendarMonth = (month, year) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (month, year) => {
    return new Date(year, month, 1).getDay();
  };

  const handlePrevMonth = () => {
    if (calendarMonth === 0) {
      setCalendarMonth(11);
      setCalendarYear(calendarYear - 1);
    } else {
      setCalendarMonth(calendarMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarMonth(0);
      setCalendarYear(calendarYear + 1);
    } else {
      setCalendarMonth(calendarMonth + 1);
    }
  };

  const handleDateSelect = (day) => {
    const date = new Date(calendarYear, calendarMonth, day);
    setSelectedDate(date);
    setSelectedMonth((calendarMonth + 1).toString().padStart(2, '0'));
    setSelectedDay(day.toString().padStart(2, '0'));
    setSelectedYear(calendarYear.toString());
  };

  const handleTodayClick = () => {
    const today = new Date();
    setCalendarMonth(today.getMonth());
    setCalendarYear(today.getFullYear());
    setSelectedDate(today);
    setSelectedMonth((today.getMonth() + 1).toString().padStart(2, '0'));
    setSelectedDay(today.getDate().toString().padStart(2, '0'));
    setSelectedYear(today.getFullYear().toString());
  };

  const handleApplyDate = () => {
    if (selectedDate) {
      const formattedDate = `${selectedYear}-${selectedMonth}-${selectedDay}`;
      setSearchData(prev => ({
        ...prev,
        consultationDate: formattedDate
      }));
      setShowDatePicker(false);
    }
  };

  const handleCancelDate = () => {
    setShowDatePicker(false);
    setSelectedDate(null);
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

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
                    value={formatDateForDisplay(searchData.consultationDate)}
                    onClick={openDatePicker}
                    className={`${styles.searchInput} ${styles.datePickerInput}`}
                    placeholder="MM / DD / YYYY"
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
                      <th className={styles.tableCell}>Current Cell</th>
                      <th className={styles.tableCell}>Last Name</th>
                      <th className={styles.tableCell}>First Name</th>
                      <th className={styles.tableCell}>Middle Name</th>
                      <th className={styles.tableCell}>AKA</th>
                      <th className={styles.tableCell}>Age</th>
                      <th className={styles.tableCell}>Consultation Date</th>
                      <th className={styles.tableCell}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {searchResults.map((record, index) => (
                      <tr key={record.id} className={styles.tableRow}>
                        <td className={styles.tableCell}>
                          <span className={`${styles.cellBadge} ${record.cell?.cell_no ? styles.cellBadgeAssigned : styles.cellBadgeUnassigned}`}>
                            {record.cell?.cell_no || 'Unassigned'}
                          </span>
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
                          <span className={styles.cellText}>{calculateAge(record.date_of_birth)}</span>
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
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M1 12S5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                              <span>View</span>
                            </button>
                            <button
                              className={`${styles.actionButton} ${styles.updateButton}`}
                              onClick={() => handleUpdate(record)}
                              title="Update Record"
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 5.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M18.5 2.50023C18.8978 2.1024 19.4374 1.87891 20 1.87891C20.5626 1.87891 21.1022 2.1024 21.5 2.50023C21.8978 2.89805 22.1213 3.43762 22.1213 4.00023C22.1213 4.56284 21.8978 5.1024 21.5 5.50023L12 15.0002L8 16.0002L9 12.0002L18.5 2.50023Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                              <span>Update</span>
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
                    <span>{selectedRecord.cell?.cell_no || 'Unassigned'}</span>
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
                    <span>{selectedRecord.account ? `${selectedRecord.account.last_name}, ${selectedRecord.account.first_name}` : 'N/A'}</span>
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

      {/* Date Picker Modal */}
      {showDatePicker && (
        <div className={styles.datePickerOverlay} onClick={handleCancelDate}>
          <div className={styles.calendarModal} onClick={(e) => e.stopPropagation()}>
            {/* Calendar Header */}
            <div className={styles.calendarHeader}>
              <button 
                className={styles.calendarNavBtn}
                onClick={handlePrevMonth}
                aria-label="Previous month"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              
              <h3 className={styles.calendarTitle}>
                {monthNames[calendarMonth]} {calendarYear}
              </h3>
              
              <button 
                className={styles.calendarNavBtn}
                onClick={handleNextMonth}
                aria-label="Next month"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>

            {/* Date Display and Today Button */}
            <div className={styles.calendarInfo}>
              <div className={styles.selectedDateDisplay}>
                {selectedDate ? (
                  `${(selectedDate.getMonth() + 1).toString().padStart(2, '0')} / ${selectedDate.getDate().toString().padStart(2, '0')} / ${selectedDate.getFullYear()}`
                ) : (
                  'Select a date'
                )}
              </div>
              <button className={styles.todayBtn} onClick={handleTodayClick}>
                Today
              </button>
            </div>

            {/* Calendar Grid */}
            <div className={styles.calendarGrid}>
              {/* Day Headers */}
              <div className={styles.dayHeaders}>
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                  <div key={day} className={styles.dayHeader}>{day}</div>
                ))}
              </div>

              {/* Calendar Days */}
              <div className={styles.daysGrid}>
                {(() => {
                  const daysInMonth = getDaysInCalendarMonth(calendarMonth, calendarYear);
                  const firstDay = getFirstDayOfMonth(calendarMonth, calendarYear);
                  const prevMonthDays = calendarMonth === 0 
                    ? getDaysInCalendarMonth(11, calendarYear - 1)
                    : getDaysInCalendarMonth(calendarMonth - 1, calendarYear);
                  
                  const days = [];
                  
                  // Previous month days
                  for (let i = firstDay - 1; i >= 0; i--) {
                    days.push(
                      <button
                        key={`prev-${i}`}
                        className={`${styles.dayCell} ${styles.otherMonth}`}
                        disabled
                      >
                        {prevMonthDays - i}
                      </button>
                    );
                  }
                  
                  // Current month days
                  const today = new Date();
                  const isCurrentMonth = calendarMonth === today.getMonth() && calendarYear === today.getFullYear();
                  
                  for (let day = 1; day <= daysInMonth; day++) {
                    const isToday = isCurrentMonth && day === today.getDate();
                    const isSelected = selectedDate && 
                      selectedDate.getDate() === day && 
                      selectedDate.getMonth() === calendarMonth && 
                      selectedDate.getFullYear() === calendarYear;
                    
                    days.push(
                      <button
                        key={`current-${day}`}
                        className={`${styles.dayCell} ${isToday ? styles.today : ''} ${isSelected ? styles.selected : ''}`}
                        onClick={() => handleDateSelect(day)}
                      >
                        {day}
                      </button>
                    );
                  }
                  
                  // Next month days to fill the grid
                  const remainingCells = 42 - days.length;
                  for (let day = 1; day <= remainingCells; day++) {
                    days.push(
                      <button
                        key={`next-${day}`}
                        className={`${styles.dayCell} ${styles.otherMonth}`}
                        disabled
                      >
                        {day}
                      </button>
                    );
                  }
                  
                  return days;
                })()}
              </div>
            </div>

            {/* Action Buttons */}
            <div className={styles.calendarActions}>
              <button 
                className={styles.calendarCancelBtn}
                onClick={handleCancelDate}
              >
                Cancel
              </button>
              <button 
                className={styles.calendarApplyBtn}
                onClick={handleApplyDate}
                disabled={!selectedDate}
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PdlConsultationSearch;
