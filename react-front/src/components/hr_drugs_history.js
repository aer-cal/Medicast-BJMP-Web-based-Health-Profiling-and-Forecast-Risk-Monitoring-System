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
      <div className={styles.drugsFormContainer}>
      <form onSubmit={handleSubmit} autoComplete="off">
          <div className={styles.drugsGrid}>
            {/* Left Column - Alcohol and Smoking */}
            <div>
              {/* Alcohol History */}
              <div className={styles.drugsSectionMain}>
                <h3 className={styles.drugsSectionTitle}>
                  <div className={styles.drugsSectionAccent}></div>
                  ALCOHOL HISTORY
                </h3>
                <div className={styles.drugsFieldsContainer}>
                  {/* Alcohol Drinker */}
                  <div>
                    <label className={styles.drugsFieldLabel}>
                      Alcohol drinker:
                    </label>
                    <div className={styles.drugsRadioContainer}>
                      {['Yes', 'No'].map(option => (
                        <label key={option} className={styles.drugsRadioOption}>
                          <input
                            type="radio"
                            name="alcoholDrinker"
                            value={option}
                            checked={formData.alcoholDrinker === option}
                            onChange={handleInputChange}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  {/* Age at onset */}
                  <div>
                    <label className={styles.drugsFieldLabel}>
                      Age at onset:
                    </label>
                    <input
                      type="number"
                      name="alcoholAgeAtOnset"
                      value={formData.alcoholAgeAtOnset}
                      onChange={handleInputChange}
                      className={styles.drugsInput}
                      placeholder="Enter age"
                      disabled={formData.alcoholDrinker !== 'Yes'}
                      step="1"
                    />
                  </div>
                  {/* Frequency per week */}
                  <div>
                    <label className={styles.drugsFieldLabel}>
                      Frequency of use per week:
                    </label>
                    <input
                      type="text"
                      name="alcoholFrequencyPerWeek"
                      value={formData.alcoholFrequencyPerWeek}
                      onChange={handleInputChange}
                      className={styles.drugsInput}
                      placeholder="e.g., 3 times per week"
                      disabled={formData.alcoholDrinker !== 'Yes'}
                    />
                  </div>
                  {/* Volume consumed */}
                  <div>
                    <label className={styles.drugsFieldLabel}>
                      Approximate volume of alcohol consumed:
                    </label>
                    <input
                      type="text"
                      name="alcoholVolumeConsumed"
                      value={formData.alcoholVolumeConsumed}
                      onChange={handleInputChange}
                      className={styles.drugsInput}
                      placeholder="e.g., 2 bottles, 3 glasses"
                      disabled={formData.alcoholDrinker !== 'Yes'}
                    />
                    <div className={styles.volumeHint}>
                      (bottle, glass, shots, etc.)
                    </div>
                  </div>
                  {/* Type of drinks */}
                  <div>
                    <label className={styles.drugsFieldLabel}>
                      Type of drinks containing alcohol:
                    </label>
                    <input
                      type="text"
                      name="alcoholTypeOfDrinks"
                      value={formData.alcoholTypeOfDrinks}
                      onChange={handleInputChange}
                      className={styles.drugsInput}
                      placeholder="e.g., beer, wine, whiskey"
                      disabled={formData.alcoholDrinker !== 'Yes'}
                    />
                  </div>
                </div>
              </div>
              {/* Smoking History */}
              <div className={styles.drugsSectionMain}>
                <h3 className={styles.drugsSectionTitle}>
                  <div className={styles.drugsSectionAccent}></div>
                  SMOKING (Tobacco/Cigarette/Vape)
                </h3>
                <div className={styles.drugsFieldsContainer}>
                  {/* Smoking Status */}
                  <div>
                    <label className={styles.drugsFieldLabel}>
                      Smoking Status:
                    </label>
                    <div className={styles.smokingRadioContainer}>
                      {[
                        'Never smoked',
                        'Current smoker',
                        'Passive smoker',
                        'Stopped > a year',
                        'Stopped < a year'
                      ].map(option => (
                        <label key={option} className={styles.drugsRadioOption}>
                          <input
                            type="radio"
                            name="smokingStatus"
                            value={option}
                            checked={formData.smokingStatus === option}
                            onChange={handleInputChange}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  {/* Age at onset */}
                  <div>
                    <label className={styles.drugsFieldLabel}>
                      Age at onset:
                    </label>
                    <input
                      type="number"
                      name="smokingAgeAtOnset"
                      value={formData.smokingAgeAtOnset}
                      onChange={handleInputChange}
                      className={styles.drugsInput}
                      placeholder="Enter age"
                      disabled={!['Current smoker','Passive smoker','Stopped > a year','Stopped < a year'].includes(formData.smokingStatus)}
                      step="1"
                    />
                  </div>
                  {/* Cigarettes per day */}
                  <div>
                    <label className={styles.drugsFieldLabel}>
                      Number of cigarette sticks consumed in a day:
                    </label>
                    <input
                      type="text"
                      name="cigarettesPerDay"
                      value={formData.cigarettesPerDay}
                      onChange={handleInputChange}
                      className={styles.drugsInput}
                      placeholder="e.g., 10 sticks"
                      disabled={!['Current smoker','Passive smoker','Stopped > a year','Stopped < a year'].includes(formData.smokingStatus)}
                    />
                  </div>
                </div>
              </div>
            </div>
            {/* Right Column - Drugs */}
            <div>
              {/* Drugs History */}
              <div className={styles.drugsSectionMain}>
                <h3 className={styles.drugsSectionTitle}>
                  <div className={styles.drugsSectionAccent}></div>
                  DRUGS
                </h3>
                <div className={styles.drugsFieldsContainer}>
                  {/* Use of illicit drugs */}
                  <div>
                    <label className={styles.drugsFieldLabel}>
                      Use of illicit drugs:
                    </label>
                    <div className={styles.drugsRadioContainer}>
                      {['Yes', 'No'].map(option => (
                        <label key={option} className={styles.drugsRadioOption}>
                          <input
                            type="radio"
                            name="useOfIllicitDrugs"
                            value={option}
                            checked={formData.useOfIllicitDrugs === option}
                            onChange={handleInputChange}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  {/* Age at onset */}
                  <div>
                    <label className={styles.drugsFieldLabel}>
                      Age at onset:
                    </label>
                    <input
                      type="number"
                      name="drugsAgeAtOnset"
                      value={formData.drugsAgeAtOnset}
                      onChange={handleInputChange}
                      className={styles.drugsInput}
                      placeholder="Enter age"
                      disabled={formData.useOfIllicitDrugs !== 'Yes'}
                      step="1"
                    />
                  </div>
                  {/* Injecting drugs */}
                  <div>
                    <label className={styles.drugsFieldLabel}>
                      Injecting drugs for non-medical use:
                    </label>
                    <div className={styles.drugsRadioContainer}>
                      {['Yes', 'No'].map(option => (
                        <label key={option} className={styles.drugsRadioOption}>
                          <input
                            type="radio"
                            name="injectingDrugs"
                            value={option}
                            checked={formData.injectingDrugs === option}
                            onChange={handleInputChange}
                            disabled={formData.useOfIllicitDrugs !== 'Yes'}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  {/* Multiple drugs */}
                  <div>
                    <label className={styles.drugsFieldLabel}>
                      Uses more than one drug at a time:
                    </label>
                    <div className={styles.drugsRadioContainer}>
                      {['Yes', 'No'].map(option => (
                        <label key={option} className={styles.drugsRadioOption}>
                          <input
                            type="radio"
                            name="multipleDrugsAtOnce"
                            value={option}
                            checked={formData.multipleDrugsAtOnce === option}
                            onChange={handleInputChange}
                            disabled={formData.useOfIllicitDrugs !== 'Yes'}
                          />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  {/* Drug Use Table */}
                  <div>
                    <h4 className={styles.drugDetailsTitle}>
                      Drug Use Details:
                    </h4>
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
            </div>
          </div>

    </form>
  </div>
  </div>
  </div>
  );
}

export default DrugsHistory;