 import React from 'react';
import ReactDOM from 'react-dom';
import styles from '../css-isolated/hr_info.module.css';

// Stateless, wizard-compatible HR Info step
function HRInfo({ values = {}, onChange, onSubmit, isDarkMode = false }) {
  
  // Location data states
  const [regions, setRegions] = React.useState([]);
  const [provinces, setProvinces] = React.useState([]);
  const [municipalities, setMunicipalities] = React.useState([]);
  const [countries, setCountries] = React.useState([]);
  const [selectedRegionCode, setSelectedRegionCode] = React.useState('');
  const [selectedProvinceCode, setSelectedProvinceCode] = React.useState('');
  
  // Philippine Criminal Cases with specific sections and RA numbers
  const philippineCriminalCases = [
    // RA 9165 - Comprehensive Dangerous Drugs Act of 2002
    'Viol of Sec 5 RA 9165 (Sale of Dangerous Drugs)',
    'Viol of Sec 11 RA 9165 (Possession of Dangerous Drugs)',
    'Viol of Sec 5 and 11 RA 9165',
    'Viol of Sec 12 RA 9165 (Possession of Equipment/Paraphernalia)',
    'Viol of Sec 13 RA 9165 (Possession During Party)',
    'Viol of Sec 14 RA 9165 (Possession of Equipment/Instrument)',
    'Viol of Sec 15 RA 9165 (Use of Dangerous Drugs)',
    'Viol of Sec 16 RA 9165 (Cultivation/Culture of Dangerous Drugs)',
    
    // RA 10591 - Comprehensive Firearms and Ammunition Regulation Act
    'Viol of Sec 28 RA 10591 (Illegal Possession of Firearms)',
    'Viol of Sec 29 RA 10591 (Illegal Possession of Ammunition)',
    
    // RA 9262 - Anti-Violence Against Women and Their Children Act
    'Viol of RA 9262 (VAWC)',
    'Viol of Sec 5(a) RA 9262 (Physical Violence)',
    'Viol of Sec 5(e) RA 9262 (Economic Abuse)',
    'Viol of Sec 5(h) RA 9262 (Psychological Violence)',
    
    // RA 7610 - Special Protection of Children Against Abuse, Exploitation and Discrimination Act
    'Viol of RA 7610 (Child Abuse)',
    'Viol of Sec 10(a) RA 7610 (Child Abuse)',
    
    // RA 9344 - Juvenile Justice and Welfare Act
    'Viol of RA 9344 (Juvenile Delinquency)',
    
    // RA 8049 - Anti-Hazing Law
    'Viol of RA 8049 (Hazing)',
    
    // BP 22 - Bouncing Checks Law
    'Viol of BP 22 (Bouncing Checks)',
    
    // RA 3815 - Revised Penal Code
    'Murder (Art 248 RPC)',
    'Homicide (Art 249 RPC)',
    'Parricide (Art 246 RPC)',
    'Infanticide (Art 255 RPC)',
    'Frustrated Murder (Art 248 RPC)',
    'Frustrated Homicide (Art 249 RPC)',
    'Physical Injuries (Art 263 RPC)',
    'Serious Physical Injuries (Art 263 RPC)',
    'Less Serious Physical Injuries (Art 265 RPC)',
    'Slight Physical Injuries (Art 266 RPC)',
    'Rape (Art 266-A RPC)',
    'Rape by Sexual Assault (Art 266-A RPC)',
    'Acts of Lasciviousness (Art 336 RPC)',
    'Qualified Rape',
    'Robbery (Art 293 RPC)',
    'Robbery with Homicide (Art 294 RPC)',
    'Robbery with Rape (Art 294 RPC)',
    'Robbery with Physical Injuries (Art 294 RPC)',
    'Robbery in Band (Art 296 RPC)',
    'Theft (Art 308 RPC)',
    'Qualified Theft (Art 310 RPC)',
    'Estafa (Art 315 RPC)',
    'Syndicated Estafa',
    'Kidnapping (Art 267 RPC)',
    'Kidnapping for Ransom (Art 267 RPC)',
    'Illegal Detention (Art 267 RPC)',
    'Serious Illegal Detention (Art 267 RPC)',
    'Carnapping (RA 6539)',
    'Qualified Carnapping',
    'Arson (Art 320 RPC)',
    'Destructive Arson (PD 1613)',
    'Malicious Mischief (Art 327 RPC)',
    'Grave Threats (Art 282 RPC)',
    'Light Threats (Art 285 RPC)',
    'Grave Coercion (Art 286 RPC)',
    'Unjust Vexation (Art 287 RPC)',
    'Trespassing to Dwelling (Art 280 RPC)',
    'Qualified Trespassing (Art 280 RPC)',
    'Alarm and Scandal (Art 155 RPC)',
    'Falsification of Public Documents (Art 171 RPC)',
    'Falsification of Private Documents (Art 172 RPC)',
    'Use of Falsified Documents (Art 172 RPC)',
    'Perjury (Art 183 RPC)',
    'Libel (Art 353 RPC)',
    'Oral Defamation/Slander (Art 358 RPC)',
    'Grave Slander (Art 358 RPC)',
    'Slight Slander (Art 358 RPC)',
    'Bigamy (Art 349 RPC)',
    'Adultery (Art 333 RPC)',
    'Concubinage (Art 334 RPC)',
    'Seduction (Art 337 RPC)',
    'Qualified Seduction (Art 337 RPC)',
    'Abduction (Art 342 RPC)',
    'Direct Assault (Art 148 RPC)',
    'Indirect Assault (Art 149 RPC)',
    'Resistance and Disobedience (Art 151 RPC)',
    'Tumults and Other Disturbances (Art 153 RPC)',
    'Unlawful Arrest (Art 269 RPC)',
    'Arbitrary Detention (Art 124 RPC)',
    'Bribery (Art 210 RPC)',
    'Corruption of Public Officials (Art 212 RPC)',
    'Swindling/Estafa (Art 315 RPC)',
    
    // RA 3019 - Anti-Graft and Corrupt Practices Act
    'Viol of RA 3019 (Graft and Corruption)',
    'Viol of Sec 3(e) RA 3019',
    
    // RA 9165 Additional
    'Drug Trafficking',
    'Maintaining a Drug Den (Sec 6 RA 9165)',
    
    // RA 10175 - Cybercrime Prevention Act
    'Viol of RA 10175 (Cybercrime)',
    'Cyberlibel (RA 10175)',
    'Online Sexual Exploitation',
    'Computer-Related Fraud',
    'Illegal Access',
    
    // RA 9208 - Anti-Trafficking in Persons Act
    'Viol of RA 9208 (Human Trafficking)',
    'Qualified Trafficking in Persons',
    
    // RA 9775 - Anti-Child Pornography Act
    'Viol of RA 9775 (Child Pornography)',
    
    // RA 11313 - Safe Spaces Act (Bawal Bastos Law)
    'Viol of RA 11313 (Gender-Based Sexual Harassment)',
    
    // Other Common Cases
    'Illegal Gambling (PD 1602)',
    'Illegal Recruitment (RA 8042)',
    'Qualified Illegal Recruitment',
    'Anti-Fencing Law (PD 1612)',
    'Vote Buying (RA 9369)',
    'Election Offense',
    'Cattle Rustling (PD 533)',
    'Illegal Logging (PD 705)',
    'Illegal Fishing (RA 8550)',
    'Wildlife Trafficking (RA 9147)',
    'Rebellion (Art 134 RPC)',
    'Sedition (Art 139 RPC)',
    'Inciting to Sedition (Art 142 RPC)',
    'Coup d\'Etat (Art 134-A RPC)',
    'Tax Evasion (NIRC)',
    'Smuggling (CMTA)',
    'Others'
  ];
  
  // Helper functions for date handling
  const months = [
    { value: '', label: 'Month' },
    { value: '01', label: 'January' },
    { value: '02', label: 'February' },
    { value: '03', label: 'March' },
    { value: '04', label: 'April' },
    { value: '05', label: 'May' },
    { value: '06', label: 'June' },
    { value: '07', label: 'July' },
    { value: '08', label: 'August' },
    { value: '09', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' }
  ];

  const getDaysInMonth = (month, year) => {
    if (!month) return 31; // Default to 31 if no month selected
    
    const monthNum = parseInt(month);
    
    // Handle different months
    if (monthNum === 2) { // February
      if (!year) return 29; // Show 29 if no year selected yet
      const yearNum = parseInt(year);
      // Leap year calculation
      if ((yearNum % 4 === 0 && yearNum % 100 !== 0) || (yearNum % 400 === 0)) {
        return 29; // Leap year February
      } else {
        return 28; // Regular February
      }
    } else if ([4, 6, 9, 11].includes(monthNum)) { // April, June, September, November
      return 30;
    } else { // January, March, May, July, August, October, December
      return 31;
    }
  };

  const parseDate = (dateString) => {
    if (!dateString) return { month: '', day: '', year: '' };
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return { month: '', day: '', year: '' };
    return {
      month: String(date.getMonth() + 1).padStart(2, '0'),
      day: String(date.getDate()).padStart(2, '0'),
      year: String(date.getFullYear())
    };
  };

  const formatDate = (month, day, year) => {
    if (!month || !day || !year) return '';
    return `${year}-${month}-${day}`;
  };

  const handleDateChange = (field, type, value) => {
    // Get current individual values, preserving existing ones
    const currentMonth = values[`${field}_month`] || parseDate(values[field] || '').month;
    const currentDay = values[`${field}_day`] || parseDate(values[field] || '').day;
    const currentYear = values[`${field}_year`] || parseDate(values[field] || '').year;
    
    // Update only the specific part that changed
    let newDate = {
      month: type === 'month' ? value : currentMonth,
      day: type === 'day' ? value : currentDay,
      year: type === 'year' ? value : currentYear
    };
    
    // If month or year changed, validate the day
    if (type === 'month' || type === 'year') {
      const maxDays = getDaysInMonth(newDate.month, newDate.year);
      const currentDayNum = parseInt(newDate.day);
      
      // If current selected day exceeds the max days for the new month/year, reset day
      if (newDate.day && currentDayNum > maxDays) {
        newDate.day = '';
      }
    }
    
    // Create the new date string if we have all components, or empty string if not
    let formattedDate = '';
    if (newDate.month && newDate.day && newDate.year) {
      formattedDate = formatDate(newDate.month, newDate.day, newDate.year);
    }
    
    onChange && onChange({
      ...values,
      [field]: formattedDate,
      [`${field}_month`]: newDate.month,
      [`${field}_day`]: newDate.day,
      [`${field}_year`]: newDate.year
    });
  };

  // Handler to update wizard state for all fields
  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    onChange && onChange({
      ...values,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  // Handler for case dropdown - allows switching to input when "Others" is selected
  const handleCaseChange = (e) => {
    const value = e.target.value;
    onChange && onChange({
      ...values,
      case: value,
      isOtherCase: value === 'Others'
    });
  };

  // Handler for manual case input when "Others" is selected
  const handleOtherCaseInput = (e) => {
    onChange && onChange({
      ...values,
      case: e.target.value
    });
  };

  // Fetch regions on component mount
  React.useEffect(() => {
    fetch('https://psgc.gitlab.io/api/regions/')
      .then(res => res.json())
      .then(data => {
        setRegions(data || []);
      })
      .catch(err => console.error('Error fetching regions:', err));

    // Fetch countries
    fetch('https://restcountries.com/v3.1/all')
      .then(res => res.json())
      .then(data => {
        const sortedCountries = (data || [])
          .map(country => country.name.common)
          .sort();
        setCountries(sortedCountries);
      })
      .catch(err => console.error('Error fetching countries:', err));
  }, []);

  // Fetch provinces when region changes
  const handleRegionChange = (e) => {
    const regionCode = e.target.value;
    const regionName = regions.find(r => r.code === regionCode)?.name || '';
    
    setSelectedRegionCode(regionCode);
    setSelectedProvinceCode('');
    setProvinces([]);
    setMunicipalities([]);
    
    onChange && onChange({
      ...values,
      region: regionName,
      province: '',
      municipality: ''
    });

    if (regionCode) {
      // NCR (National Capital Region) has no provinces, fetch cities directly
      if (regionCode === '130000000') {
        fetch(`https://psgc.gitlab.io/api/regions/${regionCode}/cities-municipalities/`)
          .then(res => res.json())
          .then(data => {
            setMunicipalities(data || []);
            // Set province as "Metro Manila" for NCR
            onChange && onChange({
              ...values,
              region: regionName,
              province: 'Metro Manila',
              municipality: ''
            });
          })
          .catch(err => console.error('Error fetching NCR cities:', err));
      } else {
        fetch(`https://psgc.gitlab.io/api/regions/${regionCode}/provinces/`)
          .then(res => res.json())
          .then(data => {
            setProvinces(data || []);
          })
          .catch(err => console.error('Error fetching provinces:', err));
      }
    }
  };

  // Fetch municipalities when province changes
  const handleProvinceChange = (e) => {
    const provinceCode = e.target.value;
    const provinceName = provinces.find(p => p.code === provinceCode)?.name || '';
    
    setSelectedProvinceCode(provinceCode);
    setMunicipalities([]);
    
    onChange && onChange({
      ...values,
      province: provinceName,
      municipality: ''
    });

    if (provinceCode) {
      fetch(`https://psgc.gitlab.io/api/provinces/${provinceCode}/cities-municipalities/`)
        .then(res => res.json())
        .then(data => {
          setMunicipalities(data || []);
        })
        .catch(err => console.error('Error fetching municipalities:', err));
    }
  };

  // Handle municipality change
  const handleMunicipalityChange = (e) => {
    const municipalityName = municipalities.find(m => m.code === e.target.value)?.name || '';
    
    onChange && onChange({
      ...values,
      municipality: municipalityName
    });
  };

  // Handle country change
  const handleCountryChange = (e) => {
    onChange && onChange({
      ...values,
      country: e.target.value
    });
  };

  // Image upload state and handler
  const [photoPreview, setPhotoPreview] = React.useState(null);
  const [showCamera, setShowCamera] = React.useState(false);
  const [stream, setStream] = React.useState(null);
  const videoRef = React.useRef(null);
  const canvasRef = React.useRef(null);

  // Active section state (1 = Personal Info, 2 = Commitment Info, 3 = Case & Contact Info)
  const [activeSection, setActiveSection] = React.useState(1);

  // Update photo preview when photo data changes (for edit mode and clear form)
  React.useEffect(() => {
    const photoData = values.photoUrl || values.photo_of_pdl || values.photoFile;
    if (photoData) {
      // If it's a file path from database, construct the full URL
      if (typeof photoData === 'string' && photoData.startsWith('pdl_photos/')) {
        setPhotoPreview(`http://localhost:8000/api/storage/${photoData}`);
      } 
      // If it's already a data URL or full URL, use as is
      else if (typeof photoData === 'string') {
        setPhotoPreview(photoData);
      }
      // If it's a File object, convert to data URL
      else if (photoData instanceof File) {
        const reader = new FileReader();
        reader.onloadend = () => setPhotoPreview(reader.result);
        reader.readAsDataURL(photoData);
      }
    } else {
      // Reset photo preview when photo is cleared
      setPhotoPreview(null);
    }
  }, [values.photoUrl, values.photo_of_pdl, values.photoFile]);

  const handlePhotoChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
        onChange && onChange({
          ...values,
          photoUrl: reader.result,
          photo_of_pdl: reader.result,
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
          photo_of_pdl: reader.result,
          photoFile: file
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  // Camera functionality
  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' } 
      });
      setStream(mediaStream);
      setShowCamera(true);
      
      // Wait for video element to be ready
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      }, 100);
    } catch (err) {
      console.error('Error accessing camera:', err);
      alert('Unable to access camera. Please make sure you have granted camera permissions.');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const context = canvas.getContext('2d');
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      canvas.toBlob((blob) => {
        const file = new File([blob], 'camera-photo.jpg', { type: 'image/jpeg' });
        const dataUrl = canvas.toDataURL('image/jpeg');
        
        setPhotoPreview(dataUrl);
        onChange && onChange({
          ...values,
          photoUrl: dataUrl,
          photo_of_pdl: dataUrl,
          photoFile: file
        });
        
        stopCamera();
      }, 'image/jpeg', 0.95);
    }
  };

  // Cleanup camera on unmount
  React.useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  return (
    <div className={`${styles['hr-wizard-container']} ${isDarkMode ? styles['dark-mode'] : ''}`}>
      {/* Two Column Layout */}
      <div className={styles.twoColumnLayout}>
          {/* Left Column - Form Fields */}
          <div className={styles.leftColumn}>

            {/* Personal Information Section with Photo */}
            {activeSection === 1 && (
            <div className={styles.compactSection}>
              <div className={styles.sectionTitleCompact}>
                <div className={styles.personIcon}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                Personal Information
                <div className={styles.navigationButtons}>
                  <button 
                    className={styles.toggleButton}
                    onClick={() => setActiveSection(2)}
                    type="button"
                  >
                    Next
                  </button>
                </div>
              </div>
              <div className={styles.personalInfoWithPhoto}>
                {/* Photo Section */}
                <div className={styles.photoSectionSide}>
                  <div
                    className={styles.photoUploadAreaSmall}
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
                        <div className={styles.photoText}>Click buttons below</div>
                      </div>
                    )}
                    <input
                      id="photo-upload-input"
                      type="file"
                      accept="image/*"
                      className={styles.photoUploadInput}
                      onChange={handlePhotoChange}
                    />
                  </div>
                  
                  {/* Photo Action Buttons */}
                  <div className={styles.photoActionButtons}>
                    <button
                      type="button"
                      className={styles.photoUploadBtn}
                      onClick={() => document.getElementById('photo-upload-input').click()}
                    >
                      <span className={styles.btnIcon}>📁</span>
                      Upload
                    </button>
                    <button
                      type="button"
                      className={styles.photoCameraBtn}
                      onClick={startCamera}
                    >
                      <span className={styles.btnIcon}>📷</span>
                      Camera
                    </button>
                  </div>
                </div>
                
                {/* Form Fields */}
                <div className={styles.compactFormGrid}>
                {/* First Row - Name Fields */}
                <div className={styles.nameRow}>
                  <div className={styles.inputGroup}>
                    <label className={styles.compactLabel}>Surname</label>
                    <input type="text" name="surname" value={values.surname || ''} onChange={handleChange} className={styles.compactInput} />
                  </div>
                  <div className={styles.inputGroup}>
                    <label className={styles.compactLabel}>First Name</label>
                    <input type="text" name="firstName" value={values.firstName || ''} onChange={handleChange} className={styles.compactInput} />
                  </div>
                  <div className={styles.inputGroup}>
                    <label className={styles.compactLabel}>Middle Name</label>
                    <input type="text" name="middleName" value={values.middleName || ''} onChange={handleChange} className={styles.compactInput} />
                  </div>
                  <div className={styles.inputGroup}>
                    <label className={styles.compactLabel}>AKA (Also Known As)</label>
                    <input type="text" name="aka" value={values.aka || ''} onChange={handleChange} className={styles.compactInput} placeholder="Also Known As" />
                  </div>
                </div>
                
                {/* Second Row - 4 columns */}
                <div className={styles.nameRow}>
                  <div className={styles.inputGroup}>
                    <label className={styles.compactLabel}>Sex</label>
                    <select name="sex" value={values.sex || ''} onChange={handleChange} className={styles.compactInput}>
                      <option value="">Select Sex</option>
                      <option value="M">Male</option>
                      <option value="F">Female</option>
                    </select>
                  </div>
                  <div className={styles.inputGroup}>
                    <label className={styles.compactLabel}>Civil Status</label>
                    <select name="civilStatus" value={values.civilStatus || ''} onChange={handleChange} className={styles.compactInput}>
                      <option value="">Select Civil Status</option>
                      <option value="Single">Single</option>
                      <option value="Married">Married</option>
                      <option value="Widowed">Widowed</option>
                      <option value="Separated">Separated</option>
                      <option value="Divorced">Divorced</option>
                      <option value="Live-in">Live-in</option>
                    </select>
                  </div>
                  <div className={styles.inputGroup}>
                    <label className={styles.compactLabel}>Date of Birth</label>
                    <div className={styles.compactDateContainer}>
                      <select 
                        value={values.dateOfBirth_month || parseDate(values.dateOfBirth || '').month} 
                        onChange={(e) => handleDateChange('dateOfBirth', 'month', e.target.value)}
                        className={styles.compactDateSelect}
                      >
                        <option value="">Month</option>
                        {months.slice(1).map(month => (
                          <option key={month.value} value={month.value}>{month.label}</option>
                        ))}
                      </select>
                      <select 
                        value={values.dateOfBirth_day || parseDate(values.dateOfBirth || '').day} 
                        onChange={(e) => handleDateChange('dateOfBirth', 'day', e.target.value)}
                        className={styles.compactDateSelect}
                      >
                        <option value="">Day</option>
                        {Array.from({ length: getDaysInMonth(values.dateOfBirth_month || parseDate(values.dateOfBirth || '').month, values.dateOfBirth_year || parseDate(values.dateOfBirth || '').year) }, (_, i) => (
                          <option key={i + 1} value={String(i + 1).padStart(2, '0')}>{i + 1}</option>
                        ))}
                      </select>
                      <select 
                        value={values.dateOfBirth_year || parseDate(values.dateOfBirth || '').year} 
                        onChange={(e) => handleDateChange('dateOfBirth', 'year', e.target.value)}
                        className={styles.compactDateSelect}
                      >
                        <option value="">Year</option>
                        {Array.from({ length: 100 }, (_, i) => {
                          const year = new Date().getFullYear() - i;
                          return <option key={year} value={year}>{year}</option>;
                        })}
                      </select>
                    </div>
                  </div>
                  <div className={styles.inputGroup}>
                    <label className={styles.compactLabel}>Educational Attainment</label>
                    <select name="educationalAttainment" value={values.educationalAttainment || ''} onChange={handleChange} className={styles.compactInput}>
                      <option value="">Select Educational Attainment</option>
                      <option value="No Formal Education">No Formal Education</option>
                      <option value="Elementary Undergraduate">Elementary Undergraduate</option>
                      <option value="Elementary Graduate">Elementary Graduate</option>
                      <option value="High School Undergraduate">High School Undergraduate</option>
                      <option value="High School Graduate">High School Graduate</option>
                      <option value="Senior High School Undergraduate">Senior High School Undergraduate</option>
                      <option value="Senior High School Graduate">Senior High School Graduate</option>
                      <option value="Vocational/Technical Course">Vocational/Technical Course</option>
                      <option value="College Undergraduate">College Undergraduate</option>
                      <option value="College Graduate">College Graduate</option>
                      <option value="Post Graduate (Masters)">Post Graduate (Masters)</option>
                      <option value="Post Graduate (Doctorate)">Post Graduate (Doctorate)</option>
                    </select>
                  </div>
                </div>
                
                {/* Third Row - Address fields in 4 columns */}
                <div className={styles.nameRow}>
                  <div className={styles.inputGroup}>
                    <label className={styles.compactLabel}>Country</label>
                    <select 
                      name="country" 
                      value={values.country || ''} 
                      onChange={handleCountryChange} 
                      className={styles.compactInput}
                    >
                      <option value="">Select Country</option>
                      {countries.map((country, index) => (
                        <option key={index} value={country}>
                          {country}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className={styles.inputGroup}>
                    <label className={styles.compactLabel}>Region</label>
                    <select 
                      name="region" 
                      value={selectedRegionCode} 
                      onChange={handleRegionChange} 
                      className={styles.compactInput}
                    >
                      <option value="">Select Region</option>
                      {regions.map(region => (
                        <option key={region.code} value={region.code}>
                          {region.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className={styles.inputGroup}>
                    <label className={styles.compactLabel}>Province</label>
                    {selectedRegionCode === '130000000' ? (
                      <input 
                        type="text" 
                        name="province" 
                        value="Metro Manila" 
                        className={styles.compactInput}
                        disabled
                        readOnly
                      />
                    ) : (
                      <select 
                        name="province" 
                        value={selectedProvinceCode} 
                        onChange={handleProvinceChange} 
                        className={styles.compactInput}
                        disabled={!selectedRegionCode}
                      >
                        <option value="">Select Province</option>
                        {provinces.map(province => (
                          <option key={province.code} value={province.code}>
                            {province.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  <div className={styles.inputGroup}>
                    <label className={styles.compactLabel}>Municipality/City</label>
                    <select 
                      name="municipality" 
                      value={municipalities.find(m => m.name === values.municipality)?.code || ''} 
                      onChange={handleMunicipalityChange} 
                      className={styles.compactInput}
                      disabled={selectedRegionCode === '130000000' ? !municipalities.length : !selectedProvinceCode}
                    >
                      <option value="">Select Municipality/City</option>
                      {municipalities.map(municipality => (
                        <option key={municipality.code} value={municipality.code}>
                          {municipality.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              </div>
            </div>
            )}

            {/* Commitment Information + Case & Contact together */}
            {activeSection === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className={styles.compactSection}>
                <div className={styles.sectionTitleCompact}>
                  <div className={styles.calendarIcon}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  Commitment Information
                  <div className={styles.navigationButtons}>
                    <button 
                      className={styles.backButton}
                      onClick={() => setActiveSection(1)}
                      type="button"
                    >
                      Back
                    </button>
                  </div>
                </div>
                <div className={styles.compactFormGrid}>
                  {/* First Row - All commitment fields in 4 columns */}
                  <div className={styles.nameRow}>
                    <div className={styles.inputGroup}>
                      <label className={styles.compactLabel}>Date of Commitment</label>
                      <div className={styles.compactDateContainer}>
                        <select 
                          value={values.dateOfCommitment_month || parseDate(values.dateOfCommitment || '').month} 
                          onChange={(e) => handleDateChange('dateOfCommitment', 'month', e.target.value)}
                          className={styles.compactDateSelect}
                        >
                          <option value="">Month</option>
                          {months.slice(1).map(month => (
                            <option key={month.value} value={month.value}>{month.label}</option>
                          ))}
                        </select>
                        <select 
                          value={values.dateOfCommitment_day || parseDate(values.dateOfCommitment || '').day} 
                          onChange={(e) => handleDateChange('dateOfCommitment', 'day', e.target.value)}
                          className={styles.compactDateSelect}
                        >
                          <option value="">Day</option>
                          {Array.from({ length: getDaysInMonth(values.dateOfCommitment_month || parseDate(values.dateOfCommitment || '').month, values.dateOfCommitment_year || parseDate(values.dateOfCommitment || '').year) }, (_, i) => (
                            <option key={i + 1} value={String(i + 1).padStart(2, '0')}>{i + 1}</option>
                          ))}
                        </select>
                        <select 
                          value={values.dateOfCommitment_year || parseDate(values.dateOfCommitment || '').year} 
                          onChange={(e) => handleDateChange('dateOfCommitment', 'year', e.target.value)}
                          className={styles.compactDateSelect}
                        >
                          <option value="">Year</option>
                          {Array.from({ length: 50 }, (_, i) => {
                            const year = new Date().getFullYear() - i;
                            return <option key={year} value={year}>{year}</option>;
                          })}
                        </select>
                      </div>
                    </div>
                    <div className={styles.inputGroup}>
                      <label className={styles.compactLabel}>Name of Jail</label>
                      <input type="text" name="nameOfJail" value={values.nameOfJail || 'Santa Cruz District Jail'} onChange={handleChange} className={styles.compactInput} />
                    </div>
                    <div className={styles.inputGroup}>
                      <label className={styles.compactLabel}>Origin Lock-up</label>
                      <input type="text" name="originLockup" value={values.originLockup || 'Santa Cruz MPS'} onChange={handleChange} className={styles.compactInput} />
                    </div>
                    <div className={styles.inputGroup}>
                      <label className={styles.compactLabel}>PhilHealth No.</label>
                      <input type="text" name="philHealthNo" value={values.philHealthNo || ''} onChange={handleChange} className={styles.compactInput} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Case & Contact under Commitment */}
              <div className={styles.compactSection}>
                <div className={styles.sectionTitleCompact}>
                  <div className={styles.contactIcon}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  Case & Contact Information
                </div>
                <div className={styles.compactFormGrid}>
                  {/* First Row - Case and contact person info in 4 columns */}
                  <div className={styles.nameRow}>
                    <div className={styles.inputGroup}>
                      <label className={styles.compactLabel}>Case</label>
                      {values.isOtherCase ? (
                        <div style={{ position: 'relative', width: '100%' }}>
                          <input 
                            type="text" 
                            name="case" 
                            value={values.case === 'Others' ? '' : values.case || ''} 
                            onChange={handleOtherCaseInput} 
                            className={styles.compactInput} 
                            placeholder="Type case/offense manually"
                            autoFocus
                            style={{ paddingRight: '2.5rem', width: '100%' }}
                          />
                          <button
                            type="button"
                            onClick={() => onChange && onChange({ ...values, case: '', isOtherCase: false })}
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
                          name="case" 
                          value={values.case || ''} 
                          onChange={handleCaseChange} 
                          className={styles.compactInput}
                          style={{ width: '100%', maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis' }}
                        >
                          <option value="">Select Case/Offense</option>
                          {philippineCriminalCases.map((caseOption, index) => (
                            <option key={index} value={caseOption}>
                              {caseOption}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                    <div className={styles.inputGroup}>
                      <label className={styles.compactLabel}>Case No.</label>
                      <input type="text" name="caseNo" value={values.caseNo || ''} onChange={handleChange} className={styles.compactInput} placeholder="e.g., 2024-001" />
                    </div>
                    <div className={styles.inputGroup}>
                      <label className={styles.compactLabel}>Name of Contact Person</label>
                      <input type="text" name="contactPerson" value={values.contactPerson || ''} onChange={handleChange} className={styles.compactInput} />
                    </div>
                    <div className={styles.inputGroup}>
                      <label className={styles.compactLabel}>Relationship</label>
                      <select name="relationship" value={values.relationship || ''} onChange={handleChange} className={styles.compactInput}>
                        <option value="">Select Relationship</option>
                        <option value="Spouse">Spouse</option>
                        <option value="Wife">Wife</option>
                        <option value="Husband">Husband</option>
                        <option value="Mother">Mother</option>
                        <option value="Father">Father</option>
                        <option value="Son">Son</option>
                        <option value="Daughter">Daughter</option>
                        <option value="Brother">Brother</option>
                        <option value="Sister">Sister</option>
                        <option value="Grandmother">Grandmother</option>
                        <option value="Grandfather">Grandfather</option>
                        <option value="Aunt">Aunt</option>
                        <option value="Uncle">Uncle</option>
                        <option value="Cousin">Cousin</option>
                        <option value="Nephew">Nephew</option>
                        <option value="Niece">Niece</option>
                        <option value="Partner">Partner</option>
                        <option value="Friend">Friend</option>
                        <option value="Lawyer">Lawyer</option>
                        <option value="Guardian">Guardian</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  {/* Second Row - Address and phone in 2 columns */}
                  <div className={styles.twoColumnRow}>
                    <div className={styles.inputGroup}>
                      <label className={styles.compactLabel}>Address of Contact Person</label>
                      <input type="text" name="contactAddress" value={values.contactAddress || ''} onChange={handleChange} className={styles.compactInput} />
                    </div>
                    <div className={styles.inputGroup}>
                      <label className={styles.compactLabel}>Phone / Email</label>
                      <input type="text" name="contactPhone" value={values.contactPhone || ''} onChange={handleChange} className={styles.compactInput} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
            )}
          </div>

          {/* Right Column - Empty for now or future use */}
          <div className={styles.rightColumn}>
          </div>
        </div>
        
        {/* Camera Modal - Rendered using React Portal to bypass container constraints */}
        {showCamera && ReactDOM.createPortal(
          <div className={styles.cameraModal}>
            <div className={styles.cameraModalContent}>
              <div className={styles.cameraModalHeader}>
                <h3 className={styles.cameraModalTitle}>Capture Photo</h3>
                <button 
                  type="button"
                  className={styles.cameraModalClose}
                  onClick={stopCamera}
                >
                  ×
                </button>
              </div>
              <div className={styles.cameraVideoContainer}>
                <video 
                  ref={videoRef}
                  className={styles.cameraVideo}
                  autoPlay 
                  playsInline
                ></video>
                <canvas 
                  ref={canvasRef}
                  style={{ display: 'none' }}
                ></canvas>
              </div>
              <div className={styles.cameraModalButtons}>
                <button
                  type="button"
                  className={styles.cameraCaptureBtn}
                  onClick={capturePhoto}
                >
                  📸 Capture
                </button>
                <button
                  type="button"
                  className={styles.cameraCancelBtn}
                  onClick={stopCamera}
                >
                  ✖ Cancel
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export default HRInfo;