import React, { useState } from 'react';
// ...existing code...
import styles from '../css-isolated/hr_medical_history.module.css';

function InitialHealthAssessment({ values, onChange, onSubmit, isDarkMode = false, activeSection: externalActiveSection, setActiveSection: externalSetActiveSection }) {
  // Active section state (1 = Present Health + Family History, 2 = Past Medical History)
  // Use external state if provided (from HRWizard), otherwise use internal state
  const [internalActiveSection] = useState(1);
  const activeSection = externalActiveSection !== undefined ? externalActiveSection : internalActiveSection;


  // Always provide all familyHistory keys, even if values is empty or missing fields
  const defaultFamilyHistory = {
    hypertension: false,
    stroke: false,
    heartAttack: false,
    diabetes: false,
    asthma: false,
    kidneyDisease: false,
    cancer: false
  };
  const initialFormData = {
    presentHealthCondition: '',
    pediatricHistory: '',
    majorAdultIllnesses: '',
    majorSurgeries: '',
    seriousInjuries: '',
    limitations: '',
    medicationsHistory: '',
    transfusionHistory: '',
    mentalEmotionalProblems: '',
    bloodType: '',
    allergies: '',
    familyHistory: defaultFamilyHistory,
    otherFamilyHistory: ''
  };
  // Merge values (if any) with defaults, and familyHistory with its defaults
  const mergedFamilyHistory = { ...defaultFamilyHistory, ...(values && values.familyHistory) };
  const mergedFormData = { ...initialFormData, ...values, familyHistory: mergedFamilyHistory };
  const [formData, setFormData] = useState(mergedFormData);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    let updated;
    if (type === 'checkbox') {
      updated = {
        ...formData,
        familyHistory: {
          ...formData.familyHistory,
          [name]: checked
        }
      };
    } else {
      updated = {
        ...formData,
        [name]: value
      };
    }
    setFormData(updated);
    if (onChange) onChange(updated);
  };

  // Handler for health condition dropdown - allows switching to input when "Other" is selected
  const handleHealthConditionChange = (e) => {
    const value = e.target.value;
    const updated = {
      ...formData,
      presentHealthCondition: value
    };
    setFormData(updated);
    if (onChange) onChange(updated);
  };

  // Handler for manual health condition input when "Other" is selected
  const handleOtherHealthInput = (e) => {
    const value = e.target.value;
    const updated = {
      ...formData,
      presentHealthCondition: value
    };
    setFormData(updated);
    if (onChange) onChange(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Convert boolean values to integers (0/1) instead of Yes/No strings
    const booleanToInt = (value) => value ? 1 : 0;
    
    // Map the form data to match the backend's expected format
    const mappedData = {
      hr_info_id: values?.hr_info_id, // Make sure hr_info_id is passed from the parent
      present_health_condition: formData.presentHealthCondition || '',
      pediatric_history: formData.pediatricHistory || '',
      major_adult_illnesses: formData.majorAdultIllnesses || '',
      major_surgeries: formData.majorSurgeries || '',
      serious_physical_injuries: formData.seriousInjuries || '',
      limit_in_range_of_motion: formData.limitations || '',
      medications_history: formData.medicationsHistory || '',
      history_of_transfusions: formData.transfusionHistory || '',
      mental_emotional_problems: formData.mentalEmotionalProblems || '',
      blood_type: formData.bloodType || '',
      allergies: formData.allergies || '',
      // Convert boolean values directly to 0/1
      fm_hypertension: booleanToInt(formData.familyHistory.hypertension),
      fm_stroke: booleanToInt(formData.familyHistory.stroke),
      fm_heartAttack: booleanToInt(formData.familyHistory.heartAttack),
      fm_diabetes: booleanToInt(formData.familyHistory.diabetes),
      fm_asthma: booleanToInt(formData.familyHistory.asthma),
      fm_kidneyDisease: booleanToInt(formData.familyHistory.kidneyDisease),
      fm_cancer: booleanToInt(formData.familyHistory.cancer),
      fm_others: formData.otherFamilyHistory || ''
    };

    if (onSubmit) onSubmit(mappedData);
  };

  return (
    <div className={`${styles['hr-wizard-container']} ${isDarkMode ? styles['dark-mode'] : styles['light-mode']}`}>
      <div className={styles.assessmentContainer}>
        <div className={styles.contentWrapper}>
          <form onSubmit={handleSubmit}>
            {/* Section 1: Present Health Condition */}
            {activeSection === 1 && (
            <div className={styles.formSection}>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionIcon}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <h2 className={styles.sectionTitle}>Present Health Condition</h2>
              </div>
              <div className={styles.formGrid}>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Current Health Status</label>
                    {formData.presentHealthCondition === 'Other' || 
                     (formData.presentHealthCondition && 
                      !['Healthy', 'Anxiety Disorder', 'Arthritis', 'Asthma', 'Chronic Obstructive Pulmonary Disease (COPD)', 
                        'Depression', 'Diabetes Mellitus', 'Epilepsy', 'Gastritis', 'Heart Disease', 
                        'Hyperventilation', 'Hypertension', 'Kidney Disease', 'Malnutrition', 
                        'Migraine', 'Pneumonia', 'Skin Disease', 'Tuberculosis', ''].includes(formData.presentHealthCondition)) ? (
                      <div style={{ position: 'relative', width: '100%' }}>
                        <input
                          type="text"
                          name="presentHealthCondition"
                          value={formData.presentHealthCondition === 'Other' ? '' : formData.presentHealthCondition}
                          onChange={handleOtherHealthInput}
                          placeholder="Type health condition manually"
                          className={styles.formInput}
                          autoFocus
                          style={{ paddingRight: '2.5rem', width: '100%' }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const updated = { ...formData, presentHealthCondition: '' };
                            setFormData(updated);
                            if (onChange) onChange(updated);
                          }}
                          style={{
                            position: 'absolute',
                            right: '0.5rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: '1.5rem',
                            height: '1.5rem',
                            padding: '0',
                            background: 'rgba(239, 68, 68, 0.2)',
                            border: '1px solid rgba(239, 68, 68, 0.4)',
                            borderRadius: '0.25rem',
                            color: '#ef4444',
                            cursor: 'pointer',
                            fontSize: '1rem',
                            fontWeight: '700',
                            transition: 'all 0.3s ease',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            lineHeight: '1'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.background = 'rgba(239, 68, 68, 0.3)';
                            e.target.style.borderColor = 'rgba(239, 68, 68, 0.6)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.background = 'rgba(239, 68, 68, 0.2)';
                            e.target.style.borderColor = 'rgba(239, 68, 68, 0.4)';
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ) : (
                      <select
                        name="presentHealthCondition"
                        value={formData.presentHealthCondition}
                        onChange={handleHealthConditionChange}
                        className={styles.formInput}
                      >
                        <option value="">Select Health Condition</option>
                        <option value="Healthy">Healthy</option>
                        <option value="Anxiety Disorder">Anxiety Disorder</option>
                        <option value="Arthritis">Arthritis</option>
                        <option value="Asthma">Asthma</option>
                        <option value="Chronic Obstructive Pulmonary Disease (COPD)">COPD</option>
                        <option value="Depression">Depression</option>
                        <option value="Diabetes Mellitus">Diabetes Mellitus</option>
                        <option value="Epilepsy">Epilepsy</option>
                        <option value="Gastritis">Gastritis</option>
                        <option value="Heart Disease">Heart Disease</option>
                        <option value="Hyperventilation">Hyperventilation</option>
                        <option value="Hypertension">Hypertension</option>
                        <option value="Kidney Disease">Kidney Disease</option>
                        <option value="Malnutrition">Malnutrition</option>
                        <option value="Migraine">Migraine</option>
                        <option value="Pneumonia">Pneumonia</option>
                        <option value="Skin Disease">Skin Disease</option>
                        <option value="Tuberculosis">Tuberculosis</option>
                        <option value="Other">Other</option>
                      </select>
                    )}
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Blood Type</label>
                    <select
                      name="bloodType"
                      value={formData.bloodType}
                      onChange={handleInputChange}
                      className={styles.formInput}
                    >
                      <option value="">Select Blood Type</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>
                  <div className={styles.formGroup}>
                    {/* Empty for layout balance */}
                  </div>
                </div>
              </div>
            </div>
            )}

            {/* Family History - Now on Page 1 */}
            {activeSection === 1 && (
            <div className={styles.formSection}>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionIcon}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                    <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <h2 className={styles.sectionTitle}>Family History (1° degree)</h2>
              </div>
              <div className={styles.formGrid}>
                <div className={styles.familyHistoryGrid}>
                  {[
                    { name: 'hypertension', label: 'Hypertension' },
                    { name: 'stroke', label: 'Stroke' },
                    { name: 'heartAttack', label: 'Heart Attack' },
                    { name: 'diabetes', label: 'Diabetes' },
                    { name: 'asthma', label: 'Asthma' },
                    { name: 'kidneyDisease', label: 'Kidney Disease' },
                    { name: 'cancer', label: 'Cancer' }
                  ].map(condition => (
                    <label key={condition.name} className={styles.familyHistoryOption}>
                      <input
                        type="checkbox"
                        name={condition.name}
                        checked={formData.familyHistory[condition.name]}
                        onChange={handleInputChange}
                        className={styles.familyHistoryCheckbox}
                      />
                      <span className={styles.familyHistoryLabel}>
                        {condition.label}
                      </span>
                    </label>
                  ))}
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Other Family History</label>
                    <textarea
                      name="otherFamilyHistory"
                      value={formData.otherFamilyHistory}
                      onChange={handleInputChange}
                      className={styles.formTextarea}
                      placeholder="Additional family history..."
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

            {/* Section 2: Past Medical History */}
            {activeSection === 2 && (
            <div className={styles.formSection}>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionIcon}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2"/>
                    <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2"/>
                    <line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" strokeWidth="2"/>
                    <line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <h2 className={styles.sectionTitle}>Past Medical History</h2>
              </div>
              <div className={styles.formGrid}>
                {/* Compact Three Column Layout */}
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Pediatric History</label>
                    <textarea
                      name="pediatricHistory"
                      value={formData.pediatricHistory}
                      onChange={handleInputChange}
                      className={styles.formTextarea}
                      placeholder="Childhood illnesses..."
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Major Adult Illnesses</label>
                    <textarea
                      name="majorAdultIllnesses"
                      value={formData.majorAdultIllnesses}
                      onChange={handleInputChange}
                      className={styles.formTextarea}
                      placeholder="Adult illnesses..."
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Major Surgeries</label>
                    <textarea
                      name="majorSurgeries"
                      value={formData.majorSurgeries}
                      onChange={handleInputChange}
                      className={styles.formTextarea}
                      placeholder="Surgeries/hospitalization..."
                    />
                  </div>
                </div>

                {/* Second Row */}
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Physical Injuries</label>
                    <textarea
                      name="seriousInjuries"
                      value={formData.seriousInjuries}
                      onChange={handleInputChange}
                      className={styles.formTextarea}
                      placeholder="Serious injuries..."
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Motion Limitations</label>
                    <textarea
                      name="limitations"
                      value={formData.limitations}
                      onChange={handleInputChange}
                      className={styles.formTextarea}
                      placeholder="Range of motion limits..."
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Medications</label>
                    <textarea
                      name="medicationsHistory"
                      value={formData.medicationsHistory}
                      onChange={handleInputChange}
                      className={styles.formTextarea}
                      placeholder="Medication history..."
                    />
                  </div>
                </div>

                {/* Third Row */}
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Transfusions/BT</label>
                    <textarea
                      name="transfusionHistory"
                      value={formData.transfusionHistory}
                      onChange={handleInputChange}
                      className={styles.formTextarea}
                      placeholder="Blood transfusions..."
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Mental Health</label>
                    <textarea
                      name="mentalEmotionalProblems"
                      value={formData.mentalEmotionalProblems}
                      onChange={handleInputChange}
                      className={styles.formTextarea}
                      placeholder="Mental/emotional issues..."
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Allergies</label>
                    <textarea
                      name="allergies"
                      value={formData.allergies}
                      onChange={handleInputChange}
                      className={styles.formTextarea}
                      placeholder="Known allergies..."
                    />
                  </div>
                </div>
              </div>
            </div>
            )}

          </form>
        </div>
      </div>
    </div>
  );
}

export default InitialHealthAssessment;