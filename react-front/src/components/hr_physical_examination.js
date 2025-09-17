import React from 'react';
import styles from '../css-isolated/hr_physical_examination.module.css';


function PhysicalExamination({ values = {}, onChange, isDarkMode = false }) {
  const defaultVitals = {
    temperature: '',
    bp: '',
    hr: '',
    rr: '',
    height: '',
    weight: '',
    bmi: ''
  };
  const defaultFindings = [
    { label: 'General appearance', note: 'upright with coordinated movement, no signs of distress', value: null },
    { label: 'Head, eyes, ears, nose and throat', note: 'Normocephalic, pink palpebral conjunctiva, white and clear sclera, PERLA, no nasal/aural discharges, no tonsillo-pharyngeal congestion', value: null },
    { label: 'Neck', note: 'no lymph nodes palpable', value: null },
    { label: 'Chest/lungs', note: 'symmetrical chest and lung expansion, clear both sounds', value: null },
    { label: 'Heart', note: 'regular rhythm, no abnormal heart sounds', value: null },
    { label: 'Abdomen', note: 'flat, soft, no masses, normal bowel sounds', value: null },
    { label: 'Genito-urinary', note: 'no lesions, no urethral discharges, no palpable hernia', value: null },
    { label: 'Musculo-skeletal', note: 'no gross deformities, no limitation of movement', value: null },
    { label: 'Extremities', note: 'no swelling/deformity, no weakness, good capillary refill, strong pulses, normal flexes', value: null },
    { label: 'Other significant findings (specify)', note: '', value: null }
  ];
  const vitals = { ...defaultVitals, ...(values.vitals || {}) };

  // For backward compatibility, ensure findings is always an array of length 10
  let findings = values.findings || defaultFindings;
  if (findings.length < 10) {
    findings = [...defaultFindings];
  }
  const detailedFindings = values.detailedFindings || '';

  const handleVitalsChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...vitals, [name]: value };
    onChange && onChange({ ...values, vitals: updated });
  };


  const handleFindingChange = (idx, val) => {
    const updated = findings.map((f, i) => i === idx ? { ...f, value: val } : f);
    onChange && onChange({ ...values, findings: updated });
  };

  const handleOtherFindingChange = (e) => {
    const updated = findings.map((f, i) => i === 9 ? { ...f, value: e.target.value } : f);
    onChange && onChange({ ...values, findings: updated });
  };

  const handleDetailedFindingsChange = (e) => {
    onChange && onChange({ ...values, detailedFindings: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Let wizard handle submit
  };

  // Tab navigation removed for wizard compatibility

  return (
    <div className={`${styles['hr-wizard-container']} ${isDarkMode ? styles['dark-mode'] : ''}`}>
      <div className={styles.physicalContainer}>
      <div className={styles.physicalFormContainer}>
      <form onSubmit={handleSubmit} autoComplete="off">
        {/* Header */}

        {/* Vitals */}
        <div className={styles.vitalsRow}>
         <label>T: <input type="number" name="temperature" value={vitals.temperature} onChange={handleVitalsChange} className={styles.vitalsInput} step="any" /> °C</label>
         <label>BP: <input type="number" name="bp" value={vitals.bp} onChange={handleVitalsChange} className={styles.vitalsInput} step="any" /> mmHg</label>
         <label>HR: <input type="number" name="hr" value={vitals.hr} onChange={handleVitalsChange} className={styles.vitalsInput} step="any" /> bpm</label>
         <label>RR: <input type="number" name="rr" value={vitals.rr} onChange={handleVitalsChange} className={styles.vitalsInput} step="any" /> cpm</label>
         <label>Height: <input type="number" name="height" value={vitals.height} onChange={handleVitalsChange} className={styles.vitalsInput} step="any" /> m</label>
         <label>Weight: <input type="number" name="weight" value={vitals.weight} onChange={handleVitalsChange} className={styles.vitalsInput} step="any" /> kg</label>
         <label>BMI: <input type="number" name="bmi" value={vitals.bmi} onChange={handleVitalsChange} className={styles.vitalsInput} step="any" /> kg/m²</label>
        </div>

        {/* Checklist */}
        <div className={styles.physicalChecklist}>
          <div className={`${styles.checklistRow} ${styles.checklistHeader}`}>
            <div className={styles.checklistLabel}></div>
            <div className={`${styles.checklistRadio} ${styles.checklistRadioHeader}`}>Yes</div>
            <div className={`${styles.checklistRadio} ${styles.checklistRadioHeader}`}>No</div>
          </div>
          {findings.map((item, idx) => (
            idx === 9 ? (
              <div className={`${styles.checklistRow} ${styles.checklistOtherRow}`} key={item.label}>
                <div className={`${styles.checklistLabel} ${styles.checklistOtherLabelFull}`}>
                  <span className={styles.checklistTitle}>{idx + 1}. {item.label}</span>
                  {item.note && <span className={styles.checklistNote}> ({item.note})</span>}
                  <input
                    className={styles.checklistOtherInput}
                    type="text"
                    name={`finding${idx}`}
                    value={item.value || ''}
                    onChange={handleOtherFindingChange}
                    placeholder="Specify other significant findings"
                  />
                </div>
              </div>
            ) : (
              <div className={styles.checklistRow} key={item.label}>
                <div className={styles.checklistLabel}>
                  <span className={styles.checklistTitle}>{idx + 1}. {item.label}</span>
                  {item.note && <span className={styles.checklistNote}> ({item.note})</span>}
                </div>
                <div className={styles.checklistRadio}>
                  <input type="radio" name={`finding${idx}`} checked={item.value === true} onChange={() => handleFindingChange(idx, true)} />
                </div>
                <div className={styles.checklistRadio}>
                  <input type="radio" name={`finding${idx}`} checked={item.value === false} onChange={() => handleFindingChange(idx, false)} />
                </div>
              </div>
            )
          ))}
        </div>

        {/* Detailed Findings */}
        <div className={styles.detailedFindingsSection}>
          <label>Detailed findings</label>
          <textarea
            className={styles.detailedFindingsTextarea}
            value={detailedFindings}
            onChange={handleDetailedFindingsChange}
            placeholder="Enter details here..."
          />
        </div>


      </form>
    </div>
    </div>
    </div>
  );
}

export default PhysicalExamination; 