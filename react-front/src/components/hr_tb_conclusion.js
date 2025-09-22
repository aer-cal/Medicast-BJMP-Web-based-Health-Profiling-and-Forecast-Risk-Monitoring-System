import React from 'react';
import styles from '../css-isolated/hr_tb_conclusion.module.css';


function TBConclusion({ values = {}, onChange, isDarkMode = false }) {
  const defaultFurtherExam = {
    sbirt: false,
    philpen: false,
    neuro: false,
    allegation: false
  };
  const defaultFindings = {
    noInjury: false,
    noMarkings: false
  };
  const defaultImpressions = ['', '', ''];
  const recommendationOptions = [
    { key: 'dorm', label: 'to be accommodated in general dormitory' },
    { key: 'isolated', label: 'to be isolated' },
    { key: 'hospitalized', label: 'to be hospitalized' }
  ];
  const recommendation = values.recommendation || '';
  const conclusion = values.conclusion || false;
  const furtherExam = { ...defaultFurtherExam, ...(values.furtherExam || {}) };
  const findings = { ...defaultFindings, ...(values.findings || {}) };
  const impressions = values.impressions || defaultImpressions;
  // recommendation is now a string (the selected key)

  const handleFurtherExam = (key, value) => {
    onChange && onChange({ ...values, furtherExam: { ...furtherExam, [key]: value } });
  };
  const handleFindings = (key, value) => {
    onChange && onChange({ ...values, findings: { ...findings, [key]: value } });
  };
  const handleImpression = (idx, value) => {
    const updated = impressions.map((v, i) => i === idx ? value : v);
    onChange && onChange({ ...values, impressions: updated });
  };
  const handleRecommendation = (key) => {
    onChange && onChange({ ...values, recommendation: key });
  };
  const handleConclusion = (e) => {
    onChange && onChange({ ...values, conclusion: e.target.checked });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Let wizard handle submit
  };

  return (
    <div className={`${styles['hr-wizard-container']} ${isDarkMode ? styles['dark-mode'] : ''}`}>
      <div className={styles.tbConclusionContainer}>
        <div className={styles.contentWrapper}>
          <form onSubmit={handleSubmit} autoComplete="off">
            {/* Body Figure Section */}
            <div className={styles.formSection}>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionIcon}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <h2 className={styles.sectionTitle}>Physical Assessment</h2>
              </div>
              <div className={styles.tbConclusionFigure}>
                {/* Placeholder for body figure images */}
                <div className={styles.tbFigureImgs}>
                  <img src="/body-front.png" alt="Body front" className={styles.tbFigureImg} />
                  <img src="/body-back.png" alt="Body back" className={styles.tbFigureImg} />
                </div>
                <div className={styles.tbFigureFindings}>
                  <label className={styles.checkboxOption}><input type="checkbox" checked={findings.noInjury} onChange={e => handleFindings('noInjury', e.target.checked)} className={styles.checkboxInput} /> No signs of external physical injury</label>
                  <label className={styles.checkboxOption}><input type="checkbox" checked={findings.noMarkings} onChange={e => handleFindings('noMarkings', e.target.checked)} className={styles.checkboxInput} /> No skin markings or unusual piercings</label>
                </div>
              </div>
            </div>
            {/* Health Assessment Section */}
            <div className={styles.formSection}>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionIcon}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" stroke="currentColor" strokeWidth="2"/>
                    <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <h2 className={styles.sectionTitle}>Health Assessment</h2>
              </div>
              <div className={styles.formGrid}>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.checkboxOption}><input type="checkbox" checked={conclusion} onChange={handleConclusion} className={styles.checkboxInput} /> Practically healthy</label>
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Other impressions if not practically healthy:</label>
                    <input type="text" className={styles.formInput} value={impressions[0]} onChange={e => handleImpression(0, e.target.value)} placeholder="Enter other impressions..." />
                  </div>
                </div>
              </div>
            </div>

            {/* Further Examination Section */}
            <div className={styles.formSection}>
              <div className={styles.sectionHeader}>
                <div className={styles.sectionIcon}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <h2 className={styles.sectionTitle}>Further Examination & Recommendations</h2>
              </div>
              <div className={styles.formGrid}>
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>For further examination/evaluation:</label>
                    <div className={styles.checkboxGroup}>
                      <label className={styles.checkboxOption}><input type="checkbox" checked={furtherExam.sbirt} onChange={e => handleFurtherExam('sbirt', e.target.checked)} className={styles.checkboxInput} /> SBIRT</label>
                      <label className={styles.checkboxOption}><input type="checkbox" checked={furtherExam.philpen} onChange={e => handleFurtherExam('philpen', e.target.checked)} className={styles.checkboxInput} /> PhilPEN</label>
                      <label className={styles.checkboxOption}><input type="checkbox" checked={furtherExam.neuro} onChange={e => handleFurtherExam('neuro', e.target.checked)} className={styles.checkboxInput} /> Neuro-Psychiatric Evaluation</label>
                      <label className={styles.checkboxOption}><input type="checkbox" checked={furtherExam.allegation} onChange={e => handleFurtherExam('allegation', e.target.checked)} className={styles.checkboxInput} /> Further documentation of Allegation of Ill-Treatment</label>
                    </div>
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.formLabel}>Recommendation:</label>
                    <div className={styles.radioGroup}>
                      {recommendationOptions.map(opt => (
                        <label key={opt.key} className={styles.radioOption}>
                          <input
                            type="radio"
                            name="recommendation"
                            value={opt.key}
                            checked={recommendation === opt.key}
                            onChange={() => handleRecommendation(opt.key)}
                            className={styles.radioInput}
                          /> {opt.label}
                        </label>
                      ))}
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

export default TBConclusion;