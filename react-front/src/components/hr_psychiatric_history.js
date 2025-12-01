import React, { useState } from 'react';
// ...existing code...
import styles from '../css-isolated/hr_psychiatric_history.module.css';

function PsychiatricHistory({ values, onChange, onSubmit, isDarkMode = true, sex }) {
  // Active section state (1 = Psychiatric History, 2 = ARV Treatment, 3 = OB/GYNE & Vaccines)
  const [activeSection, setActiveSection] = useState(1);

  // Helper functions for date handling
  const months = [
    { value: '', label: 'Month' },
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
    if (!month) return 31; // Default to 31 if no month selected
    
    const monthNum = parseInt(month);
    
    // Handle different months
    if (monthNum === 2) { // February
      if (!year) return 29; // Show 29 if no year selected yet
      const yearNum = parseInt(year);
      // Leap year calculation
      if ((yearNum % 4 === 0 && yearNum % 100 !== 0) || (yearNum % 400 === 0)) {
        return 29; // Leap year February
      } else {
        return 28; // Regular February
      }
    } else if ([4, 6, 9, 11].includes(monthNum)) { // April, June, September, November
      return 30;
    } else { // January, March, May, July, August, October, December
      return 31;
    }
  };

  const parseDate = (dateString) => {
    if (!dateString) return { month: '', day: '', year: '' };
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return { month: '', day: '', year: '' };
    return {
      month: String(date.getMonth() + 1).padStart(2, '0'),
      day: String(date.getDate()).padStart(2, '0'),
      year: String(date.getFullYear())
    };
  };

  const formatDate = (month, day, year) => {
    if (!month || !day || !year) return '';
    return `${year}-${month}-${day}`;
  };

  const handleDateChange = (field, type, value) => {
    // Get current individual values, preserving existing ones
    const currentMonth = formData[`${field}_month`] || parseDate(formData[field] || '').month;
    const currentDay = formData[`${field}_day`] || parseDate(formData[field] || '').day;
    const currentYear = formData[`${field}_year`] || parseDate(formData[field] || '').year;
    
    // Update only the specific part that changed
    let newDate = {
      month: type === 'month' ? value : currentMonth,
      day: type === 'day' ? value : currentDay,
      year: type === 'year' ? value : currentYear
    };
    
    // If month or year changed, validate the day
    if (type === 'month' || type === 'year') {
      const maxDays = getDaysInMonth(newDate.month, newDate.year);
      const currentDayNum = parseInt(newDate.day);
      
      // If current selected day exceeds the max days for the new month/year, reset day
      if (newDate.day && currentDayNum > maxDays) {
        newDate.day = '';
      }
    }
    
    // Create the new date string if we have all components, or empty string if not
    let formattedDate = '';
    if (newDate.month && newDate.day && newDate.year) {
      formattedDate = formatDate(newDate.month, newDate.day, newDate.year);
    }
    
    const updated = {
      ...formData,
      [field]: formattedDate,
      [`${field}_month`]: newDate.month,
      [`${field}_day`]: newDate.day,
      [`${field}_year`]: newDate.year
    };
    
    setFormData(updated);
    if (onChange) onChange(updated);
  };

  const [formData, setFormData] = useState(values || {
    // Past Psychiatric History
    consultationWithPsychiatrist: '',
    consultationWhen: '',
    consultationWhere: '',
    confinementInPsychiatricFacility: '',
    confinementWhen: '',
    diagnosis: '',
    medicationTaken: '',
    
    // ARV Treatment
    arvTreatment: '',
    arvTreatmentFrom: '',
    arvTreatmentPlace: '',
    
    // OB/GYNE History
    obGyneApplicable: '',
    lmp: '',
    gravida: '',
    parity: '',
    
    // Vaccines
    vaccines: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let updated = { ...formData, [name]: value };

    // When user selects 'No' for confinement, clear related fields
    if (name === 'confinementInPsychiatricFacility' && value === 'No') {
      updated = {
        ...updated,
        confinementWhen: '',
        diagnosis: '',
        medicationTaken: ''
      };
    }

    // When user selects 'No' for consultation with psychiatrist, clear related fields
    if (name === 'consultationWithPsychiatrist' && value === 'No') {
      updated = {
        ...updated,
        consultationWhen: '',
        consultationWhere: ''
      };
    }

    // When user selects 'No' for ARV treatment, clear related fields
    if (name === 'arvTreatment' && value === 'No') {
      updated = {
        ...updated,
        arvTreatmentFrom: '',
        arvTreatmentPlace: ''
      };
    }

    // When user selects 'No' for OB/GYNE applicability, clear related fields
    if (name === 'obGyneApplicable' && value === 'No') {
      updated = {
        ...updated,
        lmp: '',
        gravida: '',
        parity: '',
        vaccines: ''
      };
    }
    setFormData(updated);
    if (onChange) onChange(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) onSubmit(formData);
  };

  // Check if OB-GYN section should be disabled
  const isObGyneDisabled = !sex || sex !== 'F';

  return (
        <form onSubmit={handleSubmit} autoComplete="off" className={styles.contentWrapper}>
          {/* Section 1: Past Psychiatric History */}
          {activeSection === 1 && (
          <div className={styles.formSection}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionIcon}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </div>
              <h2 className={styles.sectionTitle}>Past Psychiatric History</h2>
              <div className={styles.navigationButtons}>
                <button
                  type="button"
                  className={styles.toggleButton}
                  onClick={() => setActiveSection(2)}
                >
                  Next
                </button>
              </div>
            </div>
              <div className={styles.formGrid}>
                {/* Compact Three Column Layout */}
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Psychiatrist Consultation</label>
                    <div className={styles.radioGroup}>
                      {['Yes', 'No'].map(option => (
                        <label key={option} className={styles.radioOption}>
                          <input
                            type="radio"
                            name="consultationWithPsychiatrist"
                            value={option}
                            checked={formData.consultationWithPsychiatrist === option}
                            onChange={handleInputChange}
                            className={styles.radioInput}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>When (MM/DD/YY)</label>
                    <div className={styles.datePickerContainer}>
                      <select 
                        value={formData.consultationWhen_month || parseDate(formData.consultationWhen || '').month} 
                        onChange={(e) => handleDateChange('consultationWhen', 'month', e.target.value)}
                        className={`${styles.formInput} ${styles.dateSelect}`}
                        disabled={formData.consultationWithPsychiatrist !== 'Yes'}
                      >
                        {months.map(month => (
                          <option key={month.value} value={month.value}>{month.label}</option>
                        ))}
                      </select>
                      <select 
                        value={formData.consultationWhen_day || parseDate(formData.consultationWhen || '').day} 
                        onChange={(e) => handleDateChange('consultationWhen', 'day', e.target.value)}
                        className={`${styles.formInput} ${styles.dateSelect}`}
                        disabled={formData.consultationWithPsychiatrist !== 'Yes'}
                      >
                        <option value="">Day</option>
                        {Array.from({ length: getDaysInMonth(formData.consultationWhen_month || parseDate(formData.consultationWhen || '').month, formData.consultationWhen_year || parseDate(formData.consultationWhen || '').year) }, (_, i) => {
                          const day = String(i + 1).padStart(2, '0');
                          return <option key={day} value={day}>{i + 1}</option>;
                        })}
                      </select>
                      <select 
                        value={formData.consultationWhen_year || parseDate(formData.consultationWhen || '').year} 
                        onChange={(e) => handleDateChange('consultationWhen', 'year', e.target.value)}
                        className={`${styles.formInput} ${styles.dateSelect}`}
                        disabled={formData.consultationWithPsychiatrist !== 'Yes'}
                      >
                        <option value="">Year</option>
                        {Array.from({ length: 50 }, (_, i) => {
                          const year = new Date().getFullYear() - i;
                          return <option key={year} value={year}>{year}</option>;
                        })}
                      </select>
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Where</label>
                    <input
                      type="text"
                      name="consultationWhere"
                      value={formData.consultationWhere}
                      onChange={handleInputChange}
                      className={styles.formInput}
                      placeholder="Facility/location"
                      disabled={formData.consultationWithPsychiatrist !== 'Yes'}
                      autoComplete='off'
                    />
                  </div>
                </div>

                {/* Second Row */}
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Psychiatric Facility Confinement</label>
                    <div className={styles.radioGroup}>
                      {['Yes', 'No'].map(option => (
                        <label key={option} className={styles.radioOption}>
                          <input
                            type="radio"
                            name="confinementInPsychiatricFacility"
                            value={option}
                            checked={formData.confinementInPsychiatricFacility === option}
                            onChange={handleInputChange}
                            className={styles.radioInput}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>When (MM/DD/YY)</label>
                    <div className={styles.datePickerContainer}>
                      <select 
                        value={formData.confinementWhen_month || parseDate(formData.confinementWhen || '').month} 
                        onChange={(e) => handleDateChange('confinementWhen', 'month', e.target.value)}
                        className={`${styles.formInput} ${styles.dateSelect}`}
                        disabled={formData.confinementInPsychiatricFacility !== 'Yes'}
                      >
                        {months.map(month => (
                          <option key={month.value} value={month.value}>{month.label}</option>
                        ))}
                      </select>
                      <select 
                        value={formData.confinementWhen_day || parseDate(formData.confinementWhen || '').day} 
                        onChange={(e) => handleDateChange('confinementWhen', 'day', e.target.value)}
                        className={`${styles.formInput} ${styles.dateSelect}`}
                        disabled={formData.confinementInPsychiatricFacility !== 'Yes'}
                      >
                        <option value="">Day</option>
                        {Array.from({ length: getDaysInMonth(formData.confinementWhen_month || parseDate(formData.confinementWhen || '').month, formData.confinementWhen_year || parseDate(formData.confinementWhen || '').year) }, (_, i) => {
                          const day = String(i + 1).padStart(2, '0');
                          return <option key={day} value={day}>{i + 1}</option>;
                        })}
                      </select>
                      <select 
                        value={formData.confinementWhen_year || parseDate(formData.confinementWhen || '').year} 
                        onChange={(e) => handleDateChange('confinementWhen', 'year', e.target.value)}
                        className={`${styles.formInput} ${styles.dateSelect}`}
                        disabled={formData.confinementInPsychiatricFacility !== 'Yes'}
                      >
                        <option value="">Year</option>
                        {Array.from({ length: 50 }, (_, i) => {
                          const year = new Date().getFullYear() - i;
                          return <option key={year} value={year}>{year}</option>;
                        })}
                      </select>
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Diagnosis</label>
                    <textarea
                      name="diagnosis"
                      value={formData.diagnosis}
                      onChange={handleInputChange}
                      className={styles.formTextarea}
                      placeholder="Diagnosis details..."
                      disabled={formData.confinementInPsychiatricFacility !== 'Yes'}
                    />
                  </div>
                </div>

                {/* Third Row */}
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Medication Taken</label>
                    <textarea
                      name="medicationTaken"
                      value={formData.medicationTaken}
                      onChange={handleInputChange}
                      className={styles.formTextarea}
                      placeholder="Medications..."
                      disabled={formData.confinementInPsychiatricFacility !== 'Yes'}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    {/* Empty for layout balance */}
                  </div>
                  <div className={styles.formGroup}>
                    {/* Empty for layout balance */}
                  </div>
                </div>
              </div>
            </div>
          )}

            {/* Section 2: ARV Treatment */}
            {activeSection === 2 && (
              <div className={styles.formSection}>
                <div className={styles.sectionHeader}>
                <div className={styles.sectionIcon}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <h2 className={styles.sectionTitle}>ARV Treatment</h2>
                <div className={styles.navigationButtons}>
                  <button
                    type="button"
                    className={styles.backButton}
                    onClick={() => setActiveSection(1)}
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    className={styles.toggleButton}
                    onClick={() => setActiveSection(3)}
                  >
                    Next
                  </button>
                </div>
              </div>
              <div className={styles.formGrid}>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>ARV Treatment</label>
                    <div className={styles.radioGroup}>
                      {['Yes', 'No'].map(option => (
                        <label key={option} className={styles.radioOption}>
                          <input
                            type="radio"
                            name="arvTreatment"
                            value={option}
                            checked={formData.arvTreatment === option}
                            onChange={handleInputChange}
                            className={styles.radioInput}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>From (MM/DD/YY)</label>
                    <div className={styles.datePickerContainer}>
                      <select 
                        value={formData.arvTreatmentFrom_month || parseDate(formData.arvTreatmentFrom || '').month} 
                        onChange={(e) => handleDateChange('arvTreatmentFrom', 'month', e.target.value)}
                        className={`${styles.formInput} ${styles.dateSelect}`}
                        disabled={formData.arvTreatment !== 'Yes'}
                      >
                        {months.map(month => (
                          <option key={month.value} value={month.value}>{month.label}</option>
                        ))}
                      </select>
                      <select 
                        value={formData.arvTreatmentFrom_day || parseDate(formData.arvTreatmentFrom || '').day} 
                        onChange={(e) => handleDateChange('arvTreatmentFrom', 'day', e.target.value)}
                        className={`${styles.formInput} ${styles.dateSelect}`}
                        disabled={formData.arvTreatment !== 'Yes'}
                      >
                        <option value="">Day</option>
                        {Array.from({ length: getDaysInMonth(formData.arvTreatmentFrom_month || parseDate(formData.arvTreatmentFrom || '').month, formData.arvTreatmentFrom_year || parseDate(formData.arvTreatmentFrom || '').year) }, (_, i) => {
                          const day = String(i + 1).padStart(2, '0');
                          return <option key={day} value={day}>{i + 1}</option>;
                        })}
                      </select>
                      <select 
                        value={formData.arvTreatmentFrom_year || parseDate(formData.arvTreatmentFrom || '').year} 
                        onChange={(e) => handleDateChange('arvTreatmentFrom', 'year', e.target.value)}
                        className={`${styles.formInput} ${styles.dateSelect}`}
                        disabled={formData.arvTreatment !== 'Yes'}
                      >
                        <option value="">Year</option>
                        {Array.from({ length: 50 }, (_, i) => {
                          const year = new Date().getFullYear() - i;
                          return <option key={year} value={year}>{year}</option>;
                        })}
                      </select>
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Place</label>
                    <input
                      type="text"
                      name="arvTreatmentPlace"
                      value={formData.arvTreatmentPlace}
                      onChange={handleInputChange}
                      className={styles.formInput}
                      placeholder="Treatment facility"
                      disabled={formData.arvTreatment !== 'Yes'}
                      autoComplete='off'
                    />
                  </div>
                </div>
              </div>
            </div>
            )}

              {/* Section 3: OB/GYNE History & Vaccines */}
              {activeSection === 3 && (
              <div className={`${styles.formSection} ${isObGyneDisabled ? styles.disabledSection : ''}`}>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionIcon}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <h2 className={styles.sectionTitle}>OB/GYNE History & Vaccines</h2>
                <div className={styles.navigationButtons}>
                  <button
                    type="button"
                    className={styles.backButton}
                    onClick={() => setActiveSection(2)}
                  >
                    Back
                  </button>
                </div>
              </div>
              <div className={styles.formGrid}>
                {/* Compact Layout */}
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>OB/GYNE Applicable</label>
                    <div className={styles.radioGroup}>
                      {['Yes', 'No'].map(option => (
                        <label key={option} className={styles.radioOption}>
                          <input
                            type="radio"
                            name="obGyneApplicable"
                            value={option}
                            checked={formData.obGyneApplicable === option}
                            onChange={handleInputChange}
                            className={styles.radioInput}
                            disabled={isObGyneDisabled}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>LMP (MM/DD/YY)</label>
                    <div className={styles.datePickerContainer}>
                      <select 
                        value={formData.lmp_month || parseDate(formData.lmp || '').month} 
                        onChange={(e) => handleDateChange('lmp', 'month', e.target.value)}
                        className={`${styles.formInput} ${styles.dateSelect}`}
                        disabled={isObGyneDisabled || formData.obGyneApplicable !== 'Yes'}
                      >
                        {months.map(month => (
                          <option key={month.value} value={month.value}>{month.label}</option>
                        ))}
                      </select>
                      <select 
                        value={formData.lmp_day || parseDate(formData.lmp || '').day} 
                        onChange={(e) => handleDateChange('lmp', 'day', e.target.value)}
                        className={`${styles.formInput} ${styles.dateSelect}`}
                        disabled={isObGyneDisabled || formData.obGyneApplicable !== 'Yes'}
                      >
                        <option value="">Day</option>
                        {Array.from({ length: getDaysInMonth(formData.lmp_month || parseDate(formData.lmp || '').month, formData.lmp_year || parseDate(formData.lmp || '').year) }, (_, i) => {
                          const day = String(i + 1).padStart(2, '0');
                          return <option key={day} value={day}>{i + 1}</option>;
                        })}
                      </select>
                      <select 
                        value={formData.lmp_year || parseDate(formData.lmp || '').year} 
                        onChange={(e) => handleDateChange('lmp', 'year', e.target.value)}
                        className={`${styles.formInput} ${styles.dateSelect}`}
                        disabled={isObGyneDisabled || formData.obGyneApplicable !== 'Yes'}
                      >
                        <option value="">Year</option>
                        {Array.from({ length: 30 }, (_, i) => {
                          const year = new Date().getFullYear() - i;
                          return <option key={year} value={year}>{year}</option>;
                        })}
                      </select>
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Vaccines</label>
                    <textarea
                      name="vaccines"
                      value={formData.vaccines}
                      onChange={handleInputChange}
                      className={styles.formTextarea}
                      placeholder="Known vaccines..."
                      disabled={isObGyneDisabled || formData.obGyneApplicable !== 'Yes'}
                    />
                  </div>
                </div>

                {/* Second Row */}
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>G (Gravida)</label>
                    <input
                      type="text"
                      name="gravida"
                      value={formData.gravida}
                      onChange={handleInputChange}
                      className={styles.formInput}
                      placeholder="Gravida"
                      disabled={isObGyneDisabled || formData.obGyneApplicable !== 'Yes'}
                      autoComplete='off'
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>P (Parity)</label>
                    <input
                      type="text"
                      name="parity"
                      value={formData.parity}
                      onChange={handleInputChange}
                      className={styles.formInput}
                      placeholder="Parity"
                      disabled={isObGyneDisabled || formData.obGyneApplicable !== 'Yes'}
                      autoComplete='off'
                    />
                  </div>
                  <div className={styles.formGroup}>
                    {/* Empty for layout balance */}
                  </div>
                </div>
              </div>
              </div>
              )}

        </form>
  );
}

export default PsychiatricHistory;