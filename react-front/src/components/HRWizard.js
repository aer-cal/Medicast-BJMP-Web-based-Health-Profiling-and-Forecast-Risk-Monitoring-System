import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PDLHealthRecord from './hr_info';
import InitialHealthAssessment from './hr_medical_history';
import PsychiatricHistory from './hr_psychiatric_history';
import DrugsHistory from './hr_drugs_history';
import PhysicalExamination from './hr_physical_examination';
import TBScreening from './hr_tb_screening';
import TBConclusion from './hr_tb_conclusion';
import '../css/hr_wizard.css';

const formSteps = [
  { key: 'basic', label: 'PDL Information', component: PDLHealthRecord },
  { key: 'assessment', label: 'Medical History', component: InitialHealthAssessment },
  { key: 'psychiatric', label: 'Psychiatric History', component: PsychiatricHistory },
  { key: 'drugs', label: 'Substance Use History', component: DrugsHistory },
  { key: 'physical', label: 'Physical Exam', component: PhysicalExamination },
  { key: 'tb', label: 'TB Screening', component: TBScreening },
  { key: 'tb_conclusion', label: 'TB Conclusion', component: TBConclusion },
];

function HRWizard() {
  const [step, setStep] = useState(0);
  const [formState, setFormState] = useState({});
  const navigate = useNavigate();

  // Dark mode state
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('hr-theme');
    return savedTheme === 'dark';
  });
  
  // Animation state for toggle
  const [isToggling, setIsToggling] = useState(false);

  // Toggle dark mode with animation
  const toggleDarkMode = () => {
    setIsToggling(true);
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem('hr-theme', newMode ? 'dark' : 'light');
    
    // Remove animation class after animation completes
    setTimeout(() => {
      setIsToggling(false);
    }, 600);
  };

  const CurrentForm = formSteps[step].component;
  const currentKey = formSteps[step].key;

  // Navigation handlers
  const handleNext = () => {
    if (step < formSteps.length - 1) setStep(step + 1);
  };

  // Data change handler
  const handleFormChange = (data) => {
    setFormState(prev => ({ ...prev, [currentKey]: data }));
  };

  const mapHrInfoFields = (data) => ({
    last_name: data.surname,
    first_name: data.firstName,
    middle_name: data.middleName,
    alias_nickname: data.aka,
    photo_of_pdl: data.photoUrl,
    sex: data.sex,
    age: data.age,
    civil_status: data.civilStatus,
    educ_attainment: data.educationalAttainment,
    date_of_birth: data.dateOfBirth,
    place_of_birth: [data.municipality, data.province, data.region, data.country].filter(Boolean).join(', '),
    date_of_commitment: data.dateOfCommitment,
    name_of_jail: data.nameOfJail,
    origin_lock_up: data.originLockup,
    philhealth_no: data.philHealthNo,
    case_: data.case,
    case_no: data.caseNo,
    name_of_contact_person: data.contactPerson,
    relationship: data.relationship,
    add_of_contact_person: data.contactAddress,
    phone_email: data.contactPhone,
    final_remarks: data.finalRemarks,
  });

  const handleFinalSubmit = async () => {
    try {
      // 1. Submit hr_info (PDL Information)
      console.log('Submitting PDL Info:', mapHrInfoFields(formState.basic));
      const hrInfoRes = await fetch('http://localhost:8000/api/hr-info', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        },
        mode: 'cors',
        body: JSON.stringify(mapHrInfoFields(formState.basic))
      });
      
      let jsonResponse;
      try {
        const responseData = await hrInfoRes.text();
        console.log('Response status:', hrInfoRes.status);
        console.log('Raw response data:', responseData);
        
        // Try to parse the response, log any issues
        try {
          jsonResponse = JSON.parse(responseData);
          console.log('Parsed response:', jsonResponse);
        } catch (parseError) {
          console.error('JSON Parse Error:', parseError);
          console.error('Response that failed to parse:', responseData);
          throw new Error(`Server response is not valid JSON: ${responseData.substr(0, 100)}...`);
        }
      } catch (fetchError) {
        console.error('Fetch Error:', fetchError);
        throw new Error(`Network error: ${fetchError.message}`);
      }
      
      if (!hrInfoRes.ok) {
        const errorMessage = jsonResponse.error || jsonResponse.message || 'Unknown error occurred';
        console.error('Failed to save PDL Information:', errorMessage);
        throw new Error('Failed to save PDL Information: ' + errorMessage);
      }
      
      const hrInfo = jsonResponse;
      const hr_info_id = hrInfo.id;

      // Helper function for making API calls
      const submitData = async (endpoint, data) => {
        const response = await fetch(`http://localhost:8000/api/${endpoint}`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
          },
          mode: 'cors',
          body: JSON.stringify({ ...data, hr_info_id })
        });
        
        if (!response.ok) {
          const text = await response.text();
          console.error(`Error submitting to ${endpoint}:`, text);
          throw new Error(`Failed to submit ${endpoint}: ${response.status} ${response.statusText}`);
        }
        return response.json();
      };

      // 2. Submit Medical History
      if (formState.assessment) {
        console.log('Submitting Medical History:', formState.assessment);
        try {
          const medicalHistoryResponse = await submitData('hr-a-medical-history', formState.assessment);
          console.log('Medical History Response:', medicalHistoryResponse);
        } catch (error) {
          console.error('Error submitting Medical History:', error);
          throw new Error('Failed to submit Medical History: ' + error.message);
        }
      }

      // 3. Submit Psychiatric History
      if (formState.psychiatric) {
        console.log('Submitting Psychiatric History:', formState.psychiatric);
        await submitData('hr-a-psychiatric-history', formState.psychiatric);
      }

      // 4. Submit Drugs History
      if (formState.drugs) {
        console.log('Submitting Drugs History:', formState.drugs);
        await submitData('hr-a-drugs-history', formState.drugs);
      }

      // 5. Submit Physical Exam
      if (formState.physical) {
        console.log('Submitting Physical Exam:', formState.physical);
        await submitData('hr-b-physical-examination', formState.physical);
      }

      // 6. Submit TB Screening
      if (formState.tb) {
        console.log('Submitting TB Screening:', formState.tb);
        await submitData('hr-c-tb-screening', formState.tb);
      }

      // 7. Submit TB Conclusion
      if (formState.tb_conclusion) {
        console.log('Submitting TB Conclusion:', formState.tb_conclusion);
        await submitData('hr-c-tb-conclusion', formState.tb_conclusion);
      }

      alert('All Health Record data submitted!');
      navigate('/');
    } catch (err) {
      alert('Error submitting Health Record: ' + err.message);
    }
  };

  return (
    <div className={`hr-wizard-container ${isDarkMode ? 'dark-mode' : 'light-mode'}`} style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Theme Toggle */}
      <div className="theme-toggle-container">
        <button className="theme-toggle" onClick={toggleDarkMode}>
          <span className={`toggle-slider ${isDarkMode ? 'dark' : 'light'} ${isToggling ? 'changing' : ''}`}>
            {isDarkMode ? '🌙' : '☀️'}
          </span>
        </button>
      </div>
      
      <div className="jbr-info-sidebar" style={{ display: 'flex', flexDirection: 'column', height: '100vh', justifyContent: 'space-between', zIndex: 1200, overflow: 'visible' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {formSteps.map((stepObj, idx) => (
            <button
              key={stepObj.key}
              className={`tab-button${step === idx ? ' active' : ''}`}
              onClick={() => setStep(idx)}
              style={{ marginBottom: idx !== formSteps.length - 1 ? 12 : 0 }}
            >
              {stepObj.label}
            </button>
          ))}
        </div>
      </div>
      <div style={{ flex: 1, padding: '40px 0 40px 0', minHeight: '100vh', paddingLeft: 280, position: 'relative' }}>
        {/* Fixed Back Button (like JBR) */}
        <button
          onClick={() => navigate('/')}
          className="back-button jbrwizard-back-btn"
          style={{
            position: 'fixed',
            top: 32,
            left: 300,
            zIndex: 1100,
            marginLeft: 0,
            marginTop: 0,
            boxShadow: '0 8px 25px rgba(61, 82, 160, 0.2)'
          }}
        >
          <span style={{ marginRight: 8, fontSize: 18 }}>←</span>Back
        </button>
  <div className="header-container">
          <div className="header-card">
            <h1 className="main-title">BUREAU OF JAIL MANAGEMENT AND PENOLOGY</h1>
            <div className="sub-title">PDL HEALTH RECORD</div>
          </div>
        </div>
  <div className="form-container">
          <CurrentForm
            values={formState[currentKey] || {}}
            onChange={handleFormChange}
            isDarkMode={isDarkMode}
          />
          <div className="hrwizard-nav-btns" style={{ marginTop: 32, display: 'flex', justifyContent: 'flex-end' }}>
            {step < formSteps.length - 1 ? (
              <button onClick={handleNext} className="next-button">Next</button>
            ) : (
              <button onClick={handleFinalSubmit} className="submit-button">Submit All</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HRWizard;