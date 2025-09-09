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
            <div style={{ marginBottom: '30px' }}>
              <h3 style={{
                color: '#3D52A0',
                marginBottom: '20px',
                fontWeight: '600',
                fontSize: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <div style={{
                  width: '6px',
                  height: '24px',
                  background: 'linear-gradient(135deg, #3D52A0 0%, #7091E6 100%)',
                  borderRadius: '3px'
                }}></div>
                Past Psychiatric History
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Consultation with Psychiatrist */}
                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontWeight: '500',
                    color: '#3D52A0',
                    fontSize: '15px'
                  }}>
                    Consultation with Psychiatrist
                  </label>
                  <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '10px' }}>
                    {['Yes', 'No'].map(option => (
                      <label key={option} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer'
                      }}>
                        <input
                          type="radio"
                          name="consultationWithPsychiatrist"
                          value={option}
                          checked={formData.consultationWithPsychiatrist === option}
                          onChange={handleInputChange}
                          style={{ transform: 'scale(1.2)' }}
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '10px' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', fontSize: '14px', color: '#3D52A0' }}>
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
                      <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', fontSize: '14px', color: '#3D52A0' }}>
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
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontWeight: '500',
                    color: '#3D52A0',
                    fontSize: '15px'
                  }}>
                    Confinement in a psychiatric facility
                  </label>
                  <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '10px' }}>
                    {['Yes', 'No'].map(option => (
                      <label key={option} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer'
                      }}>
                        <input
                          type="radio"
                          name="confinementInPsychiatricFacility"
                          value={option}
                          checked={formData.confinementInPsychiatricFacility === option}
                          onChange={handleInputChange}
                          style={{ transform: 'scale(1.2)' }}
                        />
                        <span>{option}</span>
                      </label>
                    ))}
                  </div>
                  <div style={{ marginTop: '10px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', fontSize: '14px', color: '#3D52A0' }}>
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
                  <div style={{ marginTop: '10px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', fontSize: '14px', color: '#3D52A0' }}>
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
                  <div style={{ marginTop: '10px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', fontSize: '14px', color: '#3D52A0' }}>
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
            <div style={{ marginBottom: '25px' }}>
              <h3 style={{
                color: '#3D52A0',
                marginBottom: '15px',
                fontWeight: '600',
                fontSize: '18px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <span style={{
                  width: '4px',
                  height: '20px',
                  backgroundColor: '#7091E6',
                  borderRadius: '2px'
                }}></span>
                ARV Treatment
              </h3>
              <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '10px' }}>
                {['Yes', 'No'].map(option => (
                  <label key={option} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    cursor: 'pointer'
                  }}>
                    <input
                      type="radio"
                      name="arvTreatment"
                      value={option}
                      checked={formData.arvTreatment === option}
                      onChange={handleInputChange}
                      style={{ transform: 'scale(1.2)' }}
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', fontSize: '14px', color: '#3D52A0' }}>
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
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', fontSize: '14px', color: '#3D52A0' }}>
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
                  />
                </div>
              </div>
            </div>

            {/* OB/GYNE History */}
            <div style={{ marginBottom: '25px' }}>
              <h3 style={{
                color: '#3D52A0',
                marginBottom: '15px',
                fontWeight: '600',
                fontSize: '18px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <span style={{
                  width: '4px',
                  height: '20px',
                  backgroundColor: '#7091E6',
                  borderRadius: '2px'
                }}></span>
                OB/GYNE History
              </h3>
              <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '10px' }}>
                {['Yes', 'No'].map(option => (
                  <label key={option} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    cursor: 'pointer'
                  }}>
                    <input
                      type="radio"
                      name="obGyneApplicable"
                      value={option}
                      checked={formData.obGyneApplicable === option}
                      onChange={handleInputChange}
                      style={{ transform: 'scale(1.2)' }}
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', fontSize: '14px', color: '#3D52A0' }}>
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
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', fontSize: '14px', color: '#3D52A0' }}>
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
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500', fontSize: '14px', color: '#3D52A0' }}>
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
                  />
                </div>
              </div>
            </div>

            {/* Vaccines */}
            <div>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                fontWeight: '500',
                color: '#3D52A0',
                fontSize: '15px'
              }}>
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