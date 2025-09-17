import React, { useState } from 'react';
// ...existing code...
import styles from '../css-isolated/hr_psychiatric_history.module.css';

function PsychiatricHistory({ values, onChange, onSubmit, isDarkMode = true }) {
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

  return (
    <div className={`${styles['hr-wizard-container']} ${isDarkMode ? styles['dark-mode'] : ''}`}>
      <div className={styles.psychiatricContainer}>
      <div className={styles.psychiatricFormContainer}>
      <form onSubmit={handleSubmit}>
        <div className={styles.psychiatricGrid}>
          {/* Left Column - Psychiatric History */}
          <div>
            {/* Past Psychiatric History */}
            <div className={styles.psychiatricSectionMain}>
              <h3 className={styles.psychiatricSectionTitle}>
                <div className={styles.psychiatricSectionAccent}></div>
                Past Psychiatric History
              </h3>
              <div className={styles.psychiatricFieldsContainer}>
                {/* Consultation with Psychiatrist */}
                <div>
                  <label className={styles.psychiatricFieldLabel}>
                    Consultation with Psychiatrist
                  </label>
                  <div className={styles.psychiatricRadioContainer}>
                    {['Yes', 'No'].map(option => (
                      <label key={option} className={styles.psychiatricRadioOption}>
                        <input
                          type="radio"
                          name="consultationWithPsychiatrist"
                          value={option}
                          checked={formData.consultationWithPsychiatrist === option}
                          onChange={handleInputChange}
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                  <div className={styles.psychiatricSubFields}>
                    <div>
                      <label className={styles.psychiatricSubLabel}>
                        If yes, when?
                      </label>
                      <input
                        type="date"
                        name="consultationWhen"
                        value={formData.consultationWhen}
                        onChange={handleInputChange}
                        className={styles.psychiatricInput}
                        disabled={formData.consultationWithPsychiatrist !== 'Yes'}
                      />
                    </div>
                    <div>
                      <label className={styles.psychiatricSubLabel}>
                        Where?
                      </label>
                      <input
                        type="text"
                        name="consultationWhere"
                        value={formData.consultationWhere}
                        onChange={handleInputChange}
                        className={styles.psychiatricInput}
                        placeholder="Location/facility"
                        disabled={formData.consultationWithPsychiatrist !== 'Yes'}
                        autoComplete='off'
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className={styles.psychiatricFieldLabel}>
                    Confinement in a psychiatric facility
                  </label>
                  <div className={styles.psychiatricRadioContainer}>
                    {['Yes', 'No'].map(option => (
                      <label key={option} className={styles.psychiatricRadioOption}>
                        <input
                          type="radio"
                          name="confinementInPsychiatricFacility"
                          value={option}
                          checked={formData.confinementInPsychiatricFacility === option}
                          onChange={handleInputChange}
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                  <div className={styles.psychiatricSingleField}>
                    <label className={styles.psychiatricSubLabel}>
                      If yes, when?
                    </label>
                    <input
                      type="date"
                      name="confinementWhen"
                      value={formData.confinementWhen}
                      onChange={handleInputChange}
                      className={styles.psychiatricInput}
                      disabled={formData.confinementInPsychiatricFacility !== 'Yes'}
                    />
                  </div>
                  <div className={styles.psychiatricSingleField}>
                    <label className={styles.psychiatricSubLabel}>
                      Diagnosis (during/after confinement)
                    </label>
                    <textarea
                      name="diagnosis"
                      value={formData.diagnosis}
                      onChange={handleInputChange}
                      className={styles.psychiatricTextarea}
                      placeholder="Enter diagnosis related to the confinement..."
                      disabled={formData.confinementInPsychiatricFacility !== 'Yes'}
                    />
                  </div>
                  <div className={styles.psychiatricSingleField}>
                    <label className={styles.psychiatricSubLabel}>
                      Medication taken (related to confinement)
                    </label>
                    <textarea
                      name="medicationTaken"
                      value={formData.medicationTaken}
                      onChange={handleInputChange}
                      className={styles.psychiatricTextarea}
                      placeholder="List medications taken during/after confinement..."
                      disabled={formData.confinementInPsychiatricFacility !== 'Yes'}
                    />
                  </div>
                </div>
                
              </div>
            </div>
          </div>

          {/* Right Column - Additional History */}
          <div>
            {/* ARV Treatment */}
            <div className={styles.arvSection}>
              <h3 className={styles.arvSectionTitle}>
                <span className={styles.arvSectionAccent}></span>
                ARV Treatment
              </h3>
              <div className={styles.psychiatricRadioContainer}>
                {['Yes', 'No'].map(option => (
                  <label key={option} className={styles.psychiatricRadioOption}>
                    <input
                      type="radio"
                      name="arvTreatment"
                      value={option}
                      checked={formData.arvTreatment === option}
                      onChange={handleInputChange}
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
              <div className={styles.arvFieldsContainer}>
                <div>
                  <label className={styles.psychiatricSubLabel}>
                    If yes, from (MM/DD/YY)
                  </label>
                  <input
                    type="date"
                    name="arvTreatmentFrom"
                    value={formData.arvTreatmentFrom}
                    onChange={handleInputChange}
                    className={styles.psychiatricInput}
                    disabled={formData.arvTreatment !== 'Yes'}
                  />
                </div>
                <div>
                  <label className={styles.psychiatricSubLabel}>
                    Place
                  </label>
                  <input
                    type="text"
                    name="arvTreatmentPlace"
                    value={formData.arvTreatmentPlace}
                    onChange={handleInputChange}
                    className={styles.psychiatricInput}
                    placeholder="Treatment facility"
                    disabled={formData.arvTreatment !== 'Yes'}
                    autoComplete='off'
                  />
                </div>
              </div>
            </div>

            {/* OB/GYNE History */}
            <div className={styles.obgyneSection}>
              <h3 className={styles.obgyneSectionTitle}>
                <span className={styles.obgyneSectionAccent}></span>
                OB/GYNE History
              </h3>
              <div className={styles.psychiatricRadioContainer}>
                {['Yes', 'No'].map(option => (
                  <label key={option} className={styles.psychiatricRadioOption}>
                    <input
                      type="radio"
                      name="obGyneApplicable"
                      value={option}
                      checked={formData.obGyneApplicable === option}
                      onChange={handleInputChange}
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
              <div className={styles.obgyneFieldsGrid}>
                <div>
                  <label className={styles.psychiatricSubLabel}>
                    LMP (MM/DD/YY)
                  </label>
                  <input
                    type="date"
                    name="lmp"
                    value={formData.lmp}
                    onChange={handleInputChange}
                    className={styles.psychiatricInput}
                    disabled={formData.obGyneApplicable !== 'Yes'}
                  />
                </div>
                <div>
                  <label className={styles.psychiatricSubLabel}>
                    G
                  </label>
                  <input
                    type="text"
                    name="gravida"
                    value={formData.gravida}
                    onChange={handleInputChange}
                    className={styles.psychiatricInput}
                    placeholder="Gravida"
                    disabled={formData.obGyneApplicable !== 'Yes'}
                    autoComplete='off'
                  />
                </div>
                <div>
                  <label className={styles.psychiatricSubLabel}>
                    P
                  </label>
                  <input
                    type="text"
                    name="parity"
                    value={formData.parity}
                    onChange={handleInputChange}
                    className={styles.psychiatricInput}
                    placeholder="Parity"
                    disabled={formData.obGyneApplicable !== 'Yes'}
                    autoComplete='off'
                  />
                </div>
              </div>
            </div>

            {/* Vaccines */}
            <div>
              <label className={styles.vaccinesLabel}>
                Vaccines (if known)
              </label>
              <textarea
                name="vaccines"
                value={formData.vaccines}
                onChange={handleInputChange}
                className={`${styles.psychiatricTextarea} ${styles.vaccinesTextarea}`}
                placeholder="List all known vaccines and dates..."
                disabled={formData.obGyneApplicable !== 'Yes'}
              />
            </div>
          </div>
        </div>

  {/* Submit Button removed as requested */}
      </form>
      </div>
      </div>
    </div>
  );
}

export default PsychiatricHistory; 