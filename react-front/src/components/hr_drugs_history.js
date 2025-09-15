import React from 'react';
import '../css/hr_drugs_history.css';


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
    <div className={`drugs-form-container${isDarkMode ? ' hr-wizard-container dark-mode' : ''}`}>
      <form onSubmit={handleSubmit} autoComplete="off">
          <div className="drugs-grid">
            {/* Left Column - Alcohol and Smoking */}
            <div>
              {/* Alcohol History */}
              <div className="drugs-section-main">
                <h3 className="drugs-section-title">
                  <div className="drugs-section-accent"></div>
                  ALCOHOL HISTORY
                </h3>
                <div className="drugs-fields-container">
                  {/* Alcohol Drinker */}
                  <div>
                    <label className="drugs-field-label">
                      Alcohol drinker:
                    </label>
                    <div className="drugs-radio-container">
                      {['Yes', 'No'].map(option => (
                        <label key={option} className="drugs-radio-option">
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
                    <label className="drugs-field-label">
                      Age at onset:
                    </label>
                    <input
                      type="number"
                      name="alcoholAgeAtOnset"
                      value={formData.alcoholAgeAtOnset}
                      onChange={handleInputChange}
                      className="drugs-input"
                      placeholder="Enter age"
                      disabled={formData.alcoholDrinker !== 'Yes'}
                      step="1"
                    />
                  </div>
                  {/* Frequency per week */}
                  <div>
                    <label className="drugs-field-label">
                      Frequency of use per week:
                    </label>
                    <input
                      type="text"
                      name="alcoholFrequencyPerWeek"
                      value={formData.alcoholFrequencyPerWeek}
                      onChange={handleInputChange}
                      className="drugs-input"
                      placeholder="e.g., 3 times per week"
                      disabled={formData.alcoholDrinker !== 'Yes'}
                    />
                  </div>
                  {/* Volume consumed */}
                  <div>
                    <label className="drugs-field-label">
                      Approximate volume of alcohol consumed:
                    </label>
                    <input
                      type="text"
                      name="alcoholVolumeConsumed"
                      value={formData.alcoholVolumeConsumed}
                      onChange={handleInputChange}
                      className="drugs-input"
                      placeholder="e.g., 2 bottles, 3 glasses"
                      disabled={formData.alcoholDrinker !== 'Yes'}
                    />
                    <div className="volume-hint">
                      (bottle, glass, shots, etc.)
                    </div>
                  </div>
                  {/* Type of drinks */}
                  <div>
                    <label className="drugs-field-label">
                      Type of drinks containing alcohol:
                    </label>
                    <input
                      type="text"
                      name="alcoholTypeOfDrinks"
                      value={formData.alcoholTypeOfDrinks}
                      onChange={handleInputChange}
                      className="drugs-input"
                      placeholder="e.g., beer, wine, whiskey"
                      disabled={formData.alcoholDrinker !== 'Yes'}
                    />
                  </div>
                </div>
              </div>
              {/* Smoking History */}
              <div className="drugs-section-main">
                <h3 className="drugs-section-title">
                  <div className="drugs-section-accent"></div>
                  SMOKING (Tobacco/Cigarette/Vape)
                </h3>
                <div className="drugs-fields-container">
                  {/* Smoking Status */}
                  <div>
                    <label className="drugs-field-label">
                      Smoking Status:
                    </label>
                    <div className="smoking-radio-container">
                      {[
                        'Never smoked',
                        'Current smoker',
                        'Passive smoker',
                        'Stopped > a year',
                        'Stopped < a year'
                      ].map(option => (
                        <label key={option} className="drugs-radio-option">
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
                    <label className="drugs-field-label">
                      Age at onset:
                    </label>
                    <input
                      type="number"
                      name="smokingAgeAtOnset"
                      value={formData.smokingAgeAtOnset}
                      onChange={handleInputChange}
                      className="drugs-input"
                      placeholder="Enter age"
                      disabled={!['Current smoker','Passive smoker','Stopped > a year','Stopped < a year'].includes(formData.smokingStatus)}
                      step="1"
                    />
                  </div>
                  {/* Cigarettes per day */}
                  <div>
                    <label className="drugs-field-label">
                      Number of cigarette sticks consumed in a day:
                    </label>
                    <input
                      type="text"
                      name="cigarettesPerDay"
                      value={formData.cigarettesPerDay}
                      onChange={handleInputChange}
                      className="drugs-input"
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
              <div className="drugs-section-main">
                <h3 className="drugs-section-title">
                  <div className="drugs-section-accent"></div>
                  DRUGS
                </h3>
                <div className="drugs-fields-container">
                  {/* Use of illicit drugs */}
                  <div>
                    <label className="drugs-field-label">
                      Use of illicit drugs:
                    </label>
                    <div className="drugs-radio-container">
                      {['Yes', 'No'].map(option => (
                        <label key={option} className="drugs-radio-option">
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
                    <label className="drugs-field-label">
                      Age at onset:
                    </label>
                    <input
                      type="number"
                      name="drugsAgeAtOnset"
                      value={formData.drugsAgeAtOnset}
                      onChange={handleInputChange}
                      className="drugs-input"
                      placeholder="Enter age"
                      disabled={formData.useOfIllicitDrugs !== 'Yes'}
                      step="1"
                    />
                  </div>
                  {/* Injecting drugs */}
                  <div>
                    <label className="drugs-field-label">
                      Injecting drugs for non-medical use:
                    </label>
                    <div className="drugs-radio-container">
                      {['Yes', 'No'].map(option => (
                        <label key={option} className="drugs-radio-option">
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
                    <label className="drugs-field-label">
                      Uses more than one drug at a time:
                    </label>
                    <div className="drugs-radio-container">
                      {['Yes', 'No'].map(option => (
                        <label key={option} className="drugs-radio-option">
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
                    <h4 className="drug-details-title">
                      Drug Use Details:
                    </h4>
                    <div className="drug-details-table">
                      {/* Table Header */}
                      <div className="drug-table-header">
                        <div className="drug-table-cell drug-table-header-cell">
                          Drug Type
                        </div>
                        <div className="drug-table-cell drug-table-header-cell">
                          Frequency
                        </div>
                        <div className="drug-table-cell drug-table-header-cell drug-table-last-cell">
                          Last Intake
                        </div>
                      </div>
                      {/* Table Rows */}
                      {[
                        { key: 'primaryUse', label: 'Primary use' },
                        { key: 'secondaryUse', label: 'Secondary use' },
                        { key: 'otherUse', label: 'Other' }
                      ].map((drugType, index) => (
                        <div key={drugType.key} className={`drug-table-row ${index < 2 ? 'drug-table-row-border' : ''}`}>
                          <div className="drug-table-cell drug-table-label-cell">
                            {drugType.label}
                          </div>
                          <div className="drug-table-cell drug-table-input-cell">
                            <input
                              type="text"
                              value={formData[drugType.key].frequency}
                              onChange={(e) => handleDrugUseChange(drugType.key, 'frequency', e.target.value)}
                              className="drugs-table-input"
                              placeholder="Frequency"
                              disabled={formData.useOfIllicitDrugs !== 'Yes' || formData.multipleDrugsAtOnce !== 'Yes'}
                            />
                          </div>
                          <div className="drug-table-cell drug-table-input-cell drug-table-last-cell">
                            <input
                              type="text"
                              value={formData[drugType.key].lastIntake}
                              onChange={(e) => handleDrugUseChange(drugType.key, 'lastIntake', e.target.value)}
                              className="drugs-table-input"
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
  );
}

export default DrugsHistory;