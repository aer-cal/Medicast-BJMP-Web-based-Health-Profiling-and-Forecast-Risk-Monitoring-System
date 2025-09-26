import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '../css-isolated/consultwizard.module.css';
import ConsultSymptoms from './consult_symptoms';
import ConsultMedication from './consult_medication';

function ConsultWizard() {
  const navigate = useNavigate();
  
  // System header time state
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update time every second for system header
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Navigation state - 'wizard' for consultation steps, 'search' for search functionality
  const [currentView, setCurrentView] = useState('search');
  
  // Search functionality state
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchData, setSearchData] = useState({
    lastName: '',
    firstName: '',
    middleName: '',
    aka: ''
  });

  // Symptoms form state - lifted up to persist across tab changes
  const [symptomsData, setSymptomsData] = useState({
    lastName: '',
    firstName: '',
    middleName: '',
    aka: '',
    age: '',
    date: '',
    cellDorm: '',
    chiefComplaint: '',
    diagnosis: ''
  });

  // Medication form state - lifted up to persist across tab changes
  const [medicationData, setMedicationData] = useState({
    medications: [{ medicationName: '', dosage: '', quantity: '' }],
    diagnostics: '',
    referral: '',
    nodMdInitials: ''
  });

  // Loading state for form submission
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Success modal state
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [successTitle, setSuccessTitle] = useState('');

  // Clear form confirmation modal state
  const [clearFormModal, setClearFormModal] = useState({
    show: false
  });

  // Search functionality handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchData(prev => ({
      ...prev,
      [name]: value
    }));
  };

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
        
        // Calculate age from date of birth
        const calculateAge = (dateOfBirth) => {
          if (!dateOfBirth) return '';
          
          const today = new Date();
          const birthDate = new Date(dateOfBirth);
          let age = today.getFullYear() - birthDate.getFullYear();
          const monthDiff = today.getMonth() - birthDate.getMonth();
          
          if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
          }
          
          return age.toString();
        };
        
        // Auto-fill the symptoms form with selected record data
        const autoFilledSymptomsData = {
          ...symptomsData, // Preserve existing form data
          lastName: fullRecord.last_name || record.last_name || '',
          firstName: fullRecord.first_name || record.first_name || '',
          middleName: fullRecord.middle_name || record.middle_name || '',
          aka: fullRecord.alias_nickname || record.aka || '',
          age: calculateAge(fullRecord.date_of_birth),
          // Keep other fields as they are (date, cellDorm, chiefComplaint, diagnosis)
        };
        
        // Update the symptoms form data
        setSymptomsData(autoFilledSymptomsData);
        
        // Switch to symptoms view to show the auto-filled form
        setCurrentView('symptoms');
        
        alert(`Selected PDL: ${record.first_name} ${record.last_name}\nConsultation form has been auto-filled with patient information.`);
      } else {
        console.error('Failed to fetch full PDL record');
        
        // Still auto-fill with basic info we have
        const basicAutoFilledData = {
          ...symptomsData,
          lastName: record.last_name || '',
          firstName: record.first_name || '',
          middleName: record.middle_name || '',
          aka: record.aka || '',
          // Can't calculate age without date_of_birth from basic record
        };
        
        setSymptomsData(basicAutoFilledData);
        localStorage.setItem('selectedPDL', JSON.stringify(record));
        setCurrentView('symptoms');
        alert(`Selected PDL: ${record.first_name} ${record.last_name}\nBasic information has been auto-filled.`);
      }
    } catch (error) {
      console.error('Error fetching full PDL record:', error);
      
      // Fallback: auto-fill with basic record info
      const fallbackAutoFilledData = {
        ...symptomsData,
        lastName: record.last_name || '',
        firstName: record.first_name || '',
        middleName: record.middle_name || '',
        aka: record.aka || '',
      };
      
      setSymptomsData(fallbackAutoFilledData);
      localStorage.setItem('selectedPDL', JSON.stringify(record));
      setCurrentView('symptoms');
      alert(`Selected PDL: ${record.first_name} ${record.last_name}\nBasic information has been auto-filled.`);
    }
  };

  // Navigation handlers for consultation tabs
  const handleBack = () => {
    if (currentView === 'medication') {
      setCurrentView('symptoms');
    }
  };

  const handleNext = () => {
    if (currentView === 'symptoms') {
      setCurrentView('medication');
    }
  };

  // Clear form data function
  const clearFormData = () => {
    setClearFormModal({ show: true });
  };

  // Confirm clear form data
  const confirmClearFormData = () => {
    setSymptomsData({
      lastName: '',
      firstName: '',
      middleName: '',
      aka: '',
      age: '',
      date: '',
      cellDorm: '',
      chiefComplaint: '',
      diagnosis: ''
    });
    setMedicationData({
      medications: [{ medicationName: '', dosage: '', quantity: '' }],
      diagnostics: '',
      referral: '',
      nodMdInitials: ''
    });
    setClearFormModal({ show: false });
    setSuccessTitle('Form Cleared');
    setSuccessMessage('All consultation form data has been cleared successfully.');
    setShowSuccessModal(true);
  };

  // Cancel clear form data
  const cancelClearFormData = () => {
    setClearFormModal({ show: false });
  };

  // Handle form submission
  const handleFinalSubmit = async () => {
    // Validate required fields
    if (!symptomsData.lastName || !symptomsData.firstName || !symptomsData.date || !symptomsData.chiefComplaint) {
      alert('Please fill in all required fields in Consultation Symptoms: Last Name, First Name, Date, and Chief Complaint');
      return;
    }

    // Validate required medication fields
    const hasIncompleteMedication = medicationData.medications.some(med => 
      !med.medicationName || !med.dosage
    );
    
    if (hasIncompleteMedication) {
      alert('Please fill in all required fields in Consultation Medication: Medication Name and Dosage for each medication entry');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Submit symptoms data
      const symptomsResponse = await fetch('http://localhost:8000/api/consultation-symptoms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(symptomsData),
      });

      if (!symptomsResponse.ok) {
        throw new Error(`HTTP error in symptoms submission! status: ${symptomsResponse.status}`);
      }

      // Submit medication data
      const medicationResponse = await fetch('http://localhost:8000/api/consultation-medication', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(medicationData),
      });

      if (!medicationResponse.ok) {
        throw new Error(`HTTP error in medication submission! status: ${medicationResponse.status}`);
      }

      setIsSubmitting(false);
      setSuccessTitle('Consultation Submitted Successfully');
      setSuccessMessage('Both consultation symptoms and medication information have been saved successfully.');
      setShowSuccessModal(true);
      
    } catch (error) {
      console.error('Error submitting consultation:', error);
      alert('Error submitting consultation. Please try again.');
      setIsSubmitting(false);
    }
  };

  // Handle success modal OK button click
  const handleSuccessModalOk = () => {
    setShowSuccessModal(false);
    // Reset forms after successful submission
    setSymptomsData({
      lastName: '',
      firstName: '',
      middleName: '',
      aka: '',
      age: '',
      date: '',
      cellDorm: '',
      chiefComplaint: '',
      diagnosis: ''
    });
    setMedicationData({
      medications: [{ medicationName: '', dosage: '', quantity: '' }],
      diagnostics: '',
      referral: '',
      nodMdInitials: ''
    });
    setCurrentView('search'); // Return to search view
  };

  return (
    <div className={`${styles.consultWizardContainer} ${styles.darkMode}`}>
      {/* System Header - Same as HR Wizard */}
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
          <button className={styles['dashboard-btn']} onClick={() => navigate('/')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 13H11V3H3V13ZM3 21H11V15H3V21ZM13 21H21V11H13V21ZM13 3V9H21V3H13Z" fill="currentColor"/>
            </svg>
            Dashboard
          </button>
          <div className={styles.systemInfo}>
            <div className={styles.systemTime}>{currentTime.toLocaleTimeString()}</div>
            <div className={styles.systemUser}>Administrator</div>
          </div>
          <div className={styles.profileSection}>
            <div className={styles.profileIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="currentColor"/>
                <path d="M12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16.4183 14 12 14Z" fill="currentColor"/>
              </svg>
            </div>
          </div>
        </div>
      </header>
      
      {/* Consultation Content Wrapper */}
      <div className={styles.consultContentWrapper}>
        {/* Sidebar Navigation */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarSection}>
            <div className={styles.sidebarTitle}>Navigation</div>
            <ul className={styles.sidebarMenu}>
              <li className={styles.sidebarItem}>
                <button
                  type="button"
                  className={styles.sidebarLink}
                  onClick={() => navigate('/')}
                  title="Dashboard"
                >
                  <svg className={styles.sidebarIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 12L5 10M5 10L12 3L19 10M5 10V20C5 20.5523 5.44772 21 6 21H9M19 10L21 12M19 10V20C19 20.5523 18.5523 21 18 21H15M9 21C9.55228 21 10 20.5523 10 20V16C10 15.4477 10.4477 15 11 15H13C13.5523 15 14 15.4477 14 16V20C14 20.5523 14.4477 21 15 21M9 21H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Dashboard
                </button>
              </li>
            </ul>
          </div>
          
          <div className={styles.sidebarSection}>
            <div className={styles.sidebarTitle}>Search & Reports</div>
            <ul className={styles.sidebarMenu}>
              <li className={styles.sidebarItem}>
                <button
                  type="button"
                  className={`${styles.sidebarLink}${currentView === 'search' ? ` ${styles.active}` : ''}`}
                  onClick={() => setCurrentView('search')}
                  title="Search Consultation Records"
                >
                  <svg className={styles.sidebarIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                    <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Search PDL
                </button>
              </li>
              <li className={styles.sidebarItem}>
                <button
                  type="button"
                  className={`${styles.sidebarLink}${currentView === 'symptoms' ? ` ${styles.active}` : ''}`}
                  onClick={() => setCurrentView('symptoms')}
                  title="Consultation Symptoms Form"
                >
                  <svg className={styles.sidebarIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 11H3m3 8H3m5-13H3m13 13h-2a4 4 0 01-4-4V6a4 4 0 014-4h2v14z" stroke="currentColor" strokeWidth="2"/>
                    <path d="M9 7h1a4 4 0 014 4v1a4 4 0 004 4h1" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Consultation Symptoms
                </button>
              </li>
              <li className={styles.sidebarItem}>
                <button
                  type="button"
                  className={`${styles.sidebarLink}${currentView === 'medication' ? ` ${styles.active}` : ''}`}
                  onClick={() => setCurrentView('medication')}
                  title="Consultation Medication Form"
                >
                  <svg className={styles.sidebarIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19.5 12.5L11 21L6.5 16.5L15 8L19.5 12.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M18 11L20.5 8.5C21.3 7.7 21.3 6.3 20.5 5.5L18.5 3.5C17.7 2.7 16.3 2.7 15.5 3.5L13 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M12 19L9 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Consultation Medication
                </button>
              </li>
            </ul>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className={styles.mainContent}>
          {currentView === 'wizard' ? (
            <>
              <div className={styles.contentHeader}>
                <div className={styles.headerContent}>
                  <div className={styles.headerText}>
                    <h1 className={styles.pageTitle}>Consultation Wizard</h1>
                    <p className={styles.pageSubtitle}>Complete the consultation information step by step</p>
                  </div>
                </div>
              </div>

              <div className={styles.formContainer}>
                <div className={styles.formSection}>
                  <h3>Consultation Form</h3>
                  <p>Form content will be added here...</p>
                </div>
              </div>
            </>
          ) : currentView === 'symptoms' ? (
            <>
              {/* Symptoms Content Header */}
              <div className={styles.contentHeader}>
                <div className={styles.headerContent}>
                  <div className={styles.headerText}>
                    <h1 className={styles.pageTitle}>Consultation Symptoms</h1>
                    <p className={styles.pageSubtitle}>Record patient consultation and symptoms</p>
                  </div>
                </div>
              </div>
              
              <div className={styles.formContainer}>
                <ConsultSymptoms 
                  hideSystemHeader={true} 
                  formData={symptomsData}
                  setFormData={setSymptomsData}
                />
                
                {/* Navigation Buttons for Symptoms */}
                <div className={`${styles.hrwizardNavBtns} ${styles.jbrNavButtons}`}>
                  <button 
                    onClick={clearFormData} 
                    className={styles.clearFormButton}
                    title="Clear all form data"
                  >
                    Clear Form
                  </button>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <button 
                      onClick={handleNext} 
                      className={styles.nextButton}
                    >
                      Next
                      <span style={{ marginLeft: 6, fontSize: 16 }}>→</span>
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : currentView === 'medication' ? (
            <>
              {/* Medication Content Header */}
              <div className={styles.contentHeader}>
                <div className={styles.headerContent}>
                  <div className={styles.headerText}>
                    <h1 className={styles.pageTitle}>Consultation Medication</h1>
                    <p className={styles.pageSubtitle}>Record patient medication and treatment details</p>
                  </div>
                </div>
              </div>
              
              <div className={styles.formContainer}>
                <ConsultMedication 
                  hideSystemHeader={true} 
                  formData={medicationData}
                  setFormData={setMedicationData}
                />
                
                {/* Navigation Buttons for Medication */}
                <div className={`${styles.hrwizardNavBtns} ${styles.jbrNavButtons}`}>
                  <button 
                    onClick={clearFormData} 
                    className={styles.clearFormButton}
                    title="Clear all form data"
                  >
                    Clear Form
                  </button>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <button 
                      onClick={handleBack} 
                      className={styles.backButton}
                      title="Go to previous step"
                    >
                      <span style={{ marginRight: 6, fontSize: 16 }}>←</span>
                      Back
                    </button>
                    
                    <button 
                      onClick={handleFinalSubmit} 
                      className={styles.submitButton}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit Consultation'}
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Search Content */}
              <div className={styles.contentHeader}>
                <div className={styles.headerContent}>
                  <div className={styles.headerText}>
                    <h1 className={styles.pageTitle}>PDL Records Search</h1>
                    <p className={styles.pageSubtitle}>Search and manage PDL consultation records</p>
                  </div>
                </div>
              </div>

              {/* Search Form Section */}
              <div className={styles.formContainer}>
                <div className={styles.formSection}>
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
                  <div className={`${styles.formSection} ${styles.searchResultsSection}`}>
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
            </>
          )}
        </main>
      </div>

      {/* Loading Overlay */}
      {isSubmitting && (
        <div className={styles.loadingOverlay}>
          <div className={styles.loadingContainer}>
            <div className={styles.loadingSpinnerLarge}></div>
            <div className={styles.loadingText}>
              <h3>Submitting Consultation...</h3>
              <p>Please wait while we process your data</p>
              <div className={styles.loadingProgress}>
                <div className={styles.progressBar}>
                  <div className={styles.progressFill}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className={styles.successModalOverlay}>
          <div className={styles.successModalContent}>
            <div className={styles.successModalHeader}>
              <div className={styles.successIcon}>✅</div>
              <h3>{successTitle}</h3>
            </div>
            <div className={styles.successModalBody}>
              <p className={styles.successMessage}>{successMessage}</p>
            </div>
            <div className={styles.successModalActions}>
              <button 
                className={styles.btnSuccessOk}
                onClick={handleSuccessModalOk}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear Form Confirmation Modal */}
      {clearFormModal.show && (
        <div className={styles.clearFormModalOverlay}>
          <div className={styles.clearFormModalContent}>
            <div className={styles.clearFormModalHeader}>
              <div className={styles.clearFormWarningIcon}>⚠️</div>
              <h3>Clear All Form Data</h3>
            </div>
            <div className={styles.clearFormModalBody}>
              <p className={styles.clearFormMessage}>
                Are you sure you want to clear all consultation form data? This action cannot be undone.
              </p>
              <div className={styles.clearFormWarning}>
                <span className={styles.warningBullet}>•</span>
                <span>All entered information will be permanently lost</span>
              </div>
              <div className={styles.clearFormWarning}>
                <span className={styles.warningBullet}>•</span>
                <span>You will need to start over from the beginning</span>
              </div>
            </div>
            <div className={styles.clearFormModalActions}>
              <button 
                className={styles.btnCancelClear}
                onClick={cancelClearFormData}
              >
                Cancel
              </button>
              <button 
                className={styles.btnConfirmClear}
                onClick={confirmClearFormData}
              >
                Clear Form
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ConsultWizard;