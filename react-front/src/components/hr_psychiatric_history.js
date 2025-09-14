import React, { useState } from 'react';
// ...existing code...
import '../css/hr_psychiatric_history.css';

function PsychiatricHistory({ values, onChange, onSubmit, isDarkMode = false }) {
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
    <div className="psychiatric-form-container">
      <form onSubmit={handleSubmit}>
        <div className="psychiatric-grid">
          {/* Left Column - Psychiatric History */}
          <div>
            {/* Past Psychiatric History */}
            <div className="psychiatric-section-main">
              <h3 className="psychiatric-section-title">
                <div className="psychiatric-section-accent"></div>
                Past Psychiatric History
              </h3>
              <div className="psychiatric-fields-container">
                {/* Consultation with Psychiatrist */}
                <div>
                  <label className="psychiatric-field-label">
                    Consultation with Psychiatrist
                  </label>
                  <div className="psychiatric-radio-container">
                    {['Yes', 'No'].map(option => (
                      <label key={option} className="psychiatric-radio-option">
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
                  <div className="psychiatric-sub-fields">
                    <div>
                      <label className="psychiatric-sub-label">
                        If yes, when?
                      </label>
                      <input
                        type="date"
                        name="consultationWhen"
                        value={formData.consultationWhen}
                        onChange={handleInputChange}
                        className="psychiatric-input"
                        disabled={formData.consultationWithPsychiatrist !== 'Yes'}
                      />
                    </div>
                    <div>
                      <label className="psychiatric-sub-label">
                        Where?
                      </label>
                      <input
                        type="text"
                        name="consultationWhere"
                        value={formData.consultationWhere}
                        onChange={handleInputChange}
                        className="psychiatric-input"
                        placeholder="Location/facility"
                        disabled={formData.consultationWithPsychiatrist !== 'Yes'}
                        autoComplete='off'
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="psychiatric-field-label">
                    Confinement in a psychiatric facility
                  </label>
                  <div className="psychiatric-radio-container">
                    {['Yes', 'No'].map(option => (
                      <label key={option} className="psychiatric-radio-option">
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
                  <div className="psychiatric-single-field">
                    <label className="psychiatric-sub-label">
                      If yes, when?
                    </label>
                    <input
                      type="date"
                      name="confinementWhen"
                      value={formData.confinementWhen}
                      onChange={handleInputChange}
                      className="psychiatric-input"
                      disabled={formData.confinementInPsychiatricFacility !== 'Yes'}
                    />
                  </div>
                  <div className="psychiatric-single-field">
                    <label className="psychiatric-sub-label">
                      Diagnosis (during/after confinement)
                    </label>
                    <textarea
                      name="diagnosis"
                      value={formData.diagnosis}
                      onChange={handleInputChange}
                      className="psychiatric-textarea"
                      placeholder="Enter diagnosis related to the confinement..."
                      disabled={formData.confinementInPsychiatricFacility !== 'Yes'}
                    />
                  </div>
                  <div className="psychiatric-single-field">
                    <label className="psychiatric-sub-label">
                      Medication taken (related to confinement)
                    </label>
                    <textarea
                      name="medicationTaken"
                      value={formData.medicationTaken}
                      onChange={handleInputChange}
                      className="psychiatric-textarea"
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
            <div className="arv-section">
              <h3 className="arv-section-title">
                <span className="arv-section-accent"></span>
                ARV Treatment
              </h3>
              <div className="psychiatric-radio-container">
                {['Yes', 'No'].map(option => (
                  <label key={option} className="psychiatric-radio-option">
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
              <div className="arv-fields-container">
                <div>
                  <label className="psychiatric-sub-label">
                    If yes, from (MM/DD/YY)
                  </label>
                  <input
                    type="date"
                    name="arvTreatmentFrom"
                    value={formData.arvTreatmentFrom}
                    onChange={handleInputChange}
                    className="psychiatric-input"
                    disabled={formData.arvTreatment !== 'Yes'}
                  />
                </div>
                <div>
                  <label className="psychiatric-sub-label">
                    Place
                  </label>
                  <input
                    type="text"
                    name="arvTreatmentPlace"
                    value={formData.arvTreatmentPlace}
                    onChange={handleInputChange}
                    className="psychiatric-input"
                    placeholder="Treatment facility"
                    disabled={formData.arvTreatment !== 'Yes'}
                    autoComplete='off'
                  />
                </div>
              </div>
            </div>

            {/* OB/GYNE History */}
            <div className="obgyne-section">
              <h3 className="obgyne-section-title">
                <span className="obgyne-section-accent"></span>
                OB/GYNE History
              </h3>
              <div className="psychiatric-radio-container">
                {['Yes', 'No'].map(option => (
                  <label key={option} className="psychiatric-radio-option">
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
              <div className="obgyne-fields-grid">
                <div>
                  <label className="psychiatric-sub-label">
                    LMP (MM/DD/YY)
                  </label>
                  <input
                    type="date"
                    name="lmp"
                    value={formData.lmp}
                    onChange={handleInputChange}
                    className="psychiatric-input"
                    disabled={formData.obGyneApplicable !== 'Yes'}
                  />
                </div>
                <div>
                  <label className="psychiatric-sub-label">
                    G
                  </label>
                  <input
                    type="text"
                    name="gravida"
                    value={formData.gravida}
                    onChange={handleInputChange}
                    className="psychiatric-input"
                    placeholder="Gravida"
                    disabled={formData.obGyneApplicable !== 'Yes'}
                    autoComplete='off'
                  />
                </div>
                <div>
                  <label className="psychiatric-sub-label">
                    P
                  </label>
                  <input
                    type="text"
                    name="parity"
                    value={formData.parity}
                    onChange={handleInputChange}
                    className="psychiatric-input"
                    placeholder="Parity"
                    disabled={formData.obGyneApplicable !== 'Yes'}
                    autoComplete='off'
                  />
                </div>
              </div>
            </div>

            {/* Vaccines */}
            <div>
              <label className="vaccines-label">
                Vaccines (if known)
              </label>
              <textarea
                name="vaccines"
                value={formData.vaccines}
                onChange={handleInputChange}
                className="psychiatric-textarea vaccines-textarea"
                placeholder="List all known vaccines and dates..."
                disabled={formData.obGyneApplicable !== 'Yes'}
              />
            </div>
          </div>
        </div>

  {/* Submit Button removed as requested */}
      </form>
    </div>
  );
}

export default PsychiatricHistory; 