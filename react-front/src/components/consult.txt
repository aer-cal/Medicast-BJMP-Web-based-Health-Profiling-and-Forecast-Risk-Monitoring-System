import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '../css-isolated/health_consultation.module.css';

function HealthConsultation() {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = React.useState(new Date());
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);
  
  const [consultationEntries, setConsultationEntries] = useState([
    {
      id: 1,
      no: '',
      dateTime: new Date().toISOString().slice(0, 16),
      patientSurname: '',
      patientFirstName: '',
      patientMiddleName: '',
      age: '',
      cellDorm: '',
      chiefComplaint: '',
      workingImpression: '',
      medications: [
        {
          medicationName: '',
          dosage: '',
          qty: '',
          patientSignature: ''
        }
      ],
      diagnostics: '',
      referral: '',
      nodMdInitials: ''
    }
  ]);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleLogout = () => {
    navigate('/login');
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDropdownOpen && !event.target.closest('.profile-section')) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const addNewEntry = () => {
    const newEntry = {
      id: consultationEntries.length + 1,
      no: '',
      dateTime: new Date().toISOString().slice(0, 16),
      patientSurname: '',
      patientFirstName: '',
      patientMiddleName: '',
      age: '',
      cellDorm: '',
      chiefComplaint: '',
      workingImpression: '',
      medications: [
        {
          medicationName: '',
          dosage: '',
          qty: '',
          patientSignature: ''
        }
      ],
      diagnostics: '',
      referral: '',
      nodMdInitials: ''
    };
    setConsultationEntries([...consultationEntries, newEntry]);
  };

  const addMedication = (entryId) => {
    setConsultationEntries(consultationEntries.map(entry => {
      if (entry.id === entryId) {
        // Ensure we always have at least one medication entry
        const currentMedications = entry.medications.length > 0 ? entry.medications : [{
          medicationName: '',
          dosage: '',
          qty: '',
          patientSignature: ''
        }];
        
        return {
          ...entry, 
          medications: [...currentMedications, {
            medicationName: '',
            dosage: '',
            qty: '',
            patientSignature: ''
          }]
        };
      }
      return entry;
    }));
  };

  const handleInputChange = (entryId, field, value, medicationIndex = null) => {
    setConsultationEntries(consultationEntries.map(entry => {
      if (entry.id === entryId) {
        if (medicationIndex !== null) {
          // Ensure medications array exists and has enough entries
          let updatedMedications = [...entry.medications];
          
          // If the medications array doesn't have enough entries, add empty ones
          while (updatedMedications.length <= medicationIndex) {
            updatedMedications.push({
              medicationName: '',
              dosage: '',
              qty: '',
              patientSignature: ''
            });
          }
          
          updatedMedications[medicationIndex][field] = value;
          return { ...entry, medications: updatedMedications };
        } else {
          return { ...entry, [field]: value };
        }
      }
      return entry;
    }));
  };

  const clearForm = () => {
    setConsultationEntries([
      {
        id: 1,
        no: '',
        dateTime: new Date().toISOString().slice(0, 16),
        patientSurname: '',
        patientFirstName: '',
        patientMiddleName: '',
        age: '',
        cellDorm: '',
        chiefComplaint: '',
        workingImpression: '',
        medications: [
          {
            medicationName: '',
            dosage: '',
            qty: '',
            patientSignature: ''
          }
        ],
        diagnostics: '',
        referral: '',
        nodMdInitials: ''
      }
    ]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Health Consultation Data:', consultationEntries);
    alert('Health consultation record saved successfully!');
  };

  return (
    <div className={styles['health-consultation-container']}>
      {/* System Header */}
      <header className={styles['system-header']}>
        <div className={styles['header-left']}>
          <div className={styles['system-logo']}>
            <img src="/BJMPRO-CAR.png" alt="BJMP CAR Logo" className={styles['system-logo-img']} />
            <div className={styles['system-title']}>
              <h1>BJMP Management System123</h1>
              <p>Bureau of Jail Management and Penology</p>
            </div>
          </div>
        </div>
        <div className={styles['header-right']}>
          <div className={styles['system-info']}>
            <div className={styles['system-time']}>{currentTime.toLocaleTimeString()}</div>
            <div className={styles['system-user']}>Administrator</div>
          </div>
          <button className={styles['dashboard-btn']} onClick={() => navigate('/')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 13H11V3H3V13ZM3 21H11V15H3V21ZM13 21H21V11H13V21ZM13 3V9H21V3H13Z" fill="currentColor"/>
            </svg>
            Dashboard
          </button>
          <div className={styles['profile-section']}>
            <div className={styles['profile-icon']} onClick={toggleDropdown}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="currentColor"/>
                <path d="M12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16 14 12 14Z" fill="currentColor"/>
              </svg>
            </div>
            {isDropdownOpen && (
              <div className={styles['profile-dropdown']}>
                <div className={styles['dropdown-header']}>
                  <div className={styles['user-info']}>
                    <div className={styles['user-name']}>Administrator</div>
                    <div className={styles['user-role']}>System Admin</div>
                  </div>
                </div>
                <div className={styles['dropdown-divider']}></div>
                <button className={styles['dropdown-item']} onClick={handleLogout}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline points="16,17 21,12 16,7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className={styles['consultation-form-container']}>
        <div className={styles['consultation-header']}>
          <div className={styles['consultation-header-content']}>
            <div className={styles['consultation-title']}>
              <h1>BJMP Health Consultation Logbook</h1>
              <p>Medical consultation and assessment record</p>
            </div>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className={styles['consultation-form']}>
          <div className={styles['logbook-table']}>
            <table className={styles['consultation-table']}>
              <thead>
                <tr>
                  <th rowSpan="2">No.</th>
                  <th rowSpan="2">Date / Time</th>
                  <th rowSpan="2">Name of Patient<br/><small>(Surname, First name, Middle Name)</small></th>
                  <th rowSpan="2">Age</th>
                  <th rowSpan="2">Cell/<br/>Dorm</th>
                  <th rowSpan="2">Chief Complaint<br/><small>(Symptoms based)</small></th>
                  <th rowSpan="2">Working Impression/<br/>Diagnosis</th>
                  <th colSpan="4">MANAGEMENT</th>
                  <th rowSpan="2">Diagnostics</th>
                  <th rowSpan="2">Referral</th>
                  <th rowSpan="2">NOD/MD<br/><small>(Initials)</small></th>
                </tr>
                <tr>
                  <th colSpan="4">Medications</th>
                </tr>
                <tr>
                  <th></th>
                  <th></th>
                  <th></th>
                  <th></th>
                  <th></th>
                  <th></th>
                  <th></th>
                  <th>Name of Medication<br/><small>(Generic)</small></th>
                  <th>Dosage</th>
                  <th>Qty</th>
                  <th>Patient's Signature</th>
                  <th></th>
                  <th></th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {consultationEntries.map((entry, entryIndex) => {
                  const medicationRows = Math.max(1, entry.medications.length);
                  return (
                    <React.Fragment key={entry.id}>
                      <tr className={styles['main-entry-row']}>
                        <td rowSpan={medicationRows}>
                          <input
                            type="text"
                            value={entry.no}
                            onChange={(e) => handleInputChange(entry.id, 'no', e.target.value)}
                            placeholder="#"
                            className={`${styles['table-input']} ${styles['small']}`}
                          />
                        </td>
                        <td rowSpan={medicationRows}>
                          <input
                            type="datetime-local"
                            value={entry.dateTime}
                            onChange={(e) => handleInputChange(entry.id, 'dateTime', e.target.value)}
                            className={`${styles['table-input']} ${styles['datetime']}`}
                          />
                        </td>
                        <td rowSpan={medicationRows}>
                          <div className={styles['patient-name-inputs']}>
                            <input
                              type="text"
                              value={entry.patientSurname}
                              onChange={(e) => handleInputChange(entry.id, 'patientSurname', e.target.value)}
                              placeholder="Surname"
                              className={`${styles['table-input']} ${styles['name-input']}`}
                            />
                            <input
                              type="text"
                              value={entry.patientFirstName}
                              onChange={(e) => handleInputChange(entry.id, 'patientFirstName', e.target.value)}
                              placeholder="First Name"
                              className={`${styles['table-input']} ${styles['name-input']}`}
                            />
                            <input
                              type="text"
                              value={entry.patientMiddleName}
                              onChange={(e) => handleInputChange(entry.id, 'patientMiddleName', e.target.value)}
                              placeholder="Middle Name"
                              className={`${styles['table-input']} ${styles['name-input']}`}
                            />
                          </div>
                        </td>
                        <td rowSpan={medicationRows}>
                          <input
                            type="number"
                            value={entry.age}
                            onChange={(e) => handleInputChange(entry.id, 'age', e.target.value)}
                            placeholder="Age"
                            className={`${styles['table-input']} ${styles['small']}`}
                            min="1"
                            max="120"
                          />
                        </td>
                        <td rowSpan={medicationRows}>
                          <input
                            type="text"
                            value={entry.cellDorm}
                            onChange={(e) => handleInputChange(entry.id, 'cellDorm', e.target.value)}
                            placeholder="Cell/Dorm"
                            className={`${styles['table-input']} ${styles['small']}`}
                          />
                        </td>
                        <td rowSpan={medicationRows}>
                          <textarea
                            value={entry.chiefComplaint}
                            onChange={(e) => handleInputChange(entry.id, 'chiefComplaint', e.target.value)}
                            placeholder="Chief complaint/symptoms"
                            className={styles['table-textarea']}
                            rows="3"
                          />
                        </td>
                        <td rowSpan={medicationRows}>
                          <textarea
                            value={entry.workingImpression}
                            onChange={(e) => handleInputChange(entry.id, 'workingImpression', e.target.value)}
                            placeholder="Working impression/diagnosis"
                            className={styles['table-textarea']}
                            rows="3"
                          />
                        </td>
                        {/* First medication or empty medication row */}
                        <td>
                          <input
                            type="text"
                            value={entry.medications[0]?.medicationName || ''}
                            onChange={(e) => handleInputChange(entry.id, 'medicationName', e.target.value, 0)}
                            placeholder="Medication name"
                            className={styles['table-input']}
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            value={entry.medications[0]?.dosage || ''}
                            onChange={(e) => handleInputChange(entry.id, 'dosage', e.target.value, 0)}
                            placeholder="Dosage"
                            className={`${styles['table-input']} ${styles['small']}`}
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            value={entry.medications[0]?.qty || ''}
                            onChange={(e) => handleInputChange(entry.id, 'qty', e.target.value, 0)}
                            placeholder="Qty"
                            className={`${styles['table-input']} ${styles['small']}`}
                          />
                        </td>
                        <td>
                          <div className={styles['signature-with-add']}>
                            <input
                              type="text"
                              value={entry.medications[0]?.patientSignature || ''}
                              onChange={(e) => handleInputChange(entry.id, 'patientSignature', e.target.value, 0)}
                              placeholder="Signature"
                              className={`${styles['table-input']} ${styles['signature-input']}`}
                            />
                            <button
                              type="button"
                              onClick={() => addMedication(entry.id)}
                              className={styles['add-medication-btn']}
                              title="Add another medication"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td rowSpan={medicationRows}>
                          <textarea
                            value={entry.diagnostics}
                            onChange={(e) => handleInputChange(entry.id, 'diagnostics', e.target.value)}
                            placeholder="Diagnostics"
                            className={styles['table-textarea']}
                            rows="2"
                          />
                        </td>
                        <td rowSpan={medicationRows}>
                          <textarea
                            value={entry.referral}
                            onChange={(e) => handleInputChange(entry.id, 'referral', e.target.value)}
                            placeholder="Referral"
                            className={styles['table-textarea']}
                            rows="2"
                          />
                        </td>
                        <td rowSpan={medicationRows}>
                          <input
                            type="text"
                            value={entry.nodMdInitials}
                            onChange={(e) => handleInputChange(entry.id, 'nodMdInitials', e.target.value)}
                            placeholder="Initials"
                            className={`${styles['table-input']} ${styles['small']}`}
                            maxLength="5"
                            style={{textAlign: 'center', textTransform: 'uppercase'}}
                          />
                        </td>
                      </tr>
                      {/* Additional medication rows */}
                      {entry.medications.slice(1).map((medication, medIndex) => (
                        <tr key={`${entry.id}-med-${medIndex + 1}`} className={styles['medication-row']}>
                          <td>
                            <input
                              type="text"
                              value={medication.medicationName}
                              onChange={(e) => handleInputChange(entry.id, 'medicationName', e.target.value, medIndex + 1)}
                              placeholder="Medication name"
                              className={styles['table-input']}
                            />
                          </td>
                          <td>
                            <input
                              type="text"
                              value={medication.dosage}
                              onChange={(e) => handleInputChange(entry.id, 'dosage', e.target.value, medIndex + 1)}
                              placeholder="Dosage"
                              className={`${styles['table-input']} ${styles['small']}`}
                            />
                          </td>
                          <td>
                            <input
                              type="text"
                              value={medication.qty}
                              onChange={(e) => handleInputChange(entry.id, 'qty', e.target.value, medIndex + 1)}
                              placeholder="Qty"
                              className={`${styles['table-input']} ${styles['small']}`}
                            />
                          </td>
                          <td>
                            <input
                              type="text"
                              value={medication.patientSignature}
                              onChange={(e) => handleInputChange(entry.id, 'patientSignature', e.target.value, medIndex + 1)}
                              placeholder="Signature"
                              className={styles['table-input']}
                            />
                          </td>
                        </tr>
                      ))}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className={styles['form-actions']}>
            <button type="button" className={styles['btn-add']} onClick={() => addNewEntry()}>
              Add New Entry
            </button>
            <button type="button" className={styles['btn-secondary']} onClick={clearForm}>Clear Form</button>
            <button type="submit" className={styles['btn-primary']}>Save Consultation Log</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default HealthConsultation;