import React from 'react';
// import { useNavigate } from 'react-router-dom';
import styles from '../css-isolated/jbr_info.module.css';

function JailBookingInfo({ data = {}, onChange, initialData = {}, isDarkMode = false }) {
  const formData = data;
  // const navigate = useNavigate();
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (onChange) onChange({ ...formData, [name]: value });
  };

  return (
    <div className={styles.jailBookingContainer}>
      <div className={styles.contentWrapper}>
        {/* Header */}
        

        {/* Personal Information Section */}
        <div className="form-section">
          <div className="section-header">
            <div className="section-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h2 className={styles.sectionTitle}>Personal Information</h2>
          </div>

          <div className="form-grid">
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Last Name</label>
                <input type="text" name="lastName" value={formData.lastName || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter last name" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>First Name</label>
                <input type="text" name="firstName" value={formData.firstName || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter first name" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Middle Name</label>
                <input type="text" name="middleName" value={formData.middleName || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter middle name" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Alias/Nickname</label>
                <input type="text" name="alias" value={formData.alias || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter alias or nickname" autoComplete="off" />
              </div>
            </div>

            <div className="form-separator"></div>

            <div className="form-row two-columns">
              <div className={styles.formGroup}>
                <label className="form-label with-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" strokeWidth="2"/>
                    <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Present Address
                </label>
                <input type="text" name="presentAddress" value={formData.presentAddress || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter current address" autoComplete="new-password" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>City/Provincial Address</label>
                <input type="text" name="cityProvincialAddress" value={formData.cityProvincialAddress || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter city/provincial address" autoComplete="new-password" />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className="form-label with-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Telephone No/s
                </label>
                <input
                  type="text"
                  name="telephone"
                  value={formData.telephone || ''}
                  onChange={e => {
                    let val = e.target.value.replace(/[^0-9]/g, '');
                    if (val.length > 12) val = val.slice(0, 12);
                    handleInputChange({ target: { name: 'telephone', value: val } });
                  }}
                  className={styles.formInput}
                  placeholder="Up to 12 digits"
                  maxLength={12}
                  autoComplete="new-password"
                />
              </div>
              
              <div className="form-group date-group">
                <label className="form-label with-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                    <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2"/>
                    <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2"/>
                    <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Date of Birth
                </label>
                <div className="date-inputs">
                  <div className="select-wrapper">
                    <select 
                      name="birthMonth"
                      value={formData.dateOfBirth && formData.dateOfBirth.includes('-') ? formData.dateOfBirth.split('-')[0] : ''}
                      onChange={(e) => {
                        const month = e.target.value;
                        const currentDate = formData.dateOfBirth || '';
                        const parts = currentDate.includes('-') ? currentDate.split('-') : ['', '', ''];
                        const day = parts[1] || '';
                        const year = parts[2] || '';
                        
                        let newDate = '';
                        if (month || day || year) {
                          newDate = `${month || ''}-${day || ''}-${year || ''}`;
                        }
                        handleInputChange({ target: { name: 'dateOfBirth', value: newDate } });
                      }}
                      className={styles.formSelect}
                      autoComplete="off"
                    >
                      <option value="">Month</option>
                      <option value="01">01 - January</option>
                      <option value="02">02 - February</option>
                      <option value="03">03 - March</option>
                      <option value="04">04 - April</option>
                      <option value="05">05 - May</option>
                      <option value="06">06 - June</option>
                      <option value="07">07 - July</option>
                      <option value="08">08 - August</option>
                      <option value="09">09 - September</option>
                      <option value="10">10 - October</option>
                      <option value="11">11 - November</option>
                      <option value="12">12 - December</option>
                    </select>
                  </div>
                  
                  <div className="select-wrapper">
                    <select 
                      name="birthDay"
                      value={formData.dateOfBirth && formData.dateOfBirth.includes('-') ? formData.dateOfBirth.split('-')[1] : ''}
                      onChange={(e) => {
                        const day = e.target.value;
                        const currentDate = formData.dateOfBirth || '';
                        const parts = currentDate.includes('-') ? currentDate.split('-') : ['', '', ''];
                        const month = parts[0] || '';
                        const year = parts[2] || '';
                        
                        let newDate = '';
                        if (month || day || year) {
                          newDate = `${month || ''}-${day || ''}-${year || ''}`;
                        }
                        handleInputChange({ target: { name: 'dateOfBirth', value: newDate } });
                      }}
                      className={styles.formSelect}
                      autoComplete="off"
                    >
                      <option value="">Day</option>
                      {Array.from({ length: 31 }, (_, i) => {
                        const day = (i + 1).toString().padStart(2, '0');
                        return <option key={day} value={day}>{day}</option>;
                      })}
                    </select>
                  </div>
                  
                  <div className="select-wrapper">
                    <select 
                      name="birthYear"
                      value={formData.dateOfBirth && formData.dateOfBirth.includes('-') ? formData.dateOfBirth.split('-')[2] : ''}
                      onChange={(e) => {
                        const year = e.target.value;
                        const currentDate = formData.dateOfBirth || '';
                        const parts = currentDate.includes('-') ? currentDate.split('-') : ['', '', ''];
                        const month = parts[0] || '';
                        const day = parts[1] || '';
                        
                        let newDate = '';
                        if (month || day || year) {
                          newDate = `${month || ''}-${day || ''}-${year || ''}`;
                        }
                        handleInputChange({ target: { name: 'dateOfBirth', value: newDate } });
                      }}
                      className={styles.formSelect}
                      autoComplete="off"
                    >
                      <option value="">Year</option>
                      {Array.from({ length: 126 }, (_, i) => {
                        const year = 2025 - i;
                        return <option key={year} value={year}>{year}</option>;
                      })}
                    </select>
                  </div>
                </div>
                {formData.dateOfBirth && formData.dateOfBirth.includes('-') && (
                  <div className="date-confirmation">
                    <div className="confirmation-dot"></div>
                    <span>Selected: {formData.dateOfBirth}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="form-row three-columns">
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Place of Birth</label>
                <input type="text" name="placeOfBirth" value={formData.placeOfBirth || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter place of birth" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className="form-label with-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                    <line x1="8" y1="21" x2="16" y2="21" stroke="currentColor" strokeWidth="2"/>
                    <line x1="12" y1="17" x2="12" y2="21" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Occupation
                </label>
                <input type="text" name="occupation" value={formData.occupation || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter occupation" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Citizenship</label>
                <input type="text" name="citizenship" value={formData.citizenship || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter citizenship" autoComplete="off" />
              </div>
            </div>

            <div className="form-separator"></div>

            <div className="form-row two-columns">
              <div className={styles.formGroup}>
                <label className="form-label with-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87m-4-12a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Nearest Relative
                </label>
                <input type="text" name="nearestRelative" value={formData.nearestRelative || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter nearest relative" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Address of Relative</label>
                <input type="text" name="addressOfRelative" value={formData.addressOfRelative || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter relative's address" autoComplete="new-password" />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>No. of Children</label>
                <input
                  type="text"
                  name="noOfChildren"
                  value={formData.noOfChildren || ''}
                  onChange={e => {
                    let val = e.target.value.replace(/[^0-9]/g, '');
                    handleInputChange({ target: { name: 'noOfChildren', value: val } });
                  }}
                  className={styles.formInput}
                  placeholder="0"
                  autoComplete="off"
                />
              </div>
              
              <div className={styles.formGroup}>
                <label className="form-label with-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Husband/Wife
                </label>
                <input type="text" name="husbandWife" value={formData.husbandWife || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter spouse name" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Occupation (Spouse)</label>
                <input type="text" name="spouseOccupation" value={formData.spouseOccupation || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter spouse occupation" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Address (Spouse)</label>
                <input type="text" name="spouseAddress" value={formData.spouseAddress || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter spouse address" autoComplete="new-password" />
              </div>
            </div>

            <div className="form-row two-columns">
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Place of Birth (Spouse)</label>
                <input type="text" name="spousePlaceOfBirth" value={formData.spousePlaceOfBirth || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter spouse place of birth" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className="form-label with-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2"/>
                    <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2"/>
                    <line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" strokeWidth="2"/>
                    <line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" strokeWidth="2"/>
                    <polyline points="10,9 9,9 8,9" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  GSIS/SSS/PAG-IBIG/TAN/TIN/CTC No
                </label>
                <input type="text" name="govIds" value={formData.govIds || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter government IDs" autoComplete="off" />
              </div>
            </div>
          </div>
        </div>

        {/* Physical & Demographic Information Section */}
        <div className="form-section">
          <div className="section-header">
            <div className="section-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <h2 className="section-title">Physical & Demographic Information</h2>
          </div>

          <div className="form-grid">
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Civil Status</label>
                <input type="text" name="civilStatus" value={formData.civilStatus || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter civil status" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Prison No</label>
                <input type="text" name="prisonNo" value={formData.prisonNo || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter prison number" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Sex</label>
                <div className="select-wrapper">
                  <select name="sex" value={formData.sex || ''} onChange={handleInputChange} className={styles.formSelect} autoComplete="off">
                    <option value="">Select sex</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Age</label>
                <input
                  type="text"
                  name="age"
                  value={formData.age || ''}
                  onChange={e => {
                    let val = e.target.value.replace(/[^0-9]/g, '');
                    handleInputChange({ target: { name: 'age', value: val } });
                  }}
                  className={styles.formInput}
                  placeholder="Enter age"
                  autoComplete="off"
                />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Race</label>
                <input type="text" name="race" value={formData.race || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter race" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Hair</label>
                <input type="text" name="hair" value={formData.hair || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter hair description" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Height</label>
                <input type="text" name="height" value={formData.height || ''} onChange={handleInputChange} className={styles.formInput} placeholder="e.g., 5'8&quot;" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Weight</label>
                <input type="text" name="weight" value={formData.weight || ''} onChange={handleInputChange} className={styles.formInput} placeholder="e.g., 150 lbs" autoComplete="off" />
              </div>
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Eyes</label>
                <input type="text" name="eyes" value={formData.eyes || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter eye color" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Blood Type</label>
                <input type="text" name="bloodType" value={formData.bloodType || ''} onChange={handleInputChange} className={styles.formInput} placeholder="e.g., A+" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Complexion</label>
                <input type="text" name="complexion" value={formData.complexion || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter complexion" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Build</label>
                <input type="text" name="build" value={formData.build || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter body build" autoComplete="off" />
              </div>
            </div>

            <div className="form-row single-column">
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Religion</label>
                <input type="text" name="religion" value={formData.religion || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter religion" autoComplete="off" />
              </div>
            </div>
          </div>
        </div>

        {/* Other Information Section */}
        <div className="form-section">
          <div className="section-header">
            <div className="section-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" stroke="currentColor" strokeWidth="2"/>
                <path d="M6 12v5c3 0 5-1 7-5" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <h2 className="section-title">Other Information</h2>
          </div>

          <div className="form-grid">
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Dialect Spoken</label>
                <input type="text" name="dialectSpoken" value={formData.dialectSpoken || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter dialect" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Highest Educ'l Attainment</label>
                <input type="text" name="education" value={formData.education || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter education level" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Skill/s</label>
                <input type="text" name="skills" value={formData.skills || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter skills" autoComplete="off" />
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Gang Affiliation</label>
                <input type="text" name="gangAffiliation" value={formData.gangAffiliation || ''} onChange={handleInputChange} className={styles.formInput} placeholder="Enter gang affiliation" autoComplete="off" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default JailBookingInfo;