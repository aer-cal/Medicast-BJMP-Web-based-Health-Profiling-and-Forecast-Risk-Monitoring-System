import React, { useState, useEffect } from 'react';
import styles from '../css-isolated/consult_symptoms.module.css';

function ConsultSymptoms({ hideSystemHeader = false }) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [formData, setFormData] = useState({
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDropdownOpen && !event.target.closest('.profile-section')) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.lastName || !formData.firstName || !formData.date || !formData.chiefComplaint) {
      alert('Please fill in all required fields: Last Name, First Name, Date, and Chief Complaint');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // API call to save consultation symptoms
      const response = await fetch('http://localhost:8000/api/consultation-symptoms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('Consultation symptoms saved:', result);
      
      setSubmitSuccess(true);
      setIsSubmitting(false);
      
      // Reset form after successful submission
      setTimeout(() => {
        setFormData({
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
        setSubmitSuccess(false);
      }, 2000);
      
    } catch (error) {
      console.error('Error saving consultation symptoms:', error);
      alert('Error saving consultation symptoms. Please try again.');
      setIsSubmitting(false);
    }
  };

  const handleClearForm = () => {
    setFormData({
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
    setSubmitSuccess(false);
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleLogout = () => {
    // Add logout logic here
    console.log('Logout clicked');
  };

  // Render embedded version when hideSystemHeader is true
  if (hideSystemHeader) {
    return (
      <div className={styles.embeddedContainer}>
        {/* Form Section - Direct content without separate header */}
        <div className={`${styles.formSection} ${styles.consultationFormSection}`}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 11H3m3 8H3m5-13H3m13 13h-2a4 4 0 01-4-4V6a4 4 0 014-4h2v14z" stroke="currentColor" strokeWidth="2"/>
                <path d="M9 7h1a4 4 0 014 4v1a4 4 0 004 4h1" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <h2 className={styles.sectionTitle}>Patient Information & Symptoms</h2>
          </div>
          
          <form onSubmit={handleSubmit} className={styles.consultationForm}>
            {/* Patient Information */}
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Last Name *</label>
                <input 
                  type="text" 
                  name="lastName" 
                  value={formData.lastName} 
                  onChange={handleInputChange} 
                  className={styles.formInput} 
                  placeholder="Enter last name"
                  autoComplete="off" 
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>First Name *</label>
                <input 
                  type="text" 
                  name="firstName" 
                  value={formData.firstName} 
                  onChange={handleInputChange} 
                  className={styles.formInput} 
                  placeholder="Enter first name"
                  autoComplete="off" 
                  required
                />
              </div>
            </div>
            
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Middle Name</label>
                <input 
                  type="text" 
                  name="middleName" 
                  value={formData.middleName} 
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
                  value={formData.aka} 
                  onChange={handleInputChange} 
                  className={styles.formInput} 
                  placeholder="Also Known As"
                  autoComplete="off" 
                />
              </div>
            </div>

            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Age</label>
                <input 
                  type="number" 
                  name="age" 
                  value={formData.age} 
                  onChange={handleInputChange} 
                  className={styles.formInput} 
                  placeholder="Enter age"
                  min="1"
                  max="120"
                />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Date *</label>
                <input 
                  type="date" 
                  name="date" 
                  value={formData.date} 
                  onChange={handleInputChange} 
                  className={styles.formInput} 
                  required
                />
              </div>
            </div>

            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Cell/Dorm</label>
                <input 
                  type="text" 
                  name="cellDorm" 
                  value={formData.cellDorm} 
                  onChange={handleInputChange} 
                  className={styles.formInput} 
                  placeholder="Enter cell or dorm number"
                  autoComplete="off" 
                />
              </div>
              <div className={styles.formGroup}>
                {/* Empty space for grid alignment */}
              </div>
            </div>

            {/* Symptoms and Diagnosis */}
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Chief Complaint (Symptoms Based) *</label>
              <textarea 
                name="chiefComplaint" 
                value={formData.chiefComplaint} 
                onChange={handleInputChange} 
                className={styles.formTextarea} 
                placeholder="Describe the main symptoms and complaints..."
                rows="4"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Diagnosis/Assessment</label>
              <textarea 
                name="diagnosis" 
                value={formData.diagnosis} 
                onChange={handleInputChange} 
                className={styles.formTextarea} 
                placeholder="Enter diagnosis, assessment, or recommendations..."
                rows="3"
              />
            </div>

            {/* Action Buttons */}
            <div className={styles.formActions}>
              <button 
                type="button" 
                className={styles.clearButton}
                onClick={() => setFormData({
                  lastName: '',
                  firstName: '',
                  middleName: '',
                  aka: '',
                  age: '',
                  date: '',
                  cellDorm: '',
                  chiefComplaint: '',
                  diagnosis: ''
                })}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3 6h18l-1.5 14H4.5L3 6zM8 6V4a2 2 0 012-2h4a2 2 0 012 2v2" stroke="currentColor" strokeWidth="2"/>
                </svg>
                Clear Form
              </button>
              <button 
                type="submit" 
                className={styles.submitButton}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <svg className={styles.spinner} width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                    Saving...
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="2"/>
                      <polyline points="17,21 17,13 7,13 7,21" stroke="currentColor" strokeWidth="2"/>
                      <polyline points="7,3 7,8 15,8" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                    Save Consultation
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Success Message */}
          {submitSuccess && (
            <div className={styles.successMessage}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2"/>
              </svg>
              <p>Consultation symptoms saved successfully!</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Regular standalone version
  return (
    <div className={styles.consultSymptomsContainer}>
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
          <div className={styles.currentDateTime}>
            <div className={styles.dateTime}>
              <span className={styles.date}>{new Date().toLocaleDateString()}</span>
              <span className={styles.time}>{new Date().toLocaleTimeString()}</span>
            </div>
          </div>
          
          <div className={`${styles.profileSection} profile-section`}>
            <div className={styles.profileInfo} onClick={toggleDropdown}>
              <div className={styles.profileAvatar}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                  <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </div>
              <div className={styles.profileDetails}>
                <span className={styles.userName}>Administrator</span>
                <span className={styles.userRole}>System Admin</span>
              </div>
              <svg className={`${styles.dropdownArrow} ${isDropdownOpen ? styles.open : ''}`} width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <polyline points="6,9 12,15 18,9" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            
            {isDropdownOpen && (
              <div className={styles.dropdownMenu}>
                <div className={styles.dropdownItem}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                    <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Profile Settings
                </div>
                <div className={styles.dropdownDivider}></div>
                <div className={styles.dropdownItem} onClick={handleLogout}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" strokeWidth="2"/>
                    <polyline points="16,17 21,12 16,7" stroke="currentColor" strokeWidth="2"/>
                    <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Logout
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={styles.mainContent}>
        <div className={styles.contentWrapper}>
          {/* Content Header */}
          <div className={styles.contentHeader}>
            <div className={styles.headerContent}>
              <div className={styles.headerText}>
                <h1 className={styles.pageTitle}>Consultation Symptoms</h1>
                <p className={styles.pageSubtitle}>Record patient consultation and symptoms</p>
              </div>
            </div>
          </div>

          {/* Consultation Form Section */}
          <div className={styles.formContainer}>
            <div className={`${styles.formSection} ${styles.consultationFormSection}`}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionIcon}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 11H3m3 8H3m5-13H3m13 13h-2a4 4 0 01-4-4V6a4 4 0 014-4h2v14z" stroke="currentColor" strokeWidth="2"/>
                  <path d="M9 7h1a4 4 0 014 4v1a4 4 0 004 4h1" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </div>
              <h2 className={styles.sectionTitle}>Patient Information & Symptoms</h2>
            </div>
            
            <form onSubmit={handleSubmit} className={styles.consultationForm}>
              {/* Patient Information */}
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Last Name *</label>
                  <input 
                    type="text" 
                    name="lastName" 
                    value={formData.lastName} 
                    onChange={handleInputChange} 
                    className={styles.formInput} 
                    placeholder="Enter last name"
                    autoComplete="off" 
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>First Name *</label>
                  <input 
                    type="text" 
                    name="firstName" 
                    value={formData.firstName} 
                    onChange={handleInputChange} 
                    className={styles.formInput} 
                    placeholder="Enter first name"
                    autoComplete="off" 
                    required
                  />
                </div>
              </div>
              
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Middle Name</label>
                  <input 
                    type="text" 
                    name="middleName" 
                    value={formData.middleName} 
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
                    value={formData.aka} 
                    onChange={handleInputChange} 
                    className={styles.formInput} 
                    placeholder="Also Known As"
                    autoComplete="off" 
                  />
                </div>
              </div>

              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Age</label>
                  <input 
                    type="number" 
                    name="age" 
                    value={formData.age} 
                    onChange={handleInputChange} 
                    className={styles.formInput} 
                    placeholder="Enter age"
                    min="1"
                    max="120"
                    autoComplete="off" 
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Date *</label>
                  <input 
                    type="date" 
                    name="date" 
                    value={formData.date} 
                    onChange={handleInputChange} 
                    className={styles.formInput} 
                    required
                  />
                </div>
              </div>

              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Cell/Dorm</label>
                  <input 
                    type="text" 
                    name="cellDorm" 
                    value={formData.cellDorm} 
                    onChange={handleInputChange} 
                    className={styles.formInput} 
                    placeholder="Enter cell or dorm number"
                    autoComplete="off" 
                  />
                </div>
                <div className={styles.formGroup}>
                  {/* Empty space for grid alignment */}
                </div>
              </div>

              {/* Symptoms and Diagnosis */}
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Chief Complaint (Symptoms Based) *</label>
                <textarea 
                  name="chiefComplaint" 
                  value={formData.chiefComplaint} 
                  onChange={handleInputChange} 
                  className={styles.formTextarea} 
                  placeholder="Describe the main symptoms and complaints..."
                  rows="4"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Working Impression/Diagnosis</label>
                <textarea 
                  name="workingImpression" 
                  value={formData.workingImpression} 
                  onChange={handleInputChange} 
                  className={styles.formTextarea} 
                  placeholder="Enter working impression or diagnosis..."
                  rows="3"
                />
              </div>
              
              <div className={styles.formButtons}>
                <button 
                  type="button" 
                  onClick={handleClearForm} 
                  className={styles.clearButton}
                  disabled={isSubmitting}
                >
                  Clear Form
                </button>
                <button 
                  type="submit" 
                  className={styles.submitButton}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <svg className={styles.spinner} width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                      Saving...
                    </>
                  ) : (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="2"/>
                        <polyline points="17,21 17,13 7,13 7,21" stroke="currentColor" strokeWidth="2"/>
                        <polyline points="7,3 7,8 15,8" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                      Save Consultation
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Success Message */}
            {submitSuccess && (
              <div className={styles.successMessage}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2"/>
                </svg>
                <p>Consultation symptoms saved successfully!</p>
              </div>
            )}
          </div>
        </div>
        </div>
      </main>
    </div>
  );
}

export default ConsultSymptoms;