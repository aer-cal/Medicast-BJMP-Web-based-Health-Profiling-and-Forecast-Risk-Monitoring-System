import React from 'react';
import styles from '../css-isolated/jbr_arrest_info.module.css';
import 'react-datepicker/dist/react-datepicker.css';
import DatePicker from 'react-datepicker';

function JBRArrestInfo({ data = {}, onChange, initialData = {}, isDarkMode = false }) {
  const formData = data;
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (onChange) onChange({ ...formData, [name]: value });
  };

  // Helper for react-datepicker
  const handleDateChange = (name, date) => {
    if (onChange) {
      onChange({ ...formData, [name]: date });
    }
  };

  return (
    <>
      {/* Arrest Details Section */}
      <div className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2"/>
                <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <h2 className={styles.sectionTitle}>Arrest Information</h2>
          </div>

          <div className={styles.formGrid}>
            <div className={`${styles.formRow} ${styles.twoColumns}`}>
              <div className={styles.formGroup}>
                <label className={`${styles.formLabel} ${styles.withIcon}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" strokeWidth="2"/>
                    <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Place of Arrest
                </label>
                <input 
                  type="text" 
                  name="placeOfArrest" 
                  value={formData.placeOfArrest || ''} 
                  onChange={handleInputChange} 
                  className={styles.formInput}
                  placeholder="Enter location where arrest occurred"
                  autoComplete="off"
                />
              </div>
              
              <div className={`${styles.formGroup} ${styles.datePickerGroup}`}>
                <label className={`${styles.formLabel} ${styles.withIcon}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                    <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2"/>
                    <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2"/>
                    <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2"/>
                    <circle cx="8" cy="14" r="1" stroke="currentColor" strokeWidth="2"/>
                    <circle cx="12" cy="14" r="1" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Time and Date of Arrest
                </label>
                <div className={styles.modernDatepickerWrapper}>
                  <DatePicker
                    selected={formData.timeDateOfArrest ? new Date(formData.timeDateOfArrest) : null}
                    onChange={date => handleDateChange('timeDateOfArrest', date)}
                    showTimeSelect
                    dateFormat="MM/dd/yyyy h:mm aa"
                    wrapperClassName={styles.arrestInfoDatepickerWrapper}
                    popperClassName={styles.arrestInfoDatepickerPopper}
                    placeholderText="Select date and time"
                    name="timeDateOfArrest"
                    className={`${styles.formInput} ${styles.modernDatepicker}`}
                    showMonthDropdown
                    showYearDropdown
                    dropdownMode="select"
                    popperPlacement="top"
                    portalId="arrest-datepicker-portal"
                    autoComplete="off"
                  />
                  <div className={styles.datepickerIcon}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                      <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2"/>
                      <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2"/>
                      <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            <div className={`${styles.formRow} ${styles.singleColumn}`}>
              <div className={styles.formGroup}>
                <label className={`${styles.formLabel} ${styles.withIcon}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2"/>
                    <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Arresting Officer/Unit
                </label>
                <input 
                  type="text" 
                  name="arrestingOfficer" 
                  value={formData.arrestingOfficer || ''} 
                  onChange={handleInputChange} 
                  className={styles.formInput}
                  placeholder="Enter name of arresting officer or unit"
                  autoComplete="off"
                />
              </div>
            </div>

            <div className={`${styles.formRow} ${styles.singleColumn}`}>
              <div className={styles.formGroup}>
                <label className={`${styles.formLabel} ${styles.withIcon}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2"/>
                    <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2"/>
                    <line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" strokeWidth="2"/>
                    <line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Circumstances Surrounding Arrest
                </label>
                <textarea 
                  name="circumstances" 
                  value={formData.circumstances || ''} 
                  onChange={handleInputChange} 
                  className={`${styles.formInput} ${styles.formTextarea}`}
                  placeholder="Describe the circumstances leading to the arrest"
                  rows="3"
                  autoComplete="off"
                />
              </div>
            </div>
          </div>
        </div>

      {/* Confinement Details Section */}
      <div className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="3" y="11" width="18" height="10" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                <circle cx="12" cy="16" r="1" stroke="currentColor" strokeWidth="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <h2 className={styles.sectionTitle}>Confinement Details</h2>
          </div>

          <div className={styles.formGrid}>
            <div className={`${styles.formRow} ${styles.singleColumn}`}>
              <div className={`${styles.formGroup} ${styles.datePickerGroup}`}>
                <label className={`${styles.formLabel} ${styles.withIcon}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                    <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2"/>
                    <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2"/>
                    <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2"/>
                    <circle cx="16" cy="14" r="1" stroke="currentColor" strokeWidth="2"/>
                    <circle cx="12" cy="18" r="1" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Time and Date Received for Confinement
                </label>
                <div className={styles.modernDatepickerWrapper}>
                  <DatePicker
                    selected={formData.timeDateReceived ? new Date(formData.timeDateReceived) : null}
                    onChange={date => handleDateChange('timeDateReceived', date)}
                    showTimeSelect
                    dateFormat="MM/dd/yyyy h:mm aa"
                    wrapperClassName={styles.arrestInfoDatepickerWrapper}
                    popperClassName={styles.arrestInfoDatepickerPopper}
                    placeholderText="Select date and time of confinement"
                    name="timeDateReceived"
                    className={`${styles.formInput} ${styles.modernDatepicker}`}
                    showMonthDropdown
                    showYearDropdown
                    dropdownMode="select"
                    popperPlacement="top"
                    portalId="confinement-datepicker-portal"
                    autoComplete="off"
                  />
                  <div className={styles.datepickerIcon}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                      <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2"/>
                      <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2"/>
                      <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                  </div>
                </div>
                {formData.timeDateReceived && (
                  <div className={styles.dateConfirmation}>
                    <div className={styles.confirmationDot}></div>
                    <span>Confinement time recorded</span>
                  </div>
                )}
              </div>
            </div>
          </div>
      </div>
    </>
  );
}

export default JBRArrestInfo;