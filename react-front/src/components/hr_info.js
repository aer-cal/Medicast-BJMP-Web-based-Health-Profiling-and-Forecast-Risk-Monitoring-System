 import React from 'react';
import styles from '../css-isolated/hr_info.module.css';

// Stateless, wizard-compatible HR Info step
function HRInfo({ values = {}, onChange, onSubmit, isDarkMode = false }) {
  
  // Handler to update wizard state for all fields
  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    if (name === 'finalRemarks') {
      onChange && onChange({
        ...values,
        finalRemarks: value
      });
    } else {
      onChange && onChange({
        ...values,
        [name]: type === 'checkbox' ? checked : value
      });
    }
  };

  // Image upload state and handler
  const [photoPreview, setPhotoPreview] = React.useState(values.photoUrl || null);

  // Update photo preview when values.photoUrl changes (for edit mode and clear form)
  React.useEffect(() => {
    if (values.photoUrl) {
      setPhotoPreview(values.photoUrl);
    } else {
      // Reset photo preview when photoUrl is cleared (e.g., form clear)
      setPhotoPreview(null);
    }
  }, [values.photoUrl]);

  const handlePhotoChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
        onChange && onChange({
          ...values,
          photoUrl: reader.result,
          photoFile: file
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // Drag and drop support
  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
        onChange && onChange({
          ...values,
          photoUrl: reader.result,
          photoFile: file
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };
  return (
    <div className={`${styles['hr-wizard-container']} ${isDarkMode ? styles['dark-mode'] : ''}`}>
      <div className={styles.pdlContainer}>
        <div className={styles.contentWrapper}>
          {/* Final Remarks & Confidential Section */}
          <div className={styles.formSection}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionIcon}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </div>
              <h2 className={styles.sectionTitle}>Final Remarks</h2>
            </div>
            <div className={styles.finalRemarksSection}>
          <div className={styles.finalRemarksFlex}>
            <h3 className={styles.finalRemarksTitle}>
              <span className={styles.finalRemarksAccent}></span>
              Final Remarks
            </h3>
            <div className={styles.finalRemarksOptions}>
              {['release', 'transfer', 'death'].map(remark => (
                <label key={remark} className={styles.remarkOption}>
                  <input
                    type="radio"
                    name="finalRemarks"
                    value={remark}
                    checked={values.finalRemarks === remark}
                    onChange={handleChange}
                    className={styles.remarkRadio}
                  />
                  <span className={styles.remarkLabel}>{remark}</span>
                </label>
              ))}
            </div>
          </div>
            <div className={styles.confidentialNotice}>
              CONFIDENTIAL - Authorized Health Personnel only
            </div>
          </div>
        </div>

        {/* Personal Information Section */}
        <div className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <h2 className={styles.sectionTitle}>Personal Information</h2>
          </div>
          <div className={styles.formGrid}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Surname</label>
                <input type="text" name="surname" value={values.surname || ''} onChange={handleChange} className={styles.formInput} autoComplete="off" />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>First Name</label>
                <input type="text" name="firstName" value={values.firstName || ''} onChange={handleChange} className={styles.formInput} autoComplete="off" />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Middle Name</label>
                <input type="text" name="middleName" value={values.middleName || ''} onChange={handleChange} className={styles.formInput} autoComplete="off" />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>AKA</label>
                <input type="text" name="aka" value={values.aka || ''} onChange={handleChange} className={styles.formInput} placeholder="Also Known As" autoComplete="off" />
              </div>
            </div>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Sex</label>
                <div className={styles.radioGroup}>
                  {['M', 'F'].map(sex => (
                    <label key={sex} className={styles.radioOption}>
                      <input
                        type="radio"
                        name="sex"
                        value={sex}
                        checked={values.sex === sex}
                        onChange={handleChange}
                        className={styles.radioInput}
                      />
                      <span>{sex}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Age</label>
                <input type="number" name="age" value={values.age || ''} onChange={handleChange} className={styles.formInput} autoComplete="off" />
              </div>
            </div>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Civil Status <span className={styles.formLabelHint}>(single/married/widow/others, specify)</span>
                </label>
                <input type="text" name="civilStatus" value={values.civilStatus || ''} onChange={handleChange} className={styles.formInput} autoComplete="off" />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>
                  Educational Attainment <span className={styles.formLabelHint}>(grade/year/degree)</span>
                </label>
                <input type="text" name="educationalAttainment" value={values.educationalAttainment || ''} onChange={handleChange} className={styles.formInput} autoComplete="off" />
              </div>
            </div>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Date of Birth</label>
                <input type="date" name="dateOfBirth" value={values.dateOfBirth || ''} onChange={handleChange} className={styles.formInput} autoComplete="off" />
              </div>
              <div className={styles.formGroup}>
                {/* Empty space for layout balance */}
              </div>
            </div>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Municipality/City</label>
                <input type="text" name="municipality" value={values.municipality || ''} onChange={handleChange} className={styles.formInput} autoComplete="new-password" />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Province</label>
                <input type="text" name="province" value={values.province || ''} onChange={handleChange} className={styles.formInput} autoComplete="new-password" />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Region</label>
                <input type="text" name="region" value={values.region || ''} onChange={handleChange} className={styles.formInput} autoComplete="new-password" />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Country</label>
                <input type="text" name="country" value={values.country || ''} onChange={handleChange} className={styles.formInput} autoComplete="new-password" />
              </div>
            </div>
          </div>
        </div>

        {/* Commitment Information Section */}
        <div className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2"/>
                <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2"/>
                <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <h2 className={styles.sectionTitle}>Commitment Information</h2>
          </div>
          <div className={styles.formGrid}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Date of Commitment</label>
                <input type="date" name="dateOfCommitment" value={values.dateOfCommitment || ''} onChange={handleChange} className={styles.formInput} autoComplete="off" />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Name of Jail</label>
                <input type="text" name="nameOfJail" value={values.nameOfJail || ''} onChange={handleChange} className={styles.formInput} autoComplete="off" />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Origin Lock-up</label>
                <input type="text" name="originLockup" value={values.originLockup || ''} onChange={handleChange} className={styles.formInput} autoComplete="off" />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>PhilHealth No.</label>
                <input type="text" name="philHealthNo" value={values.philHealthNo || ''} onChange={handleChange} className={styles.formInput} autoComplete="off" />
              </div>
            </div>
          </div>
        </div>

        {/* Case and Contact Information Section */}
        <div className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <h2 className={styles.sectionTitle}>Case and Contact Information</h2>
          </div>
          <div className={styles.formGrid}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Case</label>
                <input type="text" name="case" value={values.case || ''} onChange={handleChange} className={styles.formInput} autoComplete="off" />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Case No.</label>
                <input type="text" name="caseNo" value={values.caseNo || ''} onChange={handleChange} className={styles.formInput} autoComplete="off" />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Name of Contact Person</label>
                <input type="text" name="contactPerson" value={values.contactPerson || ''} onChange={handleChange} className={styles.formInput} autoComplete="off" />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Relationship</label>
                <input type="text" name="relationship" value={values.relationship || ''} onChange={handleChange} className={styles.formInput} autoComplete="off" />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Address of Contact Person</label>
                <input type="text" name="contactAddress" value={values.contactAddress || ''} onChange={handleChange} className={styles.formInput} autoComplete="new-password" />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Phone / Email</label>
                <input type="text" name="contactPhone" value={values.contactPhone || ''} onChange={handleChange} className={styles.formInput} autoComplete="new-password" />
              </div>
            </div>
          </div>
        </div>


        {/* Photo Section */}
        <div className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth="2"/>
                <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <h2 className={styles.sectionTitle}>Photo of PDL</h2>
          </div>
          <div
            className={`${styles.photoUploadArea} ${styles.photoUploadRelative}`}
            tabIndex={0}
            onClick={() => document.getElementById('photo-upload-input').click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            {photoPreview ? (
              <img
                src={photoPreview}
                alt="PDL Preview"
                className={styles.photoPreviewImg}
              />
            ) : (
              <div className={styles.photoContent}>
                <div className={styles.photoIcon}>📷</div>
                <div className={styles.photoText}>Click to upload photo</div>
                <div className={styles.photoSubtext}>or drag and drop</div>
              </div>
            )}
            <input
              id="photo-upload-input"
              type="file"
              accept="image/*"
              className={styles.photoUploadInput}
              onChange={handlePhotoChange}
            />
            <div className={styles.photoUploadOverlay}></div>
          </div>
        </div>

        </div>
      </div>
    </div>
  );
}

export default HRInfo;