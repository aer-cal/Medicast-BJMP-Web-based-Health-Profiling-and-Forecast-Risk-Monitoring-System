import React from 'react';
import styles from '../css-isolated/hr_drugs_history.module.css';


function DrugsHistory({ values = {}, onChange, isDarkMode = false }) {
  const defaultFormData = {
    alcoholDrinker: '',
    alcoholAgeAtOnset: '',
    alcoholFrequencyPerWeek: '',
    alcoholVolumeConsumed: '',
    alcoholTypeOfDrinks: '',
    smokingStatus: '',
    smokingAgeAtOnset: '',
    cigarettesPerDay: '',
    useOfIllicitDrugs: '',
    drugsAgeAtOnset: '',
    injectingDrugs: '',
    multipleDrugsAtOnce: '',
    primaryUse: { frequency: '', lastIntake: '' },
    secondaryUse: { frequency: '', lastIntake: '' },
    otherUse: { frequency: '', lastIntake: '' }
  };
  const formData = { ...defaultFormData, ...values };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let updated = { ...formData, [name]: value };

    // Clear dependent fields if set to 'No' or 'Never smoked'
    if (name === 'alcoholDrinker' && value === 'No') {
      updated = {
        ...updated,
        alcoholAgeAtOnset: '',
        alcoholFrequencyPerWeek: '',
        alcoholVolumeConsumed: '',
        alcoholTypeOfDrinks: ''
      };
    }
    if (name === 'smokingStatus' && value === 'Never smoked') {
      updated = {
        ...updated,
        smokingAgeAtOnset: '',
        cigarettesPerDay: ''
      };
    }
    if (name === 'useOfIllicitDrugs' && value === 'No') {
      updated = {
        ...updated,
        drugsAgeAtOnset: '',
        injectingDrugs: '',
        multipleDrugsAtOnce: '',
        primaryUse: { frequency: '', lastIntake: '' },
        secondaryUse: { frequency: '', lastIntake: '' },
        otherUse: { frequency: '', lastIntake: '' }
      };
    }
    // Clear drug use details if user selects 'No' for multiple drugs at once
    if (name === 'multipleDrugsAtOnce' && value === 'No') {
      updated = {
        ...updated,
        primaryUse: { frequency: '', lastIntake: '' },
        secondaryUse: { frequency: '', lastIntake: '' },
        otherUse: { frequency: '', lastIntake: '' }
      };
    }
    onChange && onChange(updated);
  };

  const handleDrugUseChange = (drugType, field, value) => {
    const updated = {
      ...formData,
      [drugType]: {
        ...formData[drugType],
        [field]: value
      }
    };
    onChange && onChange(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Let wizard handle submit
  };

  return (
    <div className={`${styles['hr-wizard-container']} ${isDarkMode ? styles['dark-mode'] : ''}`}>
      <div className={styles.drugsContainer}>
        <div className={styles.contentWrapper}>
          <form onSubmit={handleSubmit} autoComplete="off">
            {/* Alcohol History Section */}
            <div className={styles.formSection}>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionIcon}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 12V7a1 1 0 011-1h4a1 1 0 011 1v5M5 12l1.5 6h3l1.5-6M5 12h6m0 0l1.5 6h3L17 12m0 0V7a1 1 0 011-1h4a1 1 0 011 1v5m-6 0h6" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <h2 className={styles.sectionTitle}>Alcohol History</h2>
              </div>
              <div className={styles.formGrid}>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <div className={styles.alcoholLeftContainer}>
                      <div className={styles.formGroup}>
                        <label className={styles.formLabel}>
                          Alcohol drinker:
                        </label>
                        <div className={styles.radioGroup}>
                          {['Yes', 'No'].map(option => (
                            <label key={option} className={styles.radioOption}>
                              <input
                                type="radio"
                                name="alcoholDrinker"
                                value={option}
                                checked={formData.alcoholDrinker === option}
                                onChange={handleInputChange}
                                className={styles.radioInput}
                              />
                              <span>{option}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                      <div className={styles.formGroup}>
                        <label className={styles.formLabel}>
                          Frequency of use per week:
                        </label>
                        <input
                          type="text"
                          name="alcoholFrequencyPerWeek"
                          value={formData.alcoholFrequencyPerWeek}
                          onChange={handleInputChange}
                          className={styles.formInput}
                          placeholder="e.g., 3 times per week"
                          disabled={formData.alcoholDrinker !== 'Yes'}
                        />
                      </div>
                      <div className={styles.formGroup}>
                        <label className={styles.formLabel}>
                          Type of drinks containing alcohol:
                        </label>
                        <input
                          type="text"
                          name="alcoholTypeOfDrinks"
                          value={formData.alcoholTypeOfDrinks}
                          onChange={handleInputChange}
                          className={styles.formInput}
                          placeholder="e.g., beer, wine, whiskey"
                          disabled={formData.alcoholDrinker !== 'Yes'}
                        />
                      </div>
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <div className={styles.alcoholRightContainer}>
                      <div className={styles.formGroup}>
                        <label className={styles.formLabel}>
                          Age at onset:
                        </label>
                        <input
                          type="number"
                          name="alcoholAgeAtOnset"
                          value={formData.alcoholAgeAtOnset}
                          onChange={handleInputChange}
                          className={styles.formInput}
                          placeholder="Enter age"
                          disabled={formData.alcoholDrinker !== 'Yes'}
                          step="1"
                        />
                      </div>
                      <div className={styles.formGroup}>
                        <label className={styles.formLabel}>
                          Approximate volume of alcohol consumed:
                        </label>
                        <input
                          type="text"
                          name="alcoholVolumeConsumed"
                          value={formData.alcoholVolumeConsumed}
                          onChange={handleInputChange}
                          className={styles.formInput}
                          placeholder="e.g., 2 bottles, 3 glasses"
                          disabled={formData.alcoholDrinker !== 'Yes'}
                        />
                        <div className={styles.volumeHint}>
                          (bottle, glass, shots, etc.)
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Smoking History Section */}
            <div className={styles.formSection}>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionIcon}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M8 16l2.879-2.879m0 0a3 3 0 104.243-4.242 3 3 0 00-4.243 4.242zM21 12a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2"/>
                    <path d="M9 9l3 3m0 0l3-3m-3 3V4" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <h2 className={styles.sectionTitle}>Smoking History</h2>
              </div>
              <div className={styles.formGrid}>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <div className={styles.smokingRadioContainer}>
                      <label className={styles.formLabel}>
                        Smoking Status:
                      </label>
                      {[
                        'Never smoked',
                        'Current smoker',
                        'Passive smoker',
                        'Stopped > a year',
                        'Stopped < a year'
                      ].map(option => (
                        <label key={option} className={styles.radioOption}>
                          <input
                            type="radio"
                            name="smokingStatus"
                            value={option}
                            checked={formData.smokingStatus === option}
                            onChange={handleInputChange}
                            className={styles.radioInput}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <div className={styles.smokingDetailsContainer}>
                      <div className={styles.formGroup}>
                        <label className={styles.formLabel}>
                          Age at onset:
                        </label>
                        <input
                          type="number"
                          name="smokingAgeAtOnset"
                          value={formData.smokingAgeAtOnset}
                          onChange={handleInputChange}
                          className={styles.formInput}
                          placeholder="Enter age"
                          disabled={!['Current smoker','Passive smoker','Stopped > a year','Stopped < a year'].includes(formData.smokingStatus)}
                          step="1"
                        />
                      </div>
                      <div className={styles.formGroup}>
                        <label className={styles.formLabel}>
                          Number of cigarette sticks consumed in a day:
                        </label>
                        <input
                          type="text"
                          name="cigarettesPerDay"
                          value={formData.cigarettesPerDay}
                          onChange={handleInputChange}
                          className={styles.formInput}
                          placeholder="e.g., 10 sticks"
                          disabled={!['Current smoker','Passive smoker','Stopped > a year','Stopped < a year'].includes(formData.smokingStatus)}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Drugs History Section */}
            <div className={styles.formSection}>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionIcon}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <h2 className={styles.sectionTitle}>Drugs History</h2>
              </div>
              <div className={styles.formGrid}>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <div className={styles.drugsLeftContainer}>
                      <div className={styles.formGroup}>
                        <label className={styles.formLabel}>
                          Use of illicit drugs:
                        </label>
                        <div className={styles.radioGroup}>
                          {['Yes', 'No'].map(option => (
                            <label key={option} className={styles.radioOption}>
                              <input
                                type="radio"
                                name="useOfIllicitDrugs"
                                value={option}
                                checked={formData.useOfIllicitDrugs === option}
                                onChange={handleInputChange}
                                className={styles.radioInput}
                              />
                              <span>{option}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                      <div className={styles.formGroup}>
                        <label className={styles.formLabel}>
                          Injecting drugs for non-medical use:
                        </label>
                        <div className={styles.radioGroup}>
                          {['Yes', 'No'].map(option => (
                            <label key={option} className={styles.radioOption}>
                              <input
                                type="radio"
                                name="injectingDrugs"
                                value={option}
                                checked={formData.injectingDrugs === option}
                                onChange={handleInputChange}
                                disabled={formData.useOfIllicitDrugs !== 'Yes'}
                                className={styles.radioInput}
                              />
                              <span>{option}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <div className={styles.drugsRightContainer}>
                      <div className={styles.formGroup}>
                        <label className={styles.formLabel}>
                          Age at onset:
                        </label>
                        <input
                          type="number"
                          name="drugsAgeAtOnset"
                          value={formData.drugsAgeAtOnset}
                          onChange={handleInputChange}
                          className={styles.formInput}
                          placeholder="Enter age"
                          disabled={formData.useOfIllicitDrugs !== 'Yes'}
                          step="1"
                        />
                      </div>
                      <div className={styles.formGroup}>
                        <label className={styles.formLabel}>
                          Uses more than one drug at a time:
                        </label>
                        <div className={styles.radioGroup}>
                          {['Yes', 'No'].map(option => (
                            <label key={option} className={styles.radioOption}>
                              <input
                                type="radio"
                                name="multipleDrugsAtOnce"
                                value={option}
                                checked={formData.multipleDrugsAtOnce === option}
                                onChange={handleInputChange}
                                disabled={formData.useOfIllicitDrugs !== 'Yes'}
                                className={styles.radioInput}
                              />
                              <span>{option}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className={styles.drugDetailsFullWidth}>
                  <label className={styles.formLabel}>
                    Drug Use Details:
                  </label>
                  <div className={styles.drugDetailsTable}>
                    {/* Table Header */}
                    <div className={styles.drugTableHeader}>
                      <div className={`${styles.drugTableCell} ${styles.drugTableHeaderCell}`}>
                        Drug Type
                      </div>
                      <div className={`${styles.drugTableCell} ${styles.drugTableHeaderCell}`}>
                        Frequency
                      </div>
                      <div className={`${styles.drugTableCell} ${styles.drugTableHeaderCell} ${styles.drugTableLastCell}`}>
                        Last Intake
                      </div>
                    </div>
                    {/* Table Rows */}
                    {[
                      { key: 'primaryUse', label: 'Primary use' },
                      { key: 'secondaryUse', label: 'Secondary use' },
                      { key: 'otherUse', label: 'Other' }
                    ].map((drugType, index) => (
                      <div key={drugType.key} className={`${styles.drugTableRow} ${index < 2 ? styles.drugTableRowBorder : ''}`}>
                        <div className={`${styles.drugTableCell} ${styles.drugTableLabelCell}`}>
                          {drugType.label}
                        </div>
                        <div className={`${styles.drugTableCell} ${styles.drugTableInputCell}`}>
                          <input
                            type="text"
                            value={formData[drugType.key].frequency}
                            onChange={(e) => handleDrugUseChange(drugType.key, 'frequency', e.target.value)}
                            className={styles.drugsTableInput}
                            placeholder="Frequency"
                            disabled={formData.useOfIllicitDrugs !== 'Yes' || formData.multipleDrugsAtOnce !== 'Yes'}
                          />
                        </div>
                        <div className={`${styles.drugTableCell} ${styles.drugTableInputCell} ${styles.drugTableLastCell}`}>
                          <input
                            type="text"
                            value={formData[drugType.key].lastIntake}
                            onChange={(e) => handleDrugUseChange(drugType.key, 'lastIntake', e.target.value)}
                            className={styles.drugsTableInput}
                            placeholder="Last intake"
                            disabled={formData.useOfIllicitDrugs !== 'Yes' || formData.multipleDrugsAtOnce !== 'Yes'}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
}

export default DrugsHistory;