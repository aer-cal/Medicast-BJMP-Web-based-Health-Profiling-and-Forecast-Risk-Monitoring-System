import React, { useState } from 'react';
import ReactDOM from 'react-dom';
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
  // Modal and body marking states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeBodyType, setActiveBodyType] = useState(null); // 'front' or 'back'
  const [selectedMarkType, setSelectedMarkType] = useState('tattoo');
  
  const recommendation = values.recommendation || '';
  const conclusion = values.conclusion || false;
  const furtherExam = { ...defaultFurtherExam, ...(values.furtherExam || {}) };
  const findings = { ...defaultFindings, ...(values.findings || {}) };
  const impressions = values.impressions || defaultImpressions;
  const bodyMarks = values.bodyMarks || { front: [], back: [] };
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

  // Modal handlers
  const openBodyModal = (bodyType) => {
    setActiveBodyType(bodyType);
    setIsModalOpen(true);
  };

  const closeBodyModal = () => {
    setIsModalOpen(false);
    setActiveBodyType(null);
  };

  // Body marking handlers
  const handleBodyImageClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    const newMark = {
      id: Date.now(),
      type: selectedMarkType,
      x: x,
      y: y,
      description: ''
    };
    
    const updatedMarks = {
      ...bodyMarks,
      [activeBodyType]: [...bodyMarks[activeBodyType], newMark]
    };
    
    onChange && onChange({ ...values, bodyMarks: updatedMarks });
  };

  const handleRemoveMark = (markId) => {
    const updatedMarks = {
      ...bodyMarks,
      [activeBodyType]: bodyMarks[activeBodyType].filter(mark => mark.id !== markId)
    };
    onChange && onChange({ ...values, bodyMarks: updatedMarks });
  };

  const handleMarkDescriptionChange = (markId, description) => {
    const updatedMarks = {
      ...bodyMarks,
      [activeBodyType]: bodyMarks[activeBodyType].map(mark => 
        mark.id === markId ? { ...mark, description } : mark
      )
    };
    onChange && onChange({ ...values, bodyMarks: updatedMarks });
  };

  const getMarkColor = (type) => {
    const colors = {
      tattoo: '#FF0000',
      piercing: '#0000FF',
      scar: '#800080',
      burn: '#FFA500',
      bruise: '#4B0082',
      wound: '#8B0000'
    };
    return colors[type] || '#FF0000';
  };

  const markTypes = [
    { key: 'tattoo', label: 'Tattoo', color: '#FF0000' },
    { key: 'piercing', label: 'Piercing', color: '#0000FF' },
    { key: 'scar', label: 'Scar', color: '#800Purple' },
    { key: 'burn', label: 'Burn Mark', color: '#FFA500' },
    { key: 'bruise', label: 'Bruise', color: '#4B0082' },
    { key: 'wound', label: 'Wound', color: '#8B0000' }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    // Let wizard handle submit
  };

  return (
    <div className={`${styles['hr-wizard-container']} ${isDarkMode ? styles['dark-mode'] : ''}`}>
      <div className={styles.tbConclusionContainer}>
        <div className={styles.contentWrapper}>
          <form onSubmit={handleSubmit} autoComplete="off">
            {/* Main Layout - Two Column Layout */}
            <div className={styles.mainLayout}>
              
              {/* Left Column - Body Diagrams */}
              <div className={styles.leftColumn}>
                <div className={styles.formSection}>
                  <div className={styles.sectionHeader}>
                    <div className={styles.sectionIcon}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </div>
                    <h3 className={styles.sectionTitle}>Physical Assessment</h3>
                  </div>
                  <div className={styles.tbConclusionFigure}>
                    <div className={styles.tbFigureImgs}>
                      <div className={`${styles.tbImageContainer} ${styles.frontBody}`}>
                        <div className={styles.clickableImageWrapper} onClick={() => openBodyModal('front')}>
                          <img src="/front_body.png" alt="Body front" className={styles.tbFigureImg} />
                          <div className={styles.imageOverlay}>
                            <div className={styles.overlayText}>Click to Edit</div>
                          </div>
                          {bodyMarks.front.map(mark => (
                            <div
                              key={mark.id}
                              className={styles.markIndicator}
                              style={{
                                left: `${mark.x}%`,
                                top: `${mark.y}%`,
                                backgroundColor: getMarkColor(mark.type)
                              }}
                            />
                          ))}
                        </div>
                        <div className={styles.tbImageLabel}>Front ({bodyMarks.front.length})</div>
                      </div>
                      <div className={`${styles.tbImageContainer} ${styles.backBody}`}>
                        <div className={styles.clickableImageWrapper} onClick={() => openBodyModal('back')}>
                          <img src="/back_body.png" alt="Body back" className={styles.tbFigureImg} />
                          <div className={styles.imageOverlay}>
                            <div className={styles.overlayText}>Click to Edit</div>
                          </div>
                          {bodyMarks.back.map(mark => (
                            <div
                              key={mark.id}
                              className={styles.markIndicator}
                              style={{
                                left: `${mark.x}%`,
                                top: `${mark.y}%`,
                                backgroundColor: getMarkColor(mark.type)
                              }}
                            />
                          ))}
                        </div>
                        <div className={styles.tbImageLabel}>Back ({bodyMarks.back.length})</div>
                      </div>
                    </div>
                  </div>
                  <div className={styles.tbFigureFindings}>
                    <label className={styles.checkboxOption}>
                      <input 
                        type="checkbox" 
                        checked={findings.noInjury} 
                        onChange={e => handleFindings('noInjury', e.target.checked)} 
                        className={styles.checkboxInput} 
                      /> No signs of external physical injury
                    </label>
                    <label className={styles.checkboxOption}>
                      <input 
                        type="checkbox" 
                        checked={findings.noMarkings} 
                        onChange={e => handleFindings('noMarkings', e.target.checked)} 
                        className={styles.checkboxInput} 
                      /> No skin markings or unusual piercings
                    </label>
                  </div>
                </div>
              </div>

              {/* Right Column - Form Fields */}
              <div className={styles.rightColumn}>
                
                {/* Health Assessment Section */}
                <div className={styles.formSection}>
                  <div className={styles.sectionHeader}>
                    <div className={styles.sectionIcon}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" stroke="currentColor" strokeWidth="2"/>
                        <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </div>
                    <h3 className={styles.sectionTitle}>Health Assessment</h3>
                  </div>
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label className={styles.checkboxOption}>
                        <input 
                          type="checkbox" 
                          checked={conclusion} 
                          onChange={handleConclusion} 
                          className={styles.checkboxInput} 
                        /> Practically healthy
                      </label>
                    </div>
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>Other impressions if not practically healthy:</label>
                      <input 
                        type="text" 
                        className={styles.formInput} 
                        value={impressions[0]} 
                        onChange={e => handleImpression(0, e.target.value)} 
                        placeholder="Enter other impressions..." 
                      />
                    </div>
                  </div>
                </div>

                {/* Further Examination Section */}
                <div className={styles.formSection}>
                  <div className={styles.sectionHeader}>
                    <div className={styles.sectionIcon}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                    </div>
                    <h3 className={styles.sectionTitle}>Further Examination & Recommendations</h3>
                  </div>
                  <div className={styles.formGrid}>
                    <div className={styles.formRow}>
                      <div className={styles.formGroup}>
                        <label className={styles.formLabel}>For further examination/evaluation:</label>
                        <div className={styles.checkboxGroup}>
                          <label className={styles.checkboxOption}>
                            <input 
                              type="checkbox" 
                              checked={furtherExam.sbirt} 
                              onChange={e => handleFurtherExam('sbirt', e.target.checked)} 
                              className={styles.checkboxInput} 
                            /> SBIRT
                          </label>
                          <label className={styles.checkboxOption}>
                            <input 
                              type="checkbox" 
                              checked={furtherExam.philpen} 
                              onChange={e => handleFurtherExam('philpen', e.target.checked)} 
                              className={styles.checkboxInput} 
                            /> PhilPEN
                          </label>
                          <label className={styles.checkboxOption}>
                            <input 
                              type="checkbox" 
                              checked={furtherExam.neuro} 
                              onChange={e => handleFurtherExam('neuro', e.target.checked)} 
                              className={styles.checkboxInput} 
                            /> Neuro-Psychiatric Evaluation
                          </label>
                          <label className={styles.checkboxOption}>
                            <input 
                              type="checkbox" 
                              checked={furtherExam.allegation} 
                              onChange={e => handleFurtherExam('allegation', e.target.checked)} 
                              className={styles.checkboxInput} 
                            /> Further documentation of Allegation of Ill-Treatment
                          </label>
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
                
              </div>
            </div>

          </form>

          {/* Body Marking Modal - Rendered at document body level */}
          {isModalOpen && activeBodyType && ReactDOM.createPortal(
            <div className={styles.modalOverlay} onClick={closeBodyModal}>
              <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                  <h3 className={styles.modalTitle}>
                    Edit {activeBodyType === 'front' ? 'Front' : 'Back'} Body Markings
                  </h3>
                  <button 
                    className={styles.closeButton} 
                    onClick={closeBodyModal}
                    type="button"
                  >
                    ×
                  </button>
                </div>
                
                <div className={styles.modalBody}>
                  {/* Left Column - Tools and Body Image */}
                  <div className={styles.modalLeftColumn}>
                    <div className={styles.markingTools}>
                      <label className={styles.formLabel}>Mark Type:</label>
                      <select 
                        value={selectedMarkType} 
                        onChange={(e) => setSelectedMarkType(e.target.value)}
                        className={styles.markTypeSelect}
                      >
                        {markTypes.map(type => (
                          <option key={type.key} value={type.key}>{type.label}</option>
                        ))}
                      </select>
                      <p className={styles.instruction}>Click on the body image to add marks</p>
                    </div>
                    
                    <div className={styles.bodyImageContainer}>
                      <div className={styles.editableImageWrapper}>
                        <img 
                          src={activeBodyType === 'front' ? '/front_body.png' : '/back_body.png'} 
                          alt={`Body ${activeBodyType}`} 
                          className={styles.editableBodyImage}
                          onClick={handleBodyImageClick}
                        />
                        {/* Render marks */}
                        {bodyMarks[activeBodyType].map(mark => (
                          <div
                            key={mark.id}
                            className={styles.bodyMark}
                            style={{
                              left: `${mark.x}%`,
                              top: `${mark.y}%`,
                              backgroundColor: getMarkColor(mark.type)
                            }}
                            title={`${mark.type}${mark.description ? ': ' + mark.description : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveMark(mark.id);
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Right Column - Current Marks List */}
                  <div className={styles.modalRightColumn}>
                    {bodyMarks[activeBodyType].length > 0 ? (
                      <div className={styles.marksList}>
                        <h4 className={styles.marksListTitle}>Current Marks ({bodyMarks[activeBodyType].length})</h4>
                        <div className={styles.marksListContent}>
                          {bodyMarks[activeBodyType].map((mark, index) => (
                            <div key={mark.id} className={styles.markItem}>
                              <div className={styles.markInfo}>
                                <span 
                                  className={styles.markColorDot} 
                                  style={{ backgroundColor: getMarkColor(mark.type) }}
                                />
                                <span className={styles.markType}>
                                  {markTypes.find(t => t.key === mark.type)?.label}
                                </span>
                                <span className={styles.markPosition}>
                                  ({Math.round(mark.x)}%, {Math.round(mark.y)}%)
                                </span>
                                <button
                                  type="button"
                                  className={styles.removeMarkButton}
                                  onClick={() => handleRemoveMark(mark.id)}
                                  title="Remove this mark"
                                >
                                  ×
                                </button>
                              </div>
                              <input
                                type="text"
                                placeholder="Add description..."
                                value={mark.description}
                                onChange={(e) => handleMarkDescriptionChange(mark.id, e.target.value)}
                                className={styles.markDescriptionInput}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className={styles.marksList}>
                        <h4 className={styles.marksListTitle}>Current Marks (0)</h4>
                        <p className={styles.instruction}>No marks added yet. Click on the body image to add marks.</p>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className={styles.modalFooter}>
                  <button 
                    className={styles.doneButton} 
                    onClick={closeBodyModal}
                    type="button"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )}
        </div>
      </div>
    </div>
  );
}

export default TBConclusion;