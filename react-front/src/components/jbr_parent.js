import React from 'react';
import styles from '../css-isolated/jbr_parent.module.css';

function JBRParentInfo({ data = {}, onChange, initialData = {}, isDarkMode = false }) {
  const formData = data;
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (onChange) onChange({ ...formData, [name]: value });
  };

  return (
    <div className={styles.jailBookingContainer}>
      <div className={styles.contentWrapper}>
        {/* Father Information Section */}
        <div className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <h2 className={styles.sectionTitle}>Father's Information</h2>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={`${styles.formLabel} ${styles.withIcon}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                    <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Father's Full Name
                </label>
                <input 
                  type="text" 
                  name="fatherName" 
                  value={formData.fatherName || ''} 
                  onChange={handleInputChange} 
                  className={styles.formInput}
                  placeholder="Enter father's complete name"
                  autoComplete="off"
                />
              </div>
              
              <div className={styles.formGroup}>
                <label className={`${styles.formLabel} ${styles.withIcon}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" strokeWidth="2"/>
                    <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Place of Birth
                </label>
                <input 
                  type="text" 
                  name="fatherPlaceOfBirth" 
                  value={formData.fatherPlaceOfBirth || ''} 
                  onChange={handleInputChange} 
                  className={styles.formInput}
                  placeholder="City, Province/State, Country"
                  autoComplete="off"
                />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={`${styles.formLabel} ${styles.withIcon}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                    <line x1="8" y1="21" x2="16" y2="21" stroke="currentColor" strokeWidth="2"/>
                    <line x1="12" y1="17" x2="12" y2="21" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Occupation
                </label>
                <input 
                  type="text" 
                  name="fatherOccupation" 
                  value={formData.fatherOccupation || ''} 
                  onChange={handleInputChange} 
                  className={styles.formInput}
                  placeholder="Enter father's occupation"
                  autoComplete="off"
                />
              </div>
              
              <div className={styles.formGroup}>
                <label className={`${styles.formLabel} ${styles.withIcon}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke="currentColor" strokeWidth="2"/>
                    <polyline points="9,22 9,12 15,12 15,22" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Current Address
                </label>
                <input 
                  type="text" 
                  name="fatherAddress" 
                  value={formData.fatherAddress || ''} 
                  onChange={handleInputChange} 
                  className={styles.formInput}
                  placeholder="Complete address"
                  autoComplete="off"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Mother Information Section */}
        <div className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <h2 className={styles.sectionTitle}>Mother's Information</h2>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={`${styles.formLabel} ${styles.withIcon}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                    <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Mother's Full Name
                </label>
                <input 
                  type="text" 
                  name="motherName" 
                  value={formData.motherName || ''} 
                  onChange={handleInputChange} 
                  className={styles.formInput}
                  placeholder="Enter mother's complete name"
                  autoComplete="off"
                />
              </div>
              
              <div className={styles.formGroup}>
                <label className={`${styles.formLabel} ${styles.withIcon}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" strokeWidth="2"/>
                    <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Place of Birth
                </label>
                <input 
                  type="text" 
                  name="motherPlaceOfBirth" 
                  value={formData.motherPlaceOfBirth || ''} 
                  onChange={handleInputChange} 
                  className={styles.formInput}
                  placeholder="City, Province/State, Country"
                  autoComplete="off"
                />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={`${styles.formLabel} ${styles.withIcon}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                    <line x1="8" y1="21" x2="16" y2="21" stroke="currentColor" strokeWidth="2"/>
                    <line x1="12" y1="17" x2="12" y2="21" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Occupation
                </label>
                <input 
                  type="text" 
                  name="motherOccupation" 
                  value={formData.motherOccupation || ''} 
                  onChange={handleInputChange} 
                  className={styles.formInput}
                  placeholder="Enter mother's occupation"
                  autoComplete="off"
                />
              </div>
              
              <div className={styles.formGroup}>
                <label className={`${styles.formLabel} ${styles.withIcon}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke="currentColor" strokeWidth="2"/>
                    <polyline points="9,22 9,12 15,12 15,22" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Current Address
                </label>
                <input 
                  type="text" 
                  name="motherAddress" 
                  value={formData.motherAddress || ''} 
                  onChange={handleInputChange} 
                  className={styles.formInput}
                  placeholder="Complete address"
                  autoComplete="off"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default JBRParentInfo;