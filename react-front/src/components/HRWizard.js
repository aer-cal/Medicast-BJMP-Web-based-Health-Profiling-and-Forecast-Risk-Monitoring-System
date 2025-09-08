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
  const { mode, recordId, initialData } = location.state || {};
  const isEditMode = mode === 'edit';
  
  // Loading state for form submission
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Validation popup state
  const [validationPopup, setValidationPopup] = useState({
    show: false,
    title: '',
    missingFields: [],
    section: ''
  });
  
  // Success popup state
  const [successPopup, setSuccessPopup] = useState({
    show: false,
    title: '',
    message: ''
  });
  
  console.log('HRWizard - Location state:', location.state);
  console.log('HRWizard - Is edit mode:', isEditMode);
  console.log('HRWizard - Initial data:', initialData);

  // Function to convert backend data to frontend format
  const convertBackendToFrontend = (data) => {
    console.log('Converting backend data:', data);
    console.log('TB Screening data:', data.hr_c_tb_screening);
    console.log('Photo of PDL from backend:', data.photo_of_pdl);
    if (!data) return {};

    // Split place_of_birth into separate components
    const placeOfBirthParts = data.place_of_birth ? data.place_of_birth.split(',').map(part => part.trim()) : [];
    const municipality = placeOfBirthParts[0] || '';
    const province = placeOfBirthParts[1] || '';
    const region = placeOfBirthParts[2] || '';
    const country = placeOfBirthParts[3] || '';

    return {
      basic: {
        finalRemarks: data.final_remarks || '',
        surname: data.last_name || '',
        firstName: data.first_name || '',
        middleName: data.middle_name || '',
        aka: data.alias_nickname || '',
        photoUrl: (() => {
          console.log('HRWizard - Raw photo_of_pdl from backend:', data.photo_of_pdl);
          let photoUrl = '';
          if (data.photo_of_pdl) {
            // Check if it's already a full URL or just a path
            if (data.photo_of_pdl.startsWith('http')) {
              // It's already a full URL, replace /storage/ with /api/storage/
              photoUrl = data.photo_of_pdl.replace('/storage/', '/api/storage/');
            } else {
              // It's just a path, construct the full URL
              photoUrl = `http://localhost:8000/api/storage/${data.photo_of_pdl}`;
            }
          }
          console.log('HRWizard - Constructed photoUrl:', photoUrl);
          return photoUrl;
        })(),
        sex: data.sex || '',
        age: data.age || '',
        civilStatus: data.civil_status || '',
        educationalAttainment: data.educ_attainment || '',
        dateOfBirth: data.date_of_birth || '',
        municipality: municipality,
        province: province,
        region: region,
        country: country,
        dateOfCommitment: data.date_of_commitment || '',
        nameOfJail: data.name_of_jail || '',
        originLockup: data.origin_lock_up || '',
        philHealthNo: data.philhealth_no || '',
        case: data.case_ || '', // Fix: use case_ from database
        caseNo: data.case_no || '',
        contactPerson: data.name_of_contact_person || '',
        relationship: data.relationship || '',
        contactAddress: data.add_of_contact_person || '',
        contactPhone: data.phone_email || '',
      },
      assessment: {
        presentHealthCondition: data.medical_history?.present_health_condition || '',
        pediatricHistory: data.medical_history?.pediatric_history || '',
        majorAdultIllnesses: data.medical_history?.major_adult_illnesses || '',
        majorSurgeries: data.medical_history?.major_surgeries || '',
        seriousInjuries: data.medical_history?.serious_physical_injuries || '',
        limitations: data.medical_history?.limit_in_range_of_motion || '',
        medicationsHistory: data.medical_history?.medications_history || '',
        transfusionHistory: data.medical_history?.history_of_transfussions || '',
        mentalEmotionalProblems: data.medical_history?.mental_emotional_problems || '',
        bloodType: data.medical_history?.blood_type || '',
        allergies: data.medical_history?.allergies || '',
        familyHistory: {
          hypertension: data.medical_history?.fm_hypertension === 1,
          stroke: data.medical_history?.fm_stroke === 1,
          heartAttack: data.medical_history?.fm_heartAttack === 1,
          diabetes: data.medical_history?.fm_diabetes === 1,
          asthma: data.medical_history?.fm_asthma === 1,
          kidneyDisease: data.medical_history?.fm_kidneyDisease === 1,
          cancer: data.medical_history?.fm_cancer === 1,
        },
        otherFamilyHistory: data.medical_history?.fm_others || '',
      },
      psychiatric: {
        // Past Psychiatric History
        consultationWithPsychiatrist: data.psychiatric_history?.consulted_psychiatrist === 1 ? 'Yes' : 'No',
        consultationWhen: data.psychiatric_history?.consultation_date || '',
        consultationWhere: data.psychiatric_history?.confinement_place || '', // Map to confinement_place field
        confinementInPsychiatricFacility: data.psychiatric_history?.confined === 1 ? 'Yes' : 'No',
        confinementWhen: data.psychiatric_history?.confinement_date || '',
        diagnosis: data.psychiatric_history?.diagnosis || '',
        medicationTaken: data.psychiatric_history?.medication || '',
        
        // ARV Treatment
        arvTreatment: data.psychiatric_history?.arv_treatment === 1 ? 'Yes' : 'No',
        arvTreatmentFrom: data.psychiatric_history?.arv_start || '',
        arvTreatmentPlace: data.psychiatric_history?.arv_place || '',
        
        // OB/GYNE History - determine Yes/No based on presence of data
        obGyneApplicable: (data.psychiatric_history?.lmp || data.psychiatric_history?.g_gravida || data.psychiatric_history?.p_para) ? 'Yes' : 'No',
        lmp: data.psychiatric_history?.lmp || '',
        gravida: data.psychiatric_history?.g_gravida || '',
        parity: data.psychiatric_history?.p_para || '',
        
        // Vaccines
        vaccines: data.psychiatric_history?.vaccines || ''
      },
      drugs: {
        // Alcohol History
        alcoholDrinker: data.drugs_history?.alcohol_drinker === 1 ? 'Yes' : 'No',
        alcoholAgeAtOnset: data.drugs_history?.alcohol_age_at_onset || '',
        alcoholFrequencyPerWeek: data.drugs_history?.use_per_week || '',
        alcoholVolumeConsumed: data.drugs_history?.volume_of_alcohol || '',
        alcoholTypeOfDrinks: data.drugs_history?.type_of_drinks || '',
        
        // Smoking History
        smokingStatus: data.drugs_history?.smoking || '',
        smokingAgeAtOnset: data.drugs_history?.smoking_age_at_onset || '',
        cigarettesPerDay: data.drugs_history?.cigarette_a_day || '',
        
        // Drug Use History
        useOfIllicitDrugs: data.drugs_history?.use_drugs === 1 ? 'Yes' : 'No',
        drugsAgeAtOnset: data.drugs_history?.drugs_age_at_onset || '',
        injectingDrugs: data.drugs_history?.injecting_drugs === 1 ? 'Yes' : 'No',
        multipleDrugsAtOnce: data.drugs_history?.use_more_than_one_drugs === 1 ? 'Yes' : 'No',
        
        // Drug Use Details
        primaryUse: {
          frequency: data.drugs_history?.pri_frequency || '',
          lastIntake: data.drugs_history?.pri_last_intake || ''
        },
        secondaryUse: {
          frequency: data.drugs_history?.sec_frequency || '',
          lastIntake: data.drugs_history?.sec_last_intake || ''
        },
        otherUse: {
          frequency: data.drugs_history?.oth_frequency || '',
          lastIntake: data.drugs_history?.oth_last_intake || ''
        }
      },
      physical: {
        // Vitals
        vitals: {
          temperature: data.hr_b_physical_examination?.temp || '',
          bp: data.hr_b_physical_examination?.bp || '',
          hr: data.hr_b_physical_examination?.hr || '',
          rr: data.hr_b_physical_examination?.rr || '',
          height: data.hr_b_physical_examination?.height || '',
          weight: data.hr_b_physical_examination?.weight || '',
          bmi: data.hr_b_physical_examination?.bmi || ''
        },
        
        // Physical examination findings (Yes/No checkboxes)
        findings: [
          { label: 'General appearance', note: 'upright with coordinated movement, no signs of distress', value: data.hr_b_physical_examination?.general_appearance === 1 ? true : data.hr_b_physical_examination?.general_appearance === 0 ? false : null },
          { label: 'Head, eyes, ears, nose and throat', note: 'Normocephalic, pink palpebral conjunctiva, white and clear sclera, PERLA, no nasal/aural discharges, no tonsillo-pharyngeal congestion', value: data.hr_b_physical_examination?.head === 1 ? true : data.hr_b_physical_examination?.head === 0 ? false : null },
          { label: 'Neck', note: 'no lymph nodes palpable', value: data.hr_b_physical_examination?.neck === 1 ? true : data.hr_b_physical_examination?.neck === 0 ? false : null },
          { label: 'Chest/lungs', note: 'symmetrical chest and lung expansion, clear both sounds', value: data.hr_b_physical_examination?.chest === 1 ? true : data.hr_b_physical_examination?.chest === 0 ? false : null },
          { label: 'Heart', note: 'regular rhythm, no abnormal heart sounds', value: data.hr_b_physical_examination?.heart === 1 ? true : data.hr_b_physical_examination?.heart === 0 ? false : null },
          { label: 'Abdomen', note: 'flat, soft, no masses, normal bowel sounds', value: data.hr_b_physical_examination?.abdomen === 1 ? true : data.hr_b_physical_examination?.abdomen === 0 ? false : null },
          { label: 'Genito-urinary', note: 'no lesions, no urethral discharges, no palpable hernia', value: data.hr_b_physical_examination?.genito_urinary === 1 ? true : data.hr_b_physical_examination?.genito_urinary === 0 ? false : null },
          { label: 'Musculo-skeletal', note: 'no gross deformities, no limitation of movement', value: data.hr_b_physical_examination?.musculo_skeletal === 1 ? true : data.hr_b_physical_examination?.musculo_skeletal === 0 ? false : null },
          { label: 'Extremities', note: 'no swelling/deformity, no weakness, good capillary refill, strong pulses, normal flexes', value: data.hr_b_physical_examination?.extremities === 1 ? true : data.hr_b_physical_examination?.extremities === 0 ? false : null },
          { label: 'Other significant findings (specify)', note: '', value: data.hr_b_physical_examination?.other_findings || '' }
        ],
        
        // Detailed findings
        detailedFindings: data.hr_b_physical_examination?.detailed_findings || ''
      },
      tb: {
        // TB Screening Checklist
        checklist: {
          A: data.hr_c_tb_screening?.unexplained_cough === 1 ? true : data.hr_c_tb_screening?.unexplained_cough === 0 ? false : null,
          B: data.hr_c_tb_screening?.bmi_low === 1 ? true : data.hr_c_tb_screening?.bmi_low === 0 ? false : null,
          B_known: data.hr_c_tb_screening?.known_medical_condition === '1' ? true : data.hr_c_tb_screening?.known_medical_condition === '0' ? false : null,
          C_blood: data.hr_c_tb_screening?.blood_streaked_sputum === 1 ? true : data.hr_c_tb_screening?.blood_streaked_sputum === 0 ? false : null,
          C_weight: data.hr_c_tb_screening?.weight_loss === 1 ? true : data.hr_c_tb_screening?.weight_loss === 0 ? false : null,
          C_fever: data.hr_c_tb_screening?.persistent_fever === 1 ? true : data.hr_c_tb_screening?.persistent_fever === 0 ? false : null,
          D: data.hr_c_tb_screening?.xray_suggestion === 1 ? true : data.hr_c_tb_screening?.xray_suggestion === 0 ? false : null,
          E: data.hr_c_tb_screening?.tb_treatment_history === 1 ? true : data.hr_c_tb_screening?.tb_treatment_history === 0 ? false : null,
          F: data.hr_c_tb_screening?.exposure_to_tb === 1 ? true : data.hr_c_tb_screening?.exposure_to_tb === 0 ? false : null,
        },
        
        // TB Treatment History and Exposure Details
        tbOutcome: data.hr_c_tb_screening?.tb_tratment_specify || '',
        tbExposure: data.hr_c_tb_screening?.exposure_specify || '',
        
        // Remarks (radio button selection)
        remarks: {
          presumptiveTB: data.hr_c_tb_screening?.remarks === 'Presumptive TB',
          presumptiveDRTB: data.hr_c_tb_screening?.remarks === 'Presumptive DR-TB',
          notTB: data.hr_c_tb_screening?.remarks === 'Not TB',
          ongoing: data.hr_c_tb_screening?.remarks === 'On-going TB treatment',
          other: data.hr_c_tb_screening?.remarks && !['Presumptive TB', 'Presumptive DR-TB', 'Not TB', 'On-going TB treatment'].includes(data.hr_c_tb_screening?.remarks),
          otherText: data.hr_c_tb_screening?.remarks && !['Presumptive TB', 'Presumptive DR-TB', 'Not TB', 'On-going TB treatment'].includes(data.hr_c_tb_screening?.remarks) ? data.hr_c_tb_screening?.remarks.replace(/^Other follow-up[,:]\s*/i, '') : ''
        },
        
        // Final Result (radio button selection)
        finalResult: {
          newCase: data.hr_c_tb_screening?.final_result === 'New Case',
          retreatment: data.hr_c_tb_screening?.final_result === 'Retreatment',
          negative: data.hr_c_tb_screening?.final_result === 'Negative',
          bc: data.hr_c_tb_screening?.final_result === 'BC',
          cd: data.hr_c_tb_screening?.final_result === 'CD'
        }
      },
      tb_conclusion: {
        // Physical findings checkboxes
        findings: {
          noInjury: data.hr_c_tb_conclusion?.no_physical_injury === 1,
          noMarkings: data.hr_c_tb_conclusion?.no_skin_markings === 1
        },
        
        // Practically healthy checkbox
        conclusion: data.hr_c_tb_conclusion?.practically_healthy === 1,
        
        // Further examination checkboxes
        furtherExam: {
          sbirt: data.hr_c_tb_conclusion?.require_sbirt === 1,
          philpen: data.hr_c_tb_conclusion?.require_philpen === 1,
          neuro: data.hr_c_tb_conclusion?.require_neuro_eval === 1,
          allegation: data.hr_c_tb_conclusion?.require_ill_treatment_doc === 1
        },
        
        // Other impressions
        impressions: [data.hr_c_tb_conclusion?.other_impressions || '', '', ''],
        
        // Recommendation (radio button selection)
        recommendation: data.hr_c_tb_conclusion?.recommendation || '',
        
        // PDL signature
        signature: data.hr_c_tb_conclusion?.pdl_signature === 1
      },
    };
  };

  const [step, setStep] = useState(0);
  const [formState, setFormState] = useState({});

  // Initialize form state with data if in edit mode
  useEffect(() => {
    if (isEditMode && initialData) {
      const convertedData = convertBackendToFrontend(initialData);
      console.log('Setting HR form state with converted data:', convertedData);
      setFormState(convertedData);
    }
  }, [isEditMode, initialData]);

  // Debug: Log current form state
  useEffect(() => {
    console.log('Current HR form state:', formState);
  }, [formState]);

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

  const validateHrInfo = (hrInfoData) => {
    const requiredFields = [
      { field: 'surname', label: 'Surname' },
      { field: 'firstName', label: 'First Name' },
      { field: 'sex', label: 'Sex' },
      { field: 'age', label: 'Age' },
      { field: 'civilStatus', label: 'Civil Status' },
      { field: 'educationalAttainment', label: 'Educational Attainment' },
      { field: 'dateOfBirth', label: 'Date of Birth' },
      { field: 'municipality', label: 'Municipality/City' },
      { field: 'province', label: 'Province' },
      { field: 'region', label: 'Region' },
      { field: 'country', label: 'Country' },
      { field: 'dateOfCommitment', label: 'Date of Commitment' },
      { field: 'nameOfJail', label: 'Name of Jail' },
      { field: 'originLockup', label: 'Origin Lock-up' },
      { field: 'case', label: 'Case' },
      { field: 'caseNo', label: 'Case No.' },
      { field: 'contactPerson', label: 'Name of Contact Person' },
      { field: 'relationship', label: 'Relationship' },
      { field: 'contactAddress', label: 'Address of Contact Person' },
      { field: 'contactPhone', label: 'Phone / Email' },
      { field: 'finalRemarks', label: 'Final Remarks' }
    ];

    const missingFields = [];
    
    for (const { field, label } of requiredFields) {
      const value = hrInfoData[field];
      if (!value || (typeof value === 'string' && value.trim() === '')) {
        missingFields.push(label);
      }
    }

    return missingFields;
  };

  const validateMedicalHistory = (medicalData) => {
    const missingFields = [];
    
    // Only require present health condition and blood type
    if (!medicalData?.presentHealthCondition || medicalData.presentHealthCondition.trim() === '') {
      missingFields.push('Present Health Condition');
    }
    if (!medicalData?.bloodType || medicalData.bloodType.trim() === '') {
      missingFields.push('Blood Type');
    }

    return missingFields;
  };

  const validatePsychiatricHistory = (psychiatricData) => {
    const missingFields = [];
    
    // Check required yes/no fields
    const yesNoFields = [
      { field: 'consultationWithPsychiatrist', label: 'Consultation with Psychiatrist' },
      { field: 'confinementInPsychiatricFacility', label: 'Confinement in a psychiatric facility' },
      { field: 'arvTreatment', label: 'ARV Treatment' },
      { field: 'obGyneApplicable', label: 'OB/GYNE History' }
    ];

    for (const { field, label } of yesNoFields) {
      if (!psychiatricData?.[field] || (psychiatricData[field] !== 'Yes' && psychiatricData[field] !== 'No')) {
        missingFields.push(label);
      }
    }

    // Check conditional fields based on "Yes" answers
    if (psychiatricData?.consultationWithPsychiatrist === 'Yes') {
      if (!psychiatricData?.consultationWhen || psychiatricData.consultationWhen.trim() === '') {
        missingFields.push('Consultation When (date)');
      }
      if (!psychiatricData?.consultationWhere || psychiatricData.consultationWhere.trim() === '') {
        missingFields.push('Consultation Where (location)');
      }
    }

    if (psychiatricData?.confinementInPsychiatricFacility === 'Yes') {
      if (!psychiatricData?.confinementWhen || psychiatricData.confinementWhen.trim() === '') {
        missingFields.push('Confinement When (date)');
      }
      if (!psychiatricData?.diagnosis || psychiatricData.diagnosis.trim() === '') {
        missingFields.push('Diagnosis');
      }
      if (!psychiatricData?.medicationTaken || psychiatricData.medicationTaken.trim() === '') {
        missingFields.push('Medication Taken');
      }
    }

    if (psychiatricData?.arvTreatment === 'Yes') {
      if (!psychiatricData?.arvTreatmentFrom || psychiatricData.arvTreatmentFrom.trim() === '') {
        missingFields.push('ARV Treatment From (date)');
      }
      if (!psychiatricData?.arvTreatmentPlace || psychiatricData.arvTreatmentPlace.trim() === '') {
        missingFields.push('ARV Treatment Place');
      }
    }

    if (psychiatricData?.obGyneApplicable === 'Yes') {
      if (!psychiatricData?.lmp || psychiatricData.lmp.trim() === '') {
        missingFields.push('Last Menstrual Period (LMP)');
      }
      if (!psychiatricData?.gravida || psychiatricData.gravida.trim() === '') {
        missingFields.push('Gravida');
      }
      if (!psychiatricData?.parity || psychiatricData.parity.trim() === '') {
        missingFields.push('Parity');
      }
    }

    return missingFields;
  };
  
  const validateDrugsHistory = (drugsData) => {
    const missingFields = [];
    
    // Check required yes/no fields
    if (!drugsData?.alcoholDrinker || (drugsData.alcoholDrinker !== 'Yes' && drugsData.alcoholDrinker !== 'No')) {
      missingFields.push('Alcohol Drinker');
    }
    
    if (!drugsData?.smokingStatus || !['Never smoked', 'Current smoker', 'Passive smoker', 'Stopped > a year', 'Stopped < a year'].includes(drugsData.smokingStatus)) {
      missingFields.push('Smoking Status');
    }
    
    if (!drugsData?.useOfIllicitDrugs || (drugsData.useOfIllicitDrugs !== 'Yes' && drugsData.useOfIllicitDrugs !== 'No')) {
      missingFields.push('Use of Illicit Drugs');
    }

    // Check conditional fields based on "Yes" answers
    if (drugsData?.alcoholDrinker === 'Yes') {
      if (!drugsData?.alcoholAgeAtOnset || drugsData.alcoholAgeAtOnset.trim() === '') {
        missingFields.push('Alcohol Age at Onset');
      }
      if (!drugsData?.alcoholFrequencyPerWeek || drugsData.alcoholFrequencyPerWeek.trim() === '') {
        missingFields.push('Alcohol Frequency per Week');
      }
      if (!drugsData?.alcoholVolumeConsumed || drugsData.alcoholVolumeConsumed.trim() === '') {
        missingFields.push('Alcohol Volume Consumed');
      }
      if (!drugsData?.alcoholTypeOfDrinks || drugsData.alcoholTypeOfDrinks.trim() === '') {
        missingFields.push('Type of Alcoholic Drinks');
      }
    }

    // Check smoking related fields (any status except "Never smoked")
    if (drugsData?.smokingStatus && drugsData.smokingStatus !== 'Never smoked') {
      if (!drugsData?.smokingAgeAtOnset || drugsData.smokingAgeAtOnset.trim() === '') {
        missingFields.push('Smoking Age at Onset');
      }
      if (!drugsData?.cigarettesPerDay || drugsData.cigarettesPerDay.trim() === '') {
        missingFields.push('Cigarettes per Day');
      }
    }

    // Check drug use related fields
    if (drugsData?.useOfIllicitDrugs === 'Yes') {
      if (!drugsData?.drugsAgeAtOnset || drugsData.drugsAgeAtOnset.trim() === '') {
        missingFields.push('Drugs Age at Onset');
      }
      if (!drugsData?.injectingDrugs || (drugsData.injectingDrugs !== 'Yes' && drugsData.injectingDrugs !== 'No')) {
        missingFields.push('Injecting Drugs');
      }
      if (!drugsData?.multipleDrugsAtOnce || (drugsData.multipleDrugsAtOnce !== 'Yes' && drugsData.multipleDrugsAtOnce !== 'No')) {
        missingFields.push('Multiple Drugs at Once');
      }
    }

    return missingFields;
  };

  const validatePhysicalExamination = (physicalData) => {
    const missingFields = [];
    
    // Check vitals - all required
    const vitals = physicalData?.vitals || {};
    const vitalFields = [
      { field: 'temperature', label: 'Temperature' },
      { field: 'bp', label: 'Blood Pressure' },
      { field: 'hr', label: 'Heart Rate' },
      { field: 'rr', label: 'Respiratory Rate' },
      { field: 'height', label: 'Height' },
      { field: 'weight', label: 'Weight' },
      { field: 'bmi', label: 'BMI' }
    ];

    for (const { field, label } of vitalFields) {
      const value = vitals[field];
      if (!value || (typeof value === 'string' && value.trim() === '') || (typeof value !== 'string' && String(value).trim() === '')) {
        missingFields.push(label);
      }
    }

    // Check findings - all required except index 9 (Other significant findings)
    const findings = physicalData?.findings || [];
    for (let i = 0; i < 9; i++) { // Only check first 9 findings (0-8), skip index 9
      const finding = findings[i];
      if (!finding || (finding.value !== true && finding.value !== false)) {
        const findingLabels = [
          'General appearance',
          'Head, eyes, ears, nose and throat',
          'Neck',
          'Chest/lungs',
          'Heart',
          'Abdomen',
          'Genito-urinary',
          'Musculo-skeletal',
          'Extremities'
        ];
        missingFields.push(findingLabels[i] || `Finding ${i + 1}`);
      }
    }

    // Detailed findings is required
    if (!physicalData?.detailedFindings || physicalData.detailedFindings.trim() === '') {
      missingFields.push('Detailed Findings');
    }

    return missingFields;
  };

  const validateTbScreening = (tbData) => {
    const missingFields = [];
    
    // Check all checklist items (A, B, B_known, C_blood, C_weight, C_fever, D, E, F)
    const checklist = tbData?.checklist || {};
    const checklistFields = [
      { field: 'A', label: 'A. Unexplained cough, any duration' },
      { field: 'B', label: 'B. BMI < 18.5' },
      { field: 'B_known', label: 'Known medical conditions' },
      { field: 'C_blood', label: 'C. Blood-streaked sputum' },
      { field: 'C_weight', label: 'Weight loss or BMI < 18.5' },
      { field: 'C_fever', label: 'Persistent fever' },
      { field: 'D', label: 'D. Chest x-ray suggestive of TB' },
      { field: 'E', label: 'E. History of previous TB treatment' },
      { field: 'F', label: 'F. Exposure to TB case' }
    ];

    for (const { field, label } of checklistFields) {
      if (checklist[field] !== true && checklist[field] !== false) {
        missingFields.push(label);
      }
    }

    // Check if E is true, then tbOutcome is required
    if (checklist.E === true && (!tbData?.tbOutcome || tbData.tbOutcome.trim() === '')) {
      missingFields.push('TB Treatment Outcome (specify)');
    }

    // Check if F is true, then tbExposure is required
    if (checklist.F === true && (!tbData?.tbExposure || tbData.tbExposure.trim() === '')) {
      missingFields.push('TB Exposure Details (specify)');
    }

    // Check remarks - one must be selected
    const remarks = tbData?.remarks || {};
    const hasRemarksSelection = remarks.presumptiveTB || remarks.presumptiveDRTB || remarks.notTB || remarks.ongoing || remarks.other;
    if (!hasRemarksSelection) {
      missingFields.push('Remarks selection');
    }

    // If "other" is selected, otherText is required
    if (remarks.other && (!remarks.otherText || remarks.otherText.trim() === '')) {
      missingFields.push('Other follow-up specification');
    }

    // Check final result - one must be selected
    const finalResult = tbData?.finalResult || {};
    const hasFinalResultSelection = finalResult.newCase || finalResult.retreatment || finalResult.negative || finalResult.bc || finalResult.cd;
    if (!hasFinalResultSelection) {
      missingFields.push('Final Result selection');
    }

    return missingFields;
  };

  const validateTbConclusion = (tbConclusionData) => {
    const missingFields = [];
    
    // Only require signature and recommendation
    if (!tbConclusionData?.signature || tbConclusionData.signature.trim() === '') {
      missingFields.push('Signature of PDL');
    }

    if (!tbConclusionData?.recommendation) {
      missingFields.push('Recommendation');
    }

    return missingFields;
  };

  const handleFinalSubmit = async () => {
    if (isSubmitting) return; // Prevent double submission
    setIsSubmitting(true);
    
    try {
      // Validate hr_info required fields first
      const hrInfoMissingFields = validateHrInfo(formState.basic || {});
      if (hrInfoMissingFields.length > 0) {
        setValidationPopup({
          show: true,
          title: 'Personal Information - Missing Required Fields',
          missingFields: hrInfoMissingFields,
          section: 'Personal Information'
        });
        setIsSubmitting(false);
        return;
      }

      // Validate medical history required fields
      const medicalMissingFields = validateMedicalHistory(formState.assessment || {});
      if (medicalMissingFields.length > 0) {
        setValidationPopup({
          show: true,
          title: 'Medical History - Missing Required Fields',
          missingFields: medicalMissingFields,
          section: 'Medical History'
        });
        setIsSubmitting(false);
        return;
      }

      // Validate psychiatric history required fields
      const psychiatricMissingFields = validatePsychiatricHistory(formState.psychiatric || {});
      if (psychiatricMissingFields.length > 0) {
        setValidationPopup({
          show: true,
          title: 'Psychiatric History - Missing Required Fields',
          missingFields: psychiatricMissingFields,
          section: 'Psychiatric History'
        });
        setIsSubmitting(false);
        return;
      }

      // Validate drugs history required fields
      const drugsMissingFields = validateDrugsHistory(formState.drugs || {});
      if (drugsMissingFields.length > 0) {
        setValidationPopup({
          show: true,
          title: 'Substance Use History - Missing Required Fields',
          missingFields: drugsMissingFields,
          section: 'Substance Use History'
        });
        setIsSubmitting(false);
        return;
      }

      // Validate physical examination required fields
      const physicalMissingFields = validatePhysicalExamination(formState.physical || {});
      if (physicalMissingFields.length > 0) {
        setValidationPopup({
          show: true,
          title: 'Physical Examination - Missing Required Fields',
          missingFields: physicalMissingFields,
          section: 'Physical Examination'
        });
        setIsSubmitting(false);
        return;
      }

      // Validate TB screening required fields
      const tbScreeningMissingFields = validateTbScreening(formState.tb || {});
      if (tbScreeningMissingFields.length > 0) {
        setValidationPopup({
          show: true,
          title: 'TB Screening - Missing Required Fields',
          missingFields: tbScreeningMissingFields,
          section: 'TB Screening'
        });
        setIsSubmitting(false);
        return;
      }

      // Validate TB conclusion required fields
      const tbConclusionMissingFields = validateTbConclusion(formState.tb_conclusion || {});
      if (tbConclusionMissingFields.length > 0) {
        setValidationPopup({
          show: true,
          title: 'TB Conclusion - Missing Required Fields',
          missingFields: tbConclusionMissingFields,
          section: 'TB Conclusion'
        });
        setIsSubmitting(false);
        return;
      }

      // 1. Submit hr_info (PDL Information)
      let hr_info_id;
      
      if (isEditMode) {
        // Update existing record
        console.log('Updating PDL Info:', mapHrInfoFields(formState.basic));
        const hrInfoRes = await fetch(`http://localhost:8000/api/hr-info/${recordId}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
          },
          mode: 'cors',
          body: JSON.stringify(mapHrInfoFields(formState.basic))
        });
        
        if (!hrInfoRes.ok) {
          throw new Error('Failed to update PDL Information');
        }
        hr_info_id = recordId;
      } else {
        // Create new record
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
        hr_info_id = hrInfo.id;
      }

      // Helper function for making API calls
      const submitData = async (endpoint, data, recordId = null) => {
        const method = isEditMode && recordId ? 'PUT' : 'POST';
        const url = isEditMode && recordId 
          ? `http://localhost:8000/api/${endpoint}/${recordId}`
          : `http://localhost:8000/api/${endpoint}`;
          
        const response = await fetch(url, {
          method: method,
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
          // Map the form data to match the backend's expected format
          const booleanToInt = (value) => value ? 1 : 0;
          
          const mappedMedicalData = {
            hr_info_id: hr_info_id,
            present_health_condition: formState.assessment.presentHealthCondition || '',
            pediatric_history: formState.assessment.pediatricHistory || '',
            major_adult_illnesses: formState.assessment.majorAdultIllnesses || '',
            major_surgeries: formState.assessment.majorSurgeries || '',
            serious_physical_injuries: formState.assessment.seriousInjuries || '',
            limit_in_range_of_motion: formState.assessment.limitations || '',
            medications_history: formState.assessment.medicationsHistory || '',
            history_of_transfussions: formState.assessment.transfusionHistory || '',
            mental_emotional_problems: formState.assessment.mentalEmotionalProblems || '',
            blood_type: formState.assessment.bloodType || '',
            allergies: formState.assessment.allergies || '',
            // Convert boolean values directly to 0/1
            fm_hypertension: booleanToInt(formState.assessment.familyHistory?.hypertension),
            fm_stroke: booleanToInt(formState.assessment.familyHistory?.stroke),
            fm_heartAttack: booleanToInt(formState.assessment.familyHistory?.heartAttack),
            fm_diabetes: booleanToInt(formState.assessment.familyHistory?.diabetes),
            fm_asthma: booleanToInt(formState.assessment.familyHistory?.asthma),
            fm_kidneyDisease: booleanToInt(formState.assessment.familyHistory?.kidneyDisease),
            fm_cancer: booleanToInt(formState.assessment.familyHistory?.cancer),
            fm_others: formState.assessment.otherFamilyHistory || ''
          };
          
          console.log('Medical History Data being sent:', JSON.stringify(mappedMedicalData));
          
          const medicalHistoryId = isEditMode && initialData?.medical_history?.id ? initialData.medical_history.id : null;
          const medicalHistoryResponse = await submitData('hr-a-medical-history', mappedMedicalData, medicalHistoryId);
          console.log('Medical History Response:', medicalHistoryResponse);
        } catch (error) {
          console.error('Error submitting Medical History:', error);
          console.error('Error details:', error.message);
          throw new Error('Failed to submit Medical History: ' + error.message);
        }
      }

      // 3. Submit Psychiatric History
      if (formState.psychiatric) {
        console.log('Submitting Psychiatric History:', formState.psychiatric);
        
        // Helper function to validate and format dates
        const formatDate = (dateValue) => {
          if (!dateValue || dateValue.trim() === '') return null;
          // Check if it's a valid date format (YYYY-MM-DD)
          const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
          if (dateRegex.test(dateValue)) {
            return dateValue;
          }
          return null; // Return null for invalid dates
        };

        // Map the form data to match the backend's expected format
        const mappedPsychiatricData = {
          hr_info_id: hr_info_id,
          consulted_psychiatrist: formState.psychiatric.consultationWithPsychiatrist === 'Yes' ? 1 : 0,
          consultation_date: formatDate(formState.psychiatric.consultationWhen),
          confined: formState.psychiatric.confinementInPsychiatricFacility === 'Yes' ? 1 : 0,
          confinement_date: formatDate(formState.psychiatric.confinementWhen),
          confinement_place: formState.psychiatric.consultationWhere || '',
          diagnosis: formState.psychiatric.diagnosis || '',
          medication: formState.psychiatric.medicationTaken || '',
          arv_treatment: formState.psychiatric.arvTreatment === 'Yes' ? 1 : 0,
          arv_start: formatDate(formState.psychiatric.arvTreatmentFrom),
          arv_place: formState.psychiatric.arvTreatmentPlace || '',
          lmp: formatDate(formState.psychiatric.lmp),
          g_gravida: formState.psychiatric.gravida || '',
          p_para: formState.psychiatric.parity || '',
          vaccines: formState.psychiatric.vaccines || ''
        };
        
        console.log('Mapped Psychiatric History Data:', JSON.stringify(mappedPsychiatricData));
        const psychiatricHistoryId = isEditMode && initialData?.psychiatric_history?.id ? initialData.psychiatric_history.id : null;
        await submitData('hr-a-psychiatric-history', mappedPsychiatricData, psychiatricHistoryId);
      }

      // 4. Submit Drugs History
      if (formState.drugs) {
        const mappedDrugsData = {
          hr_info_id: hr_info_id,
          alcohol_drinker: formState.drugs.alcoholDrinker === 'Yes' ? 1 : (formState.drugs.alcoholDrinker === 'No' ? 0 : null),
          alcohol_age_at_onset: formState.drugs.alcoholAgeAtOnset || null,
          use_per_week: formState.drugs.alcoholFrequencyPerWeek || null,
          type_of_drinks: formState.drugs.alcoholTypeOfDrinks || null,
          volume_of_alcohol: formState.drugs.alcoholVolumeConsumed || null,
          smoking: formState.drugs.smokingStatus || null,
          smoking_age_at_onset: formState.drugs.smokingAgeAtOnset || null,
          cigarette_a_day: formState.drugs.cigarettesPerDay || null,
          use_drugs: formState.drugs.useOfIllicitDrugs === 'Yes' ? 1 : (formState.drugs.useOfIllicitDrugs === 'No' ? 0 : null),
          drugs_age_at_onset: formState.drugs.drugsAgeAtOnset || null,
          injecting_drugs: formState.drugs.injectingDrugs === 'Yes' ? 1 : (formState.drugs.injectingDrugs === 'No' ? 0 : null),
          use_more_than_one_drugs: formState.drugs.multipleDrugsAtOnce === 'Yes' ? 1 : (formState.drugs.multipleDrugsAtOnce === 'No' ? 0 : null),
          primary_use: formState.drugs.primaryUse?.frequency || null,
          pri_frequency: formState.drugs.primaryUse?.frequency || null,
          pri_last_intake: formState.drugs.primaryUse?.lastIntake || null,
          secondary_use: formState.drugs.secondaryUse?.frequency || null,
          sec_frequency: formState.drugs.secondaryUse?.frequency || null,
          sec_last_intake: formState.drugs.secondaryUse?.lastIntake || null,
          other_use: formState.drugs.otherUse?.frequency || null,
          oth_frequency: formState.drugs.otherUse?.frequency || null,
          oth_last_intake: formState.drugs.otherUse?.lastIntake || null
        };
        
        console.log('Mapped Drugs History Data:', JSON.stringify(mappedDrugsData));
        const drugsHistoryId = isEditMode && initialData?.drugs_history?.id ? initialData.drugs_history.id : null;
        await submitData('hr-a-drugs-history', mappedDrugsData, drugsHistoryId);
      }

      // 5. Submit Physical Exam
      if (formState.physical) {
        const mappedPhysicalData = {
          hr_info_id: hr_info_id,
          temp: formState.physical.vitals?.temperature || null,
          bp: formState.physical.vitals?.bp || null,
          hr: formState.physical.vitals?.hr || null,
          rr: formState.physical.vitals?.rr || null,
          height: formState.physical.vitals?.height || null,
          weight: formState.physical.vitals?.weight || null,
          bmi: formState.physical.vitals?.bmi || null,
          general_appearance: formState.physical.findings?.[0]?.value !== null ? (formState.physical.findings[0].value ? 1 : 0) : null,
          head: formState.physical.findings?.[1]?.value !== null ? (formState.physical.findings[1].value ? 1 : 0) : null,
          neck: formState.physical.findings?.[2]?.value !== null ? (formState.physical.findings[2].value ? 1 : 0) : null,
          chest: formState.physical.findings?.[3]?.value !== null ? (formState.physical.findings[3].value ? 1 : 0) : null,
          heart: formState.physical.findings?.[4]?.value !== null ? (formState.physical.findings[4].value ? 1 : 0) : null,
          abdomen: formState.physical.findings?.[5]?.value !== null ? (formState.physical.findings[5].value ? 1 : 0) : null,
          genito_urinary: formState.physical.findings?.[6]?.value !== null ? (formState.physical.findings[6].value ? 1 : 0) : null,
          musculo_skeletal: formState.physical.findings?.[7]?.value !== null ? (formState.physical.findings[7].value ? 1 : 0) : null,
          extremities: formState.physical.findings?.[8]?.value !== null ? (formState.physical.findings[8].value ? 1 : 0) : null,
          other_findings: formState.physical.findings?.[9]?.value || null,
          detailed_findings: formState.physical.detailedFindings || null
        };
        
        console.log('Mapped Physical Exam Data:', JSON.stringify(mappedPhysicalData));
        const physicalExamId = isEditMode && initialData?.hr_b_physical_examination?.id ? initialData.hr_b_physical_examination.id : null;
        await submitData('hr-b-physical-examination', mappedPhysicalData, physicalExamId);
      }

      // 6. Submit TB Screening
      if (formState.tb) {
        // Helper function to determine remarks value
        const getRemarksValue = (remarks) => {
          if (remarks?.presumptiveTB) return 'Presumptive TB';
          if (remarks?.presumptiveDRTB) return 'Presumptive DR-TB';
          if (remarks?.notTB) return 'Not TB';
          if (remarks?.ongoing) return 'On-going TB treatment';
          if (remarks?.other) return `Other follow-up: ${remarks.otherText || ''}`;
          return null;
        };

        // Helper function to determine final result value
        const getFinalResultValue = (finalResult) => {
          if (finalResult?.newCase) return 'New Case';
          if (finalResult?.retreatment) return 'Retreatment';
          if (finalResult?.negative) return 'Negative';
          if (finalResult?.bc) return 'BC';
          if (finalResult?.cd) return 'CD';
          return null;
        };

        const mappedTbData = {
          hr_info_id: hr_info_id,
          unexplained_cough: formState.tb.checklist?.A !== null ? (formState.tb.checklist.A ? 1 : 0) : null,
          bmi_low: formState.tb.checklist?.B !== null ? (formState.tb.checklist.B ? 1 : 0) : null,
          known_medical_condition: formState.tb.checklist?.B_known !== null ? (formState.tb.checklist.B_known ? 1 : 0) : null,
          blood_streaked_sputum: formState.tb.checklist?.C_blood !== null ? (formState.tb.checklist.C_blood ? 1 : 0) : null,
          weight_loss: formState.tb.checklist?.C_weight !== null ? (formState.tb.checklist.C_weight ? 1 : 0) : null,
          persistent_fever: formState.tb.checklist?.C_fever !== null ? (formState.tb.checklist.C_fever ? 1 : 0) : null,
          xray_suggestion: formState.tb.checklist?.D !== null ? (formState.tb.checklist.D ? 1 : 0) : null,
          tb_treatment_history: formState.tb.checklist?.E !== null ? (formState.tb.checklist.E ? 1 : 0) : null,
          tb_tratment_specify: formState.tb.tbOutcome || null,
          exposure_to_tb: formState.tb.checklist?.F !== null ? (formState.tb.checklist.F ? 1 : 0) : null,
          exposure_specify: formState.tb.tbExposure || null,
          remarks: getRemarksValue(formState.tb.remarks),
          final_result: getFinalResultValue(formState.tb.finalResult),
          healht_staff_name: null // This field seems to be missing from frontend
        };
        
        console.log('Mapped TB Screening Data:', JSON.stringify(mappedTbData));
        const tbScreeningId = isEditMode && initialData?.hr_c_tb_screening?.id ? initialData.hr_c_tb_screening.id : null;
        await submitData('hr-c-tb-screening', mappedTbData, tbScreeningId);
      }

      // 7. Submit TB Conclusion
      if (formState.tb_conclusion) {
        const mappedTbConclusionData = {
          hr_info_id: hr_info_id,
          no_physical_injury: formState.tb_conclusion.findings?.noInjury ? 1 : 0,
          no_skin_markings: formState.tb_conclusion.findings?.noMarkings ? 1 : 0,
          practically_healthy: formState.tb_conclusion.conclusion ? 1 : 0,
          require_sbirt: formState.tb_conclusion.furtherExam?.sbirt ? 1 : 0,
          require_philpen: formState.tb_conclusion.furtherExam?.philpen ? 1 : 0,
          require_neuro_eval: formState.tb_conclusion.furtherExam?.neuro ? 1 : 0,
          require_ill_treatment_doc: formState.tb_conclusion.furtherExam?.allegation ? 1 : 0,
          other_impressions: formState.tb_conclusion.impressions?.[0] || null,
          recommendation: formState.tb_conclusion.recommendation || null,
          pdl_signiture: formState.tb_conclusion.signature ? 1 : 0 // Convert signature presence to boolean
        };
        
        console.log('Mapped TB Conclusion Data:', JSON.stringify(mappedTbConclusionData));
        const tbConclusionId = isEditMode && initialData?.hr_c_tb_conclusion?.id ? initialData.hr_c_tb_conclusion.id : null;
        await submitData('hr-c-tb-conclusion', mappedTbConclusionData, tbConclusionId);
      }

      // Show success popup
      setSuccessPopup({
        show: true,
        title: isEditMode ? 'Record Updated Successfully!' : 'Record Saved Successfully!',
        message: isEditMode ? 'The Health Record has been updated successfully.' : 'All Health Record data has been submitted successfully.'
      });
      
      // Navigate after showing success popup
      setTimeout(() => {
        navigate(isEditMode ? '/pdl-health-record-search' : '/');
      }, 2500);
    } catch (err) {
      setSuccessPopup({
        show: true,
        title: 'Error Occurred',
        message: 'Error submitting Health Record: ' + err.message,
        isError: true
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Close validation popup
  const closeValidationPopup = () => {
    setValidationPopup({ show: false, title: '', missingFields: [], section: '' });
  };
  
  // Close success popup
  const closeSuccessPopup = () => {
    setSuccessPopup({ show: false, title: '', message: '' });
  };

  // Navigate to specific section from validation popup
  const navigateToSection = (sectionName) => {
    const sectionMap = {
      'Personal Information': 0,
      'Medical History': 1,
      'Psychiatric History': 2,
      'Substance Use History': 3,
      'Physical Examination': 4,
      'TB Screening': 5,
      'TB Conclusion': 6
    };
    const targetStep = sectionMap[sectionName];
    if (targetStep !== undefined) {
      setStep(targetStep);
    }
    closeValidationPopup();
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'linear-gradient(135deg, #ffffff 0%, #f8f9ff 50%, #EDE8F5 100%)' }}>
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
        <div style={{ width: '100%', padding: '0 20px 32px 20px', marginTop: 24 }}>
          <button
            className="tab-button"
            style={{
              width: '100%',
              background: 'linear-gradient(90deg, #7091E6 0%, #3D52A0 100%)',
              color: 'white',
              fontWeight: 700,
              borderRadius: 14,
              padding: '18px 0',
              margin: 0,
              fontSize: 18,
              boxShadow: '0 4px 16px rgba(61,82,160,0.18)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              letterSpacing: 1,
              border: 'none',
              cursor: 'pointer',
            }}
            onClick={() => navigate('/')}
          >
            <span style={{ fontSize: 22, display: 'flex', alignItems: 'center' }}>🏠</span>
            Home
          </button>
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
          />
          <div className="hrwizard-nav-btns" style={{ marginTop: 32, display: 'flex', justifyContent: 'flex-end' }}>
            {step < formSteps.length - 1 ? (
              <button onClick={handleNext} className="next-button">Next</button>
            ) : (
              <button 
                onClick={handleFinalSubmit} 
                className="submit-button"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : (isEditMode ? 'Update Record' : 'Submit All')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Validation Popup Modal */}
      {validationPopup.show && (
        <div className="validation-modal-overlay">
          <div className="validation-modal-content">
            <div className="validation-modal-header">
              <div className="validation-warning-icon">⚠️</div>
              <h3>{validationPopup.title}</h3>
            </div>
            <div className="validation-modal-body">
              <p className="validation-message">
                Please complete the following required fields before submitting:
              </p>
              <div className="missing-fields-container">
                <ul className="missing-fields-list">
                  {validationPopup.missingFields.map((field, index) => (
                    <li key={index} className="missing-field-item">
                      <span className="field-bullet">•</span>
                      <span className="field-name">{field}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="validation-section-info">
                <span className="section-label">Section:</span>
                <span className="section-name">{validationPopup.section}</span>
              </div>
            </div>
            <div className="validation-modal-actions">
              <button 
                className="btn-go-to-section"
                onClick={() => navigateToSection(validationPopup.section)}
              >
                Go to {validationPopup.section}
              </button>
              <button 
                className="btn-close-validation"
                onClick={closeValidationPopup}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isSubmitting && (
        <div className="loading-overlay">
          <div className="loading-container">
            <div className="loading-spinner-large"></div>
            <div className="loading-text">
              <h3>{isEditMode ? 'Updating Health Record...' : 'Submitting Health Record...'}</h3>
              <p>Please wait while we process your data</p>
              <div className="loading-progress">
                <div className="progress-bar">
                  <div className="progress-fill"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Popup Modal */}
      {successPopup.show && (
        <div className="success-modal-overlay">
          <div className="success-modal-content">
            <div className={`success-modal-header ${successPopup.isError ? 'error' : 'success'}`}>
              <div className="success-icon">
                {successPopup.isError ? '❌' : '✅'}
              </div>
              <h3>{successPopup.title}</h3>
            </div>
            <div className="success-modal-body">
              <p className="success-message">{successPopup.message}</p>
            </div>
            <div className="success-modal-actions">
              <button 
                className="btn-success-ok"
                onClick={closeSuccessPopup}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HRWizard;