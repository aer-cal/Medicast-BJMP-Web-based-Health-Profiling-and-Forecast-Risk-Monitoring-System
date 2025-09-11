import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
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
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get edit mode data from navigation state
  const { mode, initialData } = location.state || {};
  const isEditMode = mode === 'edit';

  // Load step from localStorage or default to 0
  const [step, setStep] = useState(() => {
    if (isEditMode) return 0; // Always start from step 0 in edit mode
    const savedStep = localStorage.getItem('hr-current-step');
    return savedStep ? parseInt(savedStep, 10) : 0;
  });

  // Load form state from localStorage or default empty state
  const [formState, setFormState] = useState(() => {
    if (isEditMode) {
      // In edit mode, don't load from localStorage initially
      return {};
    }
    
    // Load from localStorage for new forms
    const savedFormState = localStorage.getItem('hr-form-state');
    if (savedFormState) {
      try {
        return JSON.parse(savedFormState);
      } catch (error) {
        console.error('Error parsing saved HR form state:', error);
      }
    }
    
    return {};
  });

  // Dark mode state
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const savedTheme = localStorage.getItem('hr-theme');
    return savedTheme === 'dark';
  });
  
  // Animation state for toggle
  const [isToggling, setIsToggling] = useState(false);
  
  // Validation modal state
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [missingFields, setMissingFields] = useState([]);
  
  // Success modal state
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [successTitle, setSuccessTitle] = useState('');

  // Clear form confirmation modal state
  const [clearFormModal, setClearFormModal] = useState({
    show: false
  });

  // Check if we have saved data on component mount (only for new forms)
  useEffect(() => {
    if (!isEditMode) {
      const savedFormState = localStorage.getItem('hr-form-state');
      if (savedFormState) {
        try {
          const parsedData = JSON.parse(savedFormState);
          // Check if there's any meaningful data in any section
          const hasData = Object.values(parsedData).some(section => {
            if (Array.isArray(section)) return section.length > 0;
            if (typeof section === 'object' && section !== null) {
              return Object.values(section).some(value => {
                if (Array.isArray(value)) return value.length > 0;
                return value && value.toString().trim() !== '';
              });
            }
            return false;
          });
          
          if (hasData) {
            // Show notification that data was restored
            setTimeout(() => {
              setSuccessTitle('Form Data Restored');
              setSuccessMessage('Your previously entered data has been restored from your last session.');
              setShowSuccessModal(true);
            }, 500);
          }
        } catch (error) {
          console.error('Error checking saved HR form state:', error);
        }
      }
    }
  }, [isEditMode]);

  // Initialize form state with data if in edit mode
  useEffect(() => {
    if (isEditMode && initialData) {
      console.log('Setting HR form state with edit data:', initialData);
      // Convert backend data to frontend format
      const convertedData = convertBackendToFrontend(initialData);
      setFormState(convertedData);
      // Clear localStorage for edit mode to prevent conflicts
      localStorage.removeItem('hr-form-state');
      localStorage.removeItem('hr-current-step');
    }
  }, [isEditMode, initialData]);

  // Function to convert backend data to frontend format
  const convertBackendToFrontend = (data) => {
    if (!data) return {};

    return {
      basic: {
        // Personal Information
        surname: data.last_name || '',
        firstName: data.first_name || '',
        middleName: data.middle_name || '',
        aka: data.alias_nickname || '',
        photoUrl: data.photo_of_pdl || '',
        sex: data.sex || '',
        age: data.age || '',
        civilStatus: data.civil_status || '',
        educationalAttainment: data.educ_attainment || '',
        dateOfBirth: data.date_of_birth || '',
        
        // Place of Birth - assuming it's stored as comma-separated string
        municipality: data.place_of_birth ? data.place_of_birth.split(', ')[0] || '' : '',
        province: data.place_of_birth ? data.place_of_birth.split(', ')[1] || '' : '',
        region: data.place_of_birth ? data.place_of_birth.split(', ')[2] || '' : '',
        country: data.place_of_birth ? data.place_of_birth.split(', ')[3] || '' : '',
        
        // Commitment Information
        dateOfCommitment: data.date_of_commitment || '',
        nameOfJail: data.name_of_jail || '',
        originLockup: data.origin_lock_up || '',
        philHealthNo: data.philhealth_no || '',
        
        // Case and Contact Information
        case: data.case_ || '',
        caseNo: data.case_no || '',
        contactPerson: data.name_of_contact_person || '',
        relationship: data.relationship || '',
        contactAddress: data.add_of_contact_person || '',
        contactPhone: data.phone_email || '',
        
        // Final Remarks
        finalRemarks: data.final_remarks || '',
      },
      // Medical History (hr_a_medical_history table)
      assessment: {
        presentHealthCondition: data.hr_a_medical_history?.present_health_condition || '',
        pediatricHistory: data.hr_a_medical_history?.pediatric_history || '',
        majorAdultIllnesses: data.hr_a_medical_history?.major_adult_illnesses || '',
        majorSurgeries: data.hr_a_medical_history?.major_surgeries || '',
        seriousInjuries: data.hr_a_medical_history?.serious_physical_injuries || '',
        limitations: data.hr_a_medical_history?.limit_in_range_of_motion || '',
        medicationsHistory: data.hr_a_medical_history?.medications_history || '',
        transfusionHistory: data.hr_a_medical_history?.history_of_transfussions || '',
        mentalEmotionalProblems: data.hr_a_medical_history?.mental_emotional_problems || '',
        bloodType: data.hr_a_medical_history?.blood_type || '',
        allergies: data.hr_a_medical_history?.allergies || '',
        // Family History - convert tinyint(4) values to booleans
        familyHistory: {
          hypertension: Boolean(data.hr_a_medical_history?.fm_hypertension),
          stroke: Boolean(data.hr_a_medical_history?.fm_stroke),
          heartAttack: Boolean(data.hr_a_medical_history?.fm_heartAttack),
          diabetes: Boolean(data.hr_a_medical_history?.fm_diabetes),
          asthma: Boolean(data.hr_a_medical_history?.fm_asthma),
          kidneyDisease: Boolean(data.hr_a_medical_history?.fm_kidneyDisease),
          cancer: Boolean(data.hr_a_medical_history?.fm_cancer)
        },
        otherFamilyHistory: data.hr_a_medical_history?.fm_others || '',
      },
      // Initialize other sections as empty for now
      psychiatric: {},
      drugs: {},
      physical: {},
      tb: {},
      tb_conclusion: {}
    };
  };

  // Save form state to localStorage whenever it changes (except in edit mode)
  useEffect(() => {
    if (!isEditMode) {
      localStorage.setItem('hr-form-state', JSON.stringify(formState));
    }
  }, [formState, isEditMode]);

  // Save current step to localStorage whenever it changes (except in edit mode)
  useEffect(() => {
    if (!isEditMode) {
      localStorage.setItem('hr-current-step', step.toString());
    }
  }, [step, isEditMode]);

  // Auto-save notification state
  const [showAutoSaveIndicator, setShowAutoSaveIndicator] = useState(false);

  // Show auto-save indicator when form data changes
  useEffect(() => {
    if (!isEditMode) {
      setShowAutoSaveIndicator(true);
      const timer = setTimeout(() => {
        setShowAutoSaveIndicator(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [formState, isEditMode]);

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

  // Validation functions - ALL fields are required
  const validateFormSection = (sectionKey, data) => {
    const missing = [];
    
    switch (sectionKey) {
      case 'basic':
        // PDL Information - ALL fields required
        if (!data.surname?.trim()) missing.push({ field: 'Surname' });
        if (!data.firstName?.trim()) missing.push({ field: 'First Name' });
        if (!data.middleName?.trim()) missing.push({ field: 'Middle Name' });
        if (!data.aka?.trim()) missing.push({ field: 'AKA' });
        if (!data.sex?.trim()) missing.push({ field: 'Sex' });
        if (!data.age) missing.push({ field: 'Age' });
        if (!data.civilStatus?.trim()) missing.push({ field: 'Civil Status' });
        if (!data.educationalAttainment?.trim()) missing.push({ field: 'Educational Attainment' });
        if (!data.dateOfBirth) missing.push({ field: 'Date of Birth' });
        if (!data.municipality?.trim()) missing.push({ field: 'Municipality/City' });
        if (!data.province?.trim()) missing.push({ field: 'Province' });
        if (!data.region?.trim()) missing.push({ field: 'Region' });
        if (!data.country?.trim()) missing.push({ field: 'Country' });
        if (!data.dateOfCommitment) missing.push({ field: 'Date of Commitment' });
        if (!data.nameOfJail?.trim()) missing.push({ field: 'Name of Jail' });
        if (!data.originLockup?.trim()) missing.push({ field: 'Origin Lock-up' });
        if (!data.philHealthNo?.trim()) missing.push({ field: 'PhilHealth No.' });
        if (!data.case?.trim()) missing.push({ field: 'Case' });
        if (!data.caseNo?.trim()) missing.push({ field: 'Case No.' });
        if (!data.contactPerson?.trim()) missing.push({ field: 'Name of Contact Person' });
        if (!data.relationship?.trim()) missing.push({ field: 'Relationship' });
        if (!data.contactAddress?.trim()) missing.push({ field: 'Address of Contact Person' });
        if (!data.contactPhone?.trim()) missing.push({ field: 'Phone / Email' });
        if (!data.finalRemarks?.trim()) missing.push({ field: 'Final Remarks' });
        if (!data.photoUrl?.trim()) missing.push({ field: 'Photo of PDL' });
        break;
        
      case 'assessment':
        // Medical History - Only Present Health Condition and Blood Type are required
        if (!data.presentHealthCondition?.trim()) missing.push({ field: 'Present Health Condition' });
        if (!data.bloodType?.trim()) missing.push({ field: 'Blood Type' });
        break;
        
      case 'psychiatric':
        // Psychiatric History - Only Yes/No selections are required, related fields only if Yes is selected
        if (!data.consultationWithPsychiatrist?.trim()) missing.push({ field: 'Consultation with Psychiatrist' });
        if (data.consultationWithPsychiatrist === 'Yes') {
          if (!data.consultationWhen?.trim()) missing.push({ field: 'Consultation When' });
          if (!data.consultationWhere?.trim()) missing.push({ field: 'Consultation Where' });
        }
        
        if (!data.confinementInPsychiatricFacility?.trim()) missing.push({ field: 'Confinement in Psychiatric Facility' });
        if (data.confinementInPsychiatricFacility === 'Yes') {
          if (!data.confinementWhen?.trim()) missing.push({ field: 'Confinement When' });
          if (!data.diagnosis?.trim()) missing.push({ field: 'Diagnosis' });
          if (!data.medicationTaken?.trim()) missing.push({ field: 'Medication Taken' });
        }
        
        if (!data.arvTreatment?.trim()) missing.push({ field: 'ARV Treatment' });
        if (data.arvTreatment === 'Yes') {
          if (!data.arvTreatmentFrom?.trim()) missing.push({ field: 'ARV Treatment From' });
          if (!data.arvTreatmentPlace?.trim()) missing.push({ field: 'ARV Treatment Place' });
        }
        
        if (!data.obGyneApplicable?.trim()) missing.push({ field: 'OB/GYNE Applicable' });
        if (data.obGyneApplicable === 'Yes') {
          if (!data.lmp?.trim()) missing.push({ field: 'LMP (Last Menstrual Period)' });
          if (!data.gravida?.trim()) missing.push({ field: 'Gravida' });
          if (!data.parity?.trim()) missing.push({ field: 'Parity' });
          if (!data.vaccines?.trim()) missing.push({ field: 'Vaccines' });
        }
        break;
        
      case 'drugs':
        // Substance Use History - Only Yes/No selections are required, related fields only when applicable
        if (!data.alcoholDrinker?.trim()) missing.push({ field: 'Alcohol Drinker' });
        if (data.alcoholDrinker === 'Yes') {
          if (!data.alcoholAgeAtOnset?.trim()) missing.push({ field: 'Alcohol Age at Onset' });
          if (!data.alcoholFrequencyPerWeek?.trim()) missing.push({ field: 'Alcohol Frequency per Week' });
          if (!data.alcoholVolumeConsumed?.trim()) missing.push({ field: 'Alcohol Volume Consumed' });
          if (!data.alcoholTypeOfDrinks?.trim()) missing.push({ field: 'Alcohol Type of Drinks' });
        }
        
        if (!data.smokingStatus?.trim()) missing.push({ field: 'Smoking Status' });
        if (['Current smoker', 'Passive smoker', 'Stopped > a year', 'Stopped < a year'].includes(data.smokingStatus)) {
          if (!data.smokingAgeAtOnset?.trim()) missing.push({ field: 'Smoking Age at Onset' });
          if (!data.cigarettesPerDay?.trim()) missing.push({ field: 'Cigarettes per Day' });
        }
        
        if (!data.useOfIllicitDrugs?.trim()) missing.push({ field: 'Use of Illicit Drugs' });
        if (data.useOfIllicitDrugs === 'Yes') {
          if (!data.drugsAgeAtOnset?.trim()) missing.push({ field: 'Drugs Age at Onset' });
          if (!data.injectingDrugs?.trim()) missing.push({ field: 'Injecting Drugs' });
          if (!data.multipleDrugsAtOnce?.trim()) missing.push({ field: 'Multiple Drugs at Once' });
          
          // Only require drug use details if user uses multiple drugs at once
          if (data.multipleDrugsAtOnce === 'Yes') {
            if (!data.primaryUse?.frequency?.trim()) missing.push({ field: 'Primary Use Frequency' });
            if (!data.primaryUse?.lastIntake?.trim()) missing.push({ field: 'Primary Use Last Intake' });
          }
        }
        break;
        
      case 'physical':
        // Physical Examination - ALL fields required except "Other significant findings"
        if (!data.vitals?.temperature) missing.push({ field: 'Temperature' });
        if (!data.vitals?.bp?.trim()) missing.push({ field: 'Blood Pressure' });
        if (!data.vitals?.hr) missing.push({ field: 'Heart Rate' });
        if (!data.vitals?.rr) missing.push({ field: 'Respiratory Rate' });
        if (!data.vitals?.height) missing.push({ field: 'Height' });
        if (!data.vitals?.weight) missing.push({ field: 'Weight' });
        if (!data.vitals?.bmi) missing.push({ field: 'BMI' });
        // Check first 9 findings (excluding "Other significant findings" at index 9)
        if (!data.findings || data.findings.length < 10) {
          missing.push({ field: 'Physical Examination Findings (first 9 items)' });
        } else {
          data.findings.forEach((finding, index) => {
            // Skip index 9 (Other significant findings) - it's optional
            if (index !== 9 && (finding.value === null || finding.value === undefined)) {
              missing.push({ field: `${finding.label} Finding` });
            }
          });
        }
        if (!data.detailedFindings?.trim()) missing.push({ field: 'Detailed Findings' });
        break;
        
      case 'tb':
        // TB Screening - ALL fields required (accept both true and false as valid boolean answers)
        if (data.checklist?.A === null || data.checklist?.A === undefined) {
          missing.push({ field: 'TB Checklist A' });
        }
        if (data.checklist?.B === null || data.checklist?.B === undefined) {
          missing.push({ field: 'TB Checklist B' });
        }
        if (data.checklist?.B_known === null || data.checklist?.B_known === undefined) {
          missing.push({ field: 'Known medical conditions' });
        }
        if (data.checklist?.C_blood === null || data.checklist?.C_blood === undefined) {
          missing.push({ field: 'TB Checklist C Blood' });
        }
        if (data.checklist?.C_weight === null || data.checklist?.C_weight === undefined) {
          missing.push({ field: 'TB Checklist C Weight' });
        }
        if (data.checklist?.C_fever === null || data.checklist?.C_fever === undefined) {
          missing.push({ field: 'TB Checklist C Fever' });
        }
        if (data.checklist?.D === null || data.checklist?.D === undefined) {
          missing.push({ field: 'TB Checklist D' });
        }
        if (data.checklist?.E === null || data.checklist?.E === undefined) {
          missing.push({ field: 'TB Checklist E' });
        }
        if (data.checklist?.F === null || data.checklist?.F === undefined) {
          missing.push({ field: 'TB Checklist F' });
        }
        // Check that TB Outcome and TB Exposure have content when true is selected
        if (data.checklist?.E === true && (!data.tbOutcome || data.tbOutcome.trim() === '')) {
          missing.push({ field: 'TB Outcome (required when History of previous TB treatment is Yes)' });
        }
        if (data.checklist?.F === true && (!data.tbExposure || data.tbExposure.trim() === '')) {
          missing.push({ field: 'TB Exposure (required when Exposure to TB case is Yes)' });
        }
        break;
        
      case 'tb_conclusion':
        // TB Conclusion - Only Recommendation is required
        if (!data.recommendation?.trim()) missing.push({ field: 'Recommendation' });
        break;
        
      default:
        // No validation for unknown sections
        break;
    }
    
    return missing;
  };

  const validateAllSections = () => {
    // Validate sections one by one, stopping at first section with missing fields
    for (const stepObj of formSteps) {
      const sectionData = formState[stepObj.key] || {};
      const sectionMissing = validateFormSection(stepObj.key, sectionData);
      
      if (sectionMissing.length > 0) {
        // Return only the missing fields from the first incomplete section
        return sectionMissing.map(field => ({
          ...field,
          section: stepObj.label // Use the tab label from formSteps
        }));
      }
    }
    
    return []; // All sections are complete
  };

  const showValidationError = (missing) => {
    setMissingFields(missing);
    setShowValidationModal(true);
  };

  const goToSection = (sectionName) => {
    const sectionIndex = formSteps.findIndex(step => step.label === sectionName);
    if (sectionIndex !== -1) {
      setStep(sectionIndex);
    }
    setShowValidationModal(false);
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

  // Function to map drugs history data from frontend format to backend format
  const mapDrugsHistoryFields = (data) => {
    // Convert boolean strings to actual booleans for required fields
    const convertToBool = (value) => {
      if (value === 'Yes' || value === 'Current smoker' || value === 'Former smoker') return true;
      if (value === 'No' || value === 'Never smoked') return false;
      return null;
    };

    // Convert empty strings to null
    const convertToString = (value) => {
      return (value && value.trim() !== '') ? value : null;
    };

    return {
      hr_info_id: data.hr_info_id,
      alcohol_drinker: convertToBool(data.alcoholDrinker),
      alcohol_age_at_onset: convertToString(data.alcoholAgeAtOnset),
      use_per_week: convertToString(data.alcoholFrequencyPerWeek),
      type_of_drinks: convertToString(data.alcoholTypeOfDrinks),
      volume_of_alcohol: convertToString(data.alcoholVolumeConsumed),
      smoking: convertToString(data.smokingStatus),
      smoking_age_at_onset: convertToString(data.smokingAgeAtOnset),
      cigarette_a_day: convertToString(data.cigarettesPerDay),
      use_drugs: convertToBool(data.useOfIllicitDrugs),
      drugs_age_at_onset: convertToString(data.drugsAgeAtOnset),
      injecting_drugs: convertToBool(data.injectingDrugs),
      use_more_than_one_drugs: convertToBool(data.multipleDrugsAtOnce),
      primary_use: null, // Will be set based on primaryUse.frequency if available
      pri_frequency: convertToString(data.primaryUse?.frequency),
      pri_last_intake: convertToString(data.primaryUse?.lastIntake),
      secondary_use: null, // Will be set based on secondaryUse.frequency if available
      sec_frequency: convertToString(data.secondaryUse?.frequency),
      sec_last_intake: convertToString(data.secondaryUse?.lastIntake),
      other_use: null, // Will be set based on otherUse.frequency if available
      oth_frequency: convertToString(data.otherUse?.frequency),
      oth_last_intake: convertToString(data.otherUse?.lastIntake),
    };
  };

  // Function to map TB screening data from frontend format to backend format
  const mapTBScreeningFields = (data) => {
    // Convert boolean strings to actual booleans or integers based on database requirements
    const convertToBoolInt = (value) => {
      if (value === true) return 1;
      if (value === false) return 0;
      return null;
    };

    // Convert empty strings to null
    const convertToString = (value) => {
      return (value && value.trim() !== '') ? value : null;
    };

    // Process remarks - only one should be true
    let remarks = null;
    if (data.remarks?.presumptiveTB) remarks = 'Presumptive TB';
    else if (data.remarks?.presumptiveDRTB) remarks = 'Presumptive DR-TB';
    else if (data.remarks?.notTB) remarks = 'Not TB';
    else if (data.remarks?.ongoing) remarks = 'On-going TB treatment';
    else if (data.remarks?.other && data.remarks?.otherText) remarks = `Other follow-up: ${data.remarks.otherText}`;

    // Process final result - only one should be true
    let finalResult = null;
    if (data.finalResult?.newCase) finalResult = 'New Case';
    else if (data.finalResult?.retreatment) finalResult = 'Retreatment';
    else if (data.finalResult?.negative) finalResult = 'Negative';
    else if (data.finalResult?.bc) finalResult = 'BC';
    else if (data.finalResult?.cd) finalResult = 'CD';

    return {
      hr_info_id: data.hr_info_id,
      unexplained_cough: convertToBoolInt(data.checklist?.A),
      bmi_low: convertToBoolInt(data.checklist?.B),
      known_medical_condition: convertToBoolInt(data.checklist?.B_known),
      blood_streaked_sputum: convertToBoolInt(data.checklist?.C_blood),
      weight_loss: convertToBoolInt(data.checklist?.C_weight),
      persistent_fever: convertToBoolInt(data.checklist?.C_fever),
      xray_suggestion: convertToBoolInt(data.checklist?.D),
      tb_treatment_history: convertToBoolInt(data.checklist?.E),
      tb_tratment_specify: convertToString(data.tbOutcome),
      exposure_to_tb: convertToBoolInt(data.checklist?.F),
      exposure_specify: convertToString(data.tbExposure),
      remarks: remarks,
      final_result: finalResult
    };
  };

  const handleFinalSubmit = async () => {
    // Validate all sections before submitting
    const missingFields = validateAllSections();
    
    if (missingFields.length > 0) {
      showValidationError(missingFields);
      return;
    }

    try {
      // All validation passed, proceed with submission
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
        const mappedDrugsData = { ...mapDrugsHistoryFields(formState.drugs), hr_info_id: jsonResponse.id };
        console.log('Submitting Drugs History:', mappedDrugsData);
        await submitData('hr-a-drugs-history', mappedDrugsData);
      }

      // 5. Submit Physical Exam
      if (formState.physical) {
        console.log('Submitting Physical Exam:', formState.physical);
        await submitData('hr-b-physical-examination', formState.physical);
      }

      // 6. Submit TB Screening
      if (formState.tb) {
        const mappedTBData = { ...mapTBScreeningFields(formState.tb), hr_info_id: jsonResponse.id };
        console.log('Submitting TB Screening:', mappedTBData);
        await submitData('hr-c-tb-screening', mappedTBData);
      }

      // 7. Submit TB Conclusion
      if (formState.tb_conclusion) {
        console.log('Submitting TB Conclusion:', formState.tb_conclusion);
        await submitData('hr-c-tb-conclusion', formState.tb_conclusion);
      }

      // Clear localStorage data after successful submission (only for new records)
      if (!isEditMode) {
        localStorage.removeItem('hr-form-state');
        localStorage.removeItem('hr-current-step');
      }

      // Show success message
      setSuccessTitle(isEditMode ? 'Record Updated Successfully!' : 'Record Saved Successfully!');
      setSuccessMessage(isEditMode ? 'The Health Record has been updated successfully.' : 'All Health Record data has been submitted successfully!');
      setShowSuccessModal(true);
      
      // Navigate after showing success popup
      setTimeout(() => {
        navigate(isEditMode ? '/health-record-search' : '/');
      }, 2500);
    } catch (err) {
      setSuccessTitle('Error Occurred');
      setSuccessMessage('Error submitting Health Record: ' + err.message);
      setShowSuccessModal(true);
    }
  };

  // Clear form data function
  const clearFormData = () => {
    setClearFormModal({ show: true });
  };

  // Confirm clear form data
  const confirmClearFormData = () => {
    // Reset form state with proper structure to ensure all fields are cleared
    const emptyState = {
      basic: {},
      assessment: {},
      psychiatric: {},
      drugs: {},
      physical: {},
      tb: {},
      tb_conclusion: {}
    };
    setFormState(emptyState);
    setStep(0);
    
    // Clear localStorage
    localStorage.removeItem('hr-form-state');
    localStorage.removeItem('hr-current-step');
    
    // Close modal
    setClearFormModal({ show: false });
    
    // Show success message
    setSuccessTitle('Form Cleared');
    setSuccessMessage('All form data has been cleared successfully.');
    setShowSuccessModal(true);
  };

  // Cancel clear form data
  const cancelClearFormData = () => {
    setClearFormModal({ show: false });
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

      {/* Auto-save indicator */}
      {!isEditMode && showAutoSaveIndicator && (
        <div className="auto-save-indicator">
          <span className="auto-save-icon">💾</span>
          <span className="auto-save-text">Auto-saved</span>
        </div>
      )}
      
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
          <div className="hrwizard-nav-btns" style={{ marginTop: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
            {!isEditMode && (
              <button 
                onClick={clearFormData} 
                className="clear-form-button"
                title="Clear all form data"
              >
                Clear Form
              </button>
            )}
            {step < formSteps.length - 1 ? (
              <button onClick={handleNext} className="next-button" style={{ marginLeft: 'auto' }}>Next</button>
            ) : (
              <button onClick={handleFinalSubmit} className="submit-button" style={{ marginLeft: 'auto' }}>
                {isEditMode ? 'Update Record' : 'Submit All'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Validation Modal */}
      {showValidationModal && (
        <div className="validation-modal-overlay">
          <div className="validation-modal-content">
            <div className="validation-modal-header">
              <div className="validation-warning-icon">⚠️</div>
              <h3>Required Fields Missing</h3>
            </div>
            <div className="validation-modal-body">
              <div className="validation-message">
                Please fill in the following required fields:
              </div>
              <div className="validation-section-info">
                <span className="section-label">Section:</span>
                <span className="section-name">{missingFields[0]?.section}</span>
              </div>
              <div className="missing-fields-container">
                <ul className="missing-fields-list">
                  {missingFields.map((field, index) => (
                    <li key={index} className="missing-field-item">
                      <span className="field-bullet">•</span>
                      <span className="field-name">{field.field}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="validation-modal-actions">
              <button 
                onClick={() => goToSection(missingFields[0]?.section)}
                className="btn-go-to-section"
              >
                Go to {missingFields[0]?.section}
              </button>
              <button 
                onClick={() => setShowValidationModal(false)}
                className="btn-close-validation"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="success-modal-overlay">
          <div className="success-modal-content">
            <div className="success-modal-header">
              <div className="success-icon">✅</div>
              <h3>{successTitle}</h3>
            </div>
            <div className="success-modal-body">
              <p className="success-message">{successMessage}</p>
            </div>
            <div className="success-modal-actions">
              <button 
                className="btn-success-ok"
                onClick={() => setShowSuccessModal(false)}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear Form Confirmation Modal */}
      {clearFormModal.show && (
        <div className="clear-form-modal-overlay">
          <div className="clear-form-modal-content">
            <div className="clear-form-modal-header">
              <div className="clear-form-warning-icon">⚠️</div>
              <h3>Clear All Form Data</h3>
            </div>
            <div className="clear-form-modal-body">
              <p className="clear-form-message">
                Are you sure you want to clear all form data? This action cannot be undone.
              </p>
              <div className="clear-form-warning">
                <span className="warning-bullet">•</span>
                <span>All entered information will be permanently lost</span>
              </div>
              <div className="clear-form-warning">
                <span className="warning-bullet">•</span>
                <span>You will need to start over from the beginning</span>
              </div>
            </div>
            <div className="clear-form-modal-actions">
              <button 
                className="btn-cancel-clear"
                onClick={cancelClearFormData}
              >
                Cancel
              </button>
              <button 
                className="btn-confirm-clear"
                onClick={confirmClearFormData}
              >
                Clear Form
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HRWizard;