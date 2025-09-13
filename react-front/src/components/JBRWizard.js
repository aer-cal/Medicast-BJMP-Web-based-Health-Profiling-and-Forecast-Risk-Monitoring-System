import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import JailBookingInfo from './jbr_info';
import JBROffenses from './jbr_offenses';
import JBRParentInfo from './jbr_parent';
import JBRArrestInfo from './jbr_arrest_info';
import JBRCriminalRecords from './jbr_criminal_records';
import '../css/jbr_wizard.css';
import '../App.css';
  // Map arrest info fields to backend keys
  const mapArrestToApi = (arrest) => ({
    place_of_arrest: arrest.placeOfArrest,
    arrest_datetime: arrest.timeDateOfArrest instanceof Date ? 
      arrest.timeDateOfArrest.toISOString().slice(0, 19).replace('T', ' ') : 
      arrest.timeDateOfArrest,
    arresting_officer: arrest.arrestingOfficer,
    circumstances: arrest.circumstances,
    received_datetime: arrest.timeDateReceived instanceof Date ? 
      arrest.timeDateReceived.toISOString().slice(0, 19).replace('T', ' ') : 
      arrest.timeDateReceived,
  });
const formSteps = [
  { key: 'info', label: 'Jail Booking Report', component: JailBookingInfo },
  { key: 'offenses', label: 'Offenses', component: JBROffenses },
  { key: 'parent', label: 'Parent Information', component: JBRParentInfo },
  { key: 'arrest', label: 'Apprehension Data', component: JBRArrestInfo },
  { key: 'criminal', label: 'Criminal Records', component: JBRCriminalRecords },
];

function JBRWizard() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get edit mode data from navigation state
  const { mode, recordId, initialData } = location.state || {};
  const isEditMode = mode === 'edit';
  
  // System header time state
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update time every second for system header
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  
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

  // Clear form confirmation modal state
  const [clearFormModal, setClearFormModal] = useState({
    show: false
  });
  
  console.log('JBRWizard - Location state:', location.state);
  console.log('JBRWizard - Is edit mode:', isEditMode);
  console.log('JBRWizard - Initial data:', initialData);

  // Function to convert backend data to frontend format
  const convertBackendToFrontend = (data) => {
    if (!data) return {};

    return {
      info: {
        lastName: data.last_name || '',
        firstName: data.first_name || '',
        middleName: data.middle_name || '',
        alias: data.alias_nickname || '',
        presentAddress: data.present_address || '',
        cityProvincialAddress: data.city_prov_address || '',
        telephone: data.telephone_no || '',
        dateOfBirth: data.date_of_birth && data.date_of_birth.includes('-') ? 
          (() => {
            const parts = data.date_of_birth.split('-');
            return parts.length === 3 ? `${parts[1]}-${parts[2]}-${parts[0]}` : data.date_of_birth;
          })() : data.date_of_birth || '',
        placeOfBirth: data.place_of_birth || '',
        occupation: data.occupation || '',
        nearestRelative: data.nearest_relative || '',
        addressOfRelative: data.add_of_relative || '',
        citizenship: data.citizenship || '',
        noOfChildren: data.no_of_children || '',
        husbandWife: data.husband_wife || '',
        spouseOccupation: data.occupation_spouse || '',
        spouseAddress: data.address_spouse || '',
        spousePlaceOfBirth: data.place_of_birth_spouse || '',
        govIds: data.gsis_sss_pagibig_tan_tin_ctc_no || '',
        civilStatus: data.civil_status || '',
        prisonNo: data.prison_no || '',
        sex: data.sex || '',
        age: data.age || '',
        race: data.race || '',
        hair: data.hair || '',
        height: data.height || '',
        weight: data.weight || '',
        eyes: data.eyes || '',
        bloodType: data.blood_type || '',
        complexion: data.complexion || '',
        build: data.build || '',
        religion: data.religion || '',
        dialectSpoken: data.dialect_spoken || '',
        education: data.highest_educ_attain || '',
        skills: data.skills || '',
        gangAffiliation: data.gang_affiliation || '',
      },
      offenses: {
        rows: data.offenses ? data.offenses.map(offense => ({
          caseNo: offense.case_no || '',
          offense: offense.offense_charged || '',
        })) : [],
        courtOfOrigin: data.offenses && data.offenses[0] ? data.offenses[0].court_origin || '' : '',
      },
      parent: {
        fatherName: data.parent_info?.father_name || '',
        fatherPlaceOfBirth: data.parent_info?.father_place_of_birth || '',
        fatherOccupation: data.parent_info?.father_occupation || '',
        fatherAddress: data.parent_info?.father_address || '',
        motherName: data.parent_info?.mother_name || '',
        motherPlaceOfBirth: data.parent_info?.mother_place_of_birth || '',
        motherOccupation: data.parent_info?.mother_occupation || '',
        motherAddress: data.parent_info?.mother_address || '',
      },
      arrest: {
        placeOfArrest: data.arrest_info?.place_of_arrest || '',
        timeDateOfArrest: data.arrest_info?.arrest_datetime || '',
        arrestingOfficer: data.arrest_info?.arresting_officer || '',
        circumstances: data.arrest_info?.circumstances || '',
        timeDateReceived: data.arrest_info?.received_datetime || '',
      },
      criminal: {
        records: data.criminal_records ? data.criminal_records.map(record => ({
          caseNo: record.case_no || '',
          offense: record.offense || '',
          court: record.court || '',
          sentence: record.sentence || '',
          dateArrested: record.date_arrested || '',
          dateRelease: record.date_released || '',
          authority: record.authority_release || '',
        })) : [],
        remanded: data.rtc_records ? data.rtc_records.map(rtc => ({
          letter: rtc.letter || '',
          sc: rtc.sc || '',
          br: rtc.br || '',
        })) : [],
      },
    };
  };

  // Map parent info fields to backend keys
  const mapParentToApi = (parent) => ({
    father_name: parent.fatherName,
    father_place_of_birth: parent.fatherPlaceOfBirth,
    father_occupation: parent.fatherOccupation,
    father_address: parent.fatherAddress,
    mother_name: parent.motherName,
    mother_place_of_birth: parent.motherPlaceOfBirth,
    mother_occupation: parent.motherOccupation,
    mother_address: parent.motherAddress,
  });
  // Map offense rows to backend keys
  const mapOffensesToApi = (offenses) =>
    (offenses.rows || []).map(row => ({
      case_no: row.caseNo,
      offense_charged: row.offense,
    }));

  // Map criminal record rows to backend keys
  const mapCriminalRecordsToApi = (criminal) =>
    (criminal.records || []).map(row => ({
      case_no: row.caseNo,
      offense: row.offense,
      court: row.court,
      sentence: row.sentence,
      date_arrested: row.dateArrested instanceof Date ? row.dateArrested.toISOString().split('T')[0] : row.dateArrested,
      date_released: row.dateRelease instanceof Date ? row.dateRelease.toISOString().split('T')[0] : row.dateRelease,
      authority_release: row.authority,
    }));

  // Map RTC records to backend keys
  const mapRtcToApi = (criminal) =>
    (criminal.remanded || []).map(row => ({
      letter: row.letter,
      sc: row.sc,
      br: row.br,
    }));
  // Map camelCase form fields to snake_case for backend
  const mapInfoToApi = (info) => ({
    last_name: info.lastName,
    first_name: info.firstName,
    middle_name: info.middleName,
    alias_nickname: info.alias,
    present_address: info.presentAddress,
    city_prov_address: info.cityProvincialAddress,
    telephone_no: info.telephone,
    date_of_birth: info.dateOfBirth && info.dateOfBirth.includes('-') ? 
      (() => {
        const parts = info.dateOfBirth.split('-');
        return parts.length === 3 ? `${parts[2]}-${parts[0]}-${parts[1]}` : info.dateOfBirth;
      })() : info.dateOfBirth,
    place_of_birth: info.placeOfBirth,
    occupation: info.occupation,
    nearest_relative: info.nearestRelative,
    add_of_relative: info.addressOfRelative,
    citizenship: info.citizenship,
    no_of_children: info.noOfChildren,
    husband_wife: info.husbandWife,
    occupation_spouse: info.spouseOccupation,
    address_spouse: info.spouseAddress,
    place_of_birth_spouse: info.spousePlaceOfBirth,
    gsis_sss_pagibig_tan_tin_ctc_no: info.govIds,
    civil_status: info.civilStatus,
    prison_no: info.prisonNo,
    sex: info.sex,
    age: info.age,
    race: info.race,
    hair: info.hair,
    height: info.height,
    weight: info.weight,
    eyes: info.eyes,
    blood_type: info.bloodType,
    complexion: info.complexion,
    build: info.build,
    religion: info.religion,
    dialect_spoken: info.dialectSpoken,
    highest_educ_attain: info.education,
    skills: info.skills,
    gang_affiliation: info.gangAffiliation,
  });

  // Load step from localStorage or default to 0
  const [step, setStep] = useState(() => {
    if (isEditMode) return 0; // Always start from step 0 in edit mode
    const savedStep = localStorage.getItem('jbr-current-step');
    return savedStep ? parseInt(savedStep, 10) : 0;
  });

  // Load form state from localStorage or default empty state
  const [formState, setFormState] = useState(() => {
    if (isEditMode) {
      // In edit mode, don't load from localStorage initially
      return {
        info: {},
        offenses: {},
        parent: {},
        arrest: {},
        criminal: {},
      };
    }
    
    // Load from localStorage for new forms
    const savedFormState = localStorage.getItem('jbr-form-state');
    if (savedFormState) {
      try {
        return JSON.parse(savedFormState);
      } catch (error) {
        console.error('Error parsing saved form state:', error);
      }
    }
    
    return {
      info: {},
      offenses: {},
      parent: {},
      arrest: {},
      criminal: {},
    };
  });

  // Check if we have saved data on component mount (only for new forms)
  useEffect(() => {
    if (!isEditMode) {
      const savedFormState = localStorage.getItem('jbr-form-state');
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
              setSuccessPopup({
                show: true,
                title: 'Form Data Restored',
                message: 'Your previously entered data has been restored from your last session.'
              });
            }, 500);
          }
        } catch (error) {
          console.error('Error checking saved form state:', error);
        }
      }
    }
  }, [isEditMode]);

  // Initialize form state with data if in edit mode
  useEffect(() => {
    if (isEditMode && initialData) {
      const convertedData = convertBackendToFrontend(initialData);
      console.log('Setting form state with converted data:', convertedData);
      setFormState(convertedData);
      // Clear localStorage for edit mode to prevent conflicts
      localStorage.removeItem('jbr-form-state');
      localStorage.removeItem('jbr-current-step');
    }
  }, [isEditMode, initialData]);

  // Save form state to localStorage whenever it changes (except in edit mode)
  useEffect(() => {
    if (!isEditMode) {
      localStorage.setItem('jbr-form-state', JSON.stringify(formState));
    }
  }, [formState, isEditMode]);

  // Save current step to localStorage whenever it changes (except in edit mode)
  useEffect(() => {
    if (!isEditMode) {
      localStorage.setItem('jbr-current-step', step.toString());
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

  // Debug: Log current form state
  useEffect(() => {
    console.log('Current form state:', formState);
  }, [formState]);

  const CurrentForm = formSteps[step].component;
  const currentKey = formSteps[step].key;

  const handleFormChange = (data) => {
    setFormState(prev => ({ ...prev, [currentKey]: data }));
  };

  const handleNext = () => {
    if (step < formSteps.length - 1) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  // Final submit: send all JBR data to backend in correct order

  const handleFinalSubmit = async () => {
    if (isSubmitting) return; // Prevent double submission
    setIsSubmitting(true);
    
    try {
      // 1. Validate JBR Info
      const requiredInfoFields = [
        { field: 'lastName', label: 'Last Name' },
        { field: 'firstName', label: 'First Name' },
        { field: 'middleName', label: 'Middle Name' },
        { field: 'alias', label: 'Alias/Nickname' },
        { field: 'presentAddress', label: 'Present Address' },
        { field: 'cityProvincialAddress', label: 'City/Provincial Address' },
        { field: 'telephone', label: 'Telephone No/s' },
        { field: 'dateOfBirth', label: 'Date of Birth' },
        { field: 'placeOfBirth', label: 'Place of Birth' },
        { field: 'occupation', label: 'Occupation' },
        { field: 'nearestRelative', label: 'Nearest Relative' },
        { field: 'addressOfRelative', label: 'Address of Relative' },
        { field: 'citizenship', label: 'Citizenship' },
        { field: 'noOfChildren', label: 'No. of Children' },
        { field: 'husbandWife', label: 'Husband/Wife' },
        { field: 'spouseOccupation', label: 'Occupation (Spouse)' },
        { field: 'spouseAddress', label: 'Address (Spouse)' },
        { field: 'spousePlaceOfBirth', label: 'Place of Birth (Spouse)' },
        { field: 'govIds', label: 'GSIS/SSS/PAG-IBIG/TAN/TIN/CTC No' },
        { field: 'civilStatus', label: 'Civil Status' },
        { field: 'prisonNo', label: 'Prison No' },
        { field: 'sex', label: 'Sex' },
        { field: 'age', label: 'Age' },
        { field: 'race', label: 'Race' },
        { field: 'hair', label: 'Hair' },
        { field: 'height', label: 'Height' },
        { field: 'weight', label: 'Weight' },
        { field: 'eyes', label: 'Eyes' },
        { field: 'bloodType', label: 'Blood Type' },
        { field: 'complexion', label: 'Complexion' },
        { field: 'build', label: 'Build' },
        { field: 'religion', label: 'Religion' },
        { field: 'dialectSpoken', label: 'Dialect Spoken' },
        { field: 'education', label: 'Highest Educ\'l Attainment' },
        { field: 'skills', label: 'Skill/s' },
        { field: 'gangAffiliation', label: 'Gang Affiliation' }
      ];
      
      const missingInfoFields = [];
      for (const { field, label } of requiredInfoFields) {
        if (!formState.info[field] || formState.info[field].toString().trim() === '') {
          missingInfoFields.push(label);
        }
      }
      
      if (missingInfoFields.length > 0) {
        setValidationPopup({
          show: true,
          title: 'Jail Booking Report - Missing Required Fields',
          missingFields: missingInfoFields,
          section: 'Jail Booking Report'
        });
        setIsSubmitting(false);
        return;
      }

      // 2. Validate Offenses (at least one row, all fields filled)
      const offensesRows = formState.offenses && formState.offenses.rows ? formState.offenses.rows : [];
      const missingOffenseFields = [];
      
      if (offensesRows.length === 0) {
        missingOffenseFields.push('At least one offense record');
      } else if (offensesRows.some(row => !row.caseNo || !row.offense || row.caseNo.toString().trim() === '' || row.offense.toString().trim() === '')) {
        missingOffenseFields.push('Complete all Case No. and Offense fields in offense records');
      }
      
      if (!formState.offenses.courtOfOrigin || formState.offenses.courtOfOrigin.toString().trim() === '') {
        missingOffenseFields.push('Court of Origin');
      }
      
      if (missingOffenseFields.length > 0) {
        setValidationPopup({
          show: true,
          title: 'Offenses - Missing Required Fields',
          missingFields: missingOffenseFields,
          section: 'Offenses'
        });
        setIsSubmitting(false);
        return;
      }

      // 3. Validate Parent Info (all fields required)
      const parentFields = [
        { field: 'fatherName', label: 'Father Name' },
        { field: 'fatherPlaceOfBirth', label: 'Father Place of Birth' },
        { field: 'fatherOccupation', label: 'Father Occupation' },
        { field: 'fatherAddress', label: 'Father Address' },
        { field: 'motherName', label: 'Mother Name' },
        { field: 'motherPlaceOfBirth', label: 'Mother Place of Birth' },
        { field: 'motherOccupation', label: 'Mother Occupation' },
        { field: 'motherAddress', label: 'Mother Address' }
      ];
      
      const missingParentFields = [];
      for (const { field, label } of parentFields) {
        if (!formState.parent[field] || formState.parent[field].toString().trim() === '') {
          missingParentFields.push(label);
        }
      }
      
      if (missingParentFields.length > 0) {
        setValidationPopup({
          show: true,
          title: 'Parent Information - Missing Required Fields',
          missingFields: missingParentFields,
          section: 'Parent Information'
        });
        setIsSubmitting(false);
        return;
      }

      // 4. Validate Arrest Info (all fields required)
      const arrestFields = [
        { field: 'placeOfArrest', label: 'Place of Arrest' },
        { field: 'timeDateOfArrest', label: 'Time/Date of Arrest' },
        { field: 'arrestingOfficer', label: 'Arresting Officer' },
        { field: 'circumstances', label: 'Circumstances' },
        { field: 'timeDateReceived', label: 'Time/Date Received' }
      ];
      
      const missingArrestFields = [];
      for (const { field, label } of arrestFields) {
        const value = formState.arrest[field];
        const isEmpty = !value || (typeof value === 'string' && value.trim() === '');
        if (isEmpty) {
          missingArrestFields.push(label);
        }
      }
      
      if (missingArrestFields.length > 0) {
        setValidationPopup({
          show: true,
          title: 'Apprehension Data - Missing Required Fields',
          missingFields: missingArrestFields,
          section: 'Apprehension Data'
        });
        setIsSubmitting(false);
        return;
      }

      // 5. Validate Criminal Records (at least one row, all fields filled)
      const criminalRows = formState.criminal && formState.criminal.records ? formState.criminal.records : [];
      const missingCriminalFields = [];
      
      if (criminalRows.length === 0) {
        missingCriminalFields.push('At least one criminal record');
      } else if (criminalRows.some(row => {
        const dateArrestedEmpty = !row.dateArrested || (typeof row.dateArrested === 'string' && row.dateArrested.trim() === '');
        const dateReleaseEmpty = !row.dateRelease || (typeof row.dateRelease === 'string' && row.dateRelease.trim() === '');
        return !row.caseNo || !row.offense || !row.court || !row.sentence || dateArrestedEmpty || dateReleaseEmpty || !row.authority || 
               row.caseNo.toString().trim() === '' || row.offense.toString().trim() === '' || row.court.toString().trim() === '' || 
               row.sentence.toString().trim() === '' || row.authority.toString().trim() === '';
      })) {
        missingCriminalFields.push('Complete all fields in criminal records (Case No., Offense, Court, Sentence, Date Arrested, Date Released, Authority)');
      }
      
      if (missingCriminalFields.length > 0) {
        setValidationPopup({
          show: true,
          title: 'Criminal Records - Missing Required Fields',
          missingFields: missingCriminalFields,
          section: 'Criminal Records'
        });
        setIsSubmitting(false);
        return;
      }

      // If all validations pass, proceed to submit
      const arrestData = mapArrestToApi(formState.arrest || {});
      const criminalRecords = mapCriminalRecordsToApi(formState.criminal);
      const rtcRecords = mapRtcToApi(formState.criminal);

      let jbr_info_id;
      
      if (isEditMode) {
        // Update existing record
        const jbrInfoRes = await fetch(`/api/jbr-info/${recordId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(mapInfoToApi(formState.info)),
        });
        if (!jbrInfoRes.ok) throw new Error('Failed to update JBR Info');
        jbr_info_id = recordId;
      } else {
        // Create new record
        const jbrInfoRes = await fetch('/api/jbr-info', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(mapInfoToApi(formState.info)),
        });
        if (!jbrInfoRes.ok) throw new Error('Failed to save JBR Info');
        const jbrInfo = await jbrInfoRes.json();
        jbr_info_id = jbrInfo.id;
      }

      // 2. Submit Arrest Info
      const arrestMethod = isEditMode ? 'PUT' : 'POST';
      const arrestUrl = isEditMode ? `/api/jbr-arrest-info/${jbr_info_id}` : '/api/jbr-arrest-info';
      await fetch(arrestUrl, {
        method: arrestMethod,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...arrestData, jbr_info_id }),
      });

      // 3. Submit Offenses
      const offenses = mapOffensesToApi(formState.offenses);
      const offenseMethod = isEditMode ? 'PUT' : 'POST';
      const offenseUrl = isEditMode ? `/api/jbr-offenses/${jbr_info_id}` : '/api/jbr-offenses';
      await fetch(offenseUrl, {
        method: offenseMethod,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jbr_info_id,
          offenses,
          court_origin: formState.offenses.courtOfOrigin,
        }),
      });

      // 4. Submit Criminal Records
      const criminalMethod = isEditMode ? 'PUT' : 'POST';
      const criminalUrl = isEditMode ? `/api/jbr-criminal-records/${jbr_info_id}` : '/api/jbr-criminal-records';
      await fetch(criminalUrl, {
        method: criminalMethod,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jbr_info_id,
          records: criminalRecords,
        }),
      });

      // 5. Submit Parent Info
      const parentMethod = isEditMode ? 'PUT' : 'POST';
      const parentUrl = isEditMode ? `/api/jbr-parents/${jbr_info_id}` : '/api/jbr-parents';
      await fetch(parentUrl, {
        method: parentMethod,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...mapParentToApi(formState.parent), jbr_info_id }),
      });

      // 6. Submit RTC Records
      if (rtcRecords.length > 0) {
        const rtcMethod = isEditMode ? 'PUT' : 'POST';
        const rtcUrl = isEditMode ? `/api/jbr-rtc/${jbr_info_id}` : '/api/jbr-rtc';
        await fetch(rtcUrl, {
          method: rtcMethod,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jbr_info_id,
            remanded: rtcRecords,
          }),
        });
      }

      // Clear localStorage data after successful submission (only for new records)
      if (!isEditMode) {
        localStorage.removeItem('jbr-form-state');
        localStorage.removeItem('jbr-current-step');
      }

      // Show success popup
      setSuccessPopup({
        show: true,
        title: isEditMode ? 'Record Updated Successfully!' : 'Record Saved Successfully!',
        message: isEditMode ? 'The JBR record has been updated successfully.' : 'The JBR record has been saved successfully.'
      });
      
      // Don't auto-navigate, wait for user to click OK button
    } catch (err) {
      setSuccessPopup({
        show: true,
        title: 'Error Occurred',
        message: 'Error saving JBR record: ' + err.message,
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
    
    // Navigate to appropriate page after closing success popup
    if (successPopup.title.includes('Successfully') && !successPopup.isError) {
      navigate(isEditMode ? '/jail-booking-report-search' : '/');
    }
  };

  // Navigate to specific section from validation popup
  const navigateToSection = (sectionName) => {
    const sectionMap = {
      'Jail Booking Report': 0,
      'Offenses': 1,
      'Parent Information': 2,
      'Apprehension Data': 3,
      'Criminal Records': 4
    };
    const targetStep = sectionMap[sectionName];
    if (targetStep !== undefined) {
      setStep(targetStep);
    }
    closeValidationPopup();
  };

  // Clear form data function
  const clearFormData = () => {
    setClearFormModal({ show: true });
  };

  // Confirm clear form data
  const confirmClearFormData = () => {
    // Reset form state
    const emptyState = {
      info: {},
      offenses: {},
      parent: {},
      arrest: {},
      criminal: {},
    };
    setFormState(emptyState);
    setStep(0);
    
    // Clear localStorage
    localStorage.removeItem('jbr-form-state');
    localStorage.removeItem('jbr-current-step');
    
    // Close modal
    setClearFormModal({ show: false });
    
    // Show success message
    setSuccessPopup({
      show: true,
      title: 'Form Cleared',
      message: 'All form data has been cleared successfully.'
    });
  };

  // Cancel clear form data
  const cancelClearFormData = () => {
    setClearFormModal({ show: false });
  };

  return (
    <div className="jbr-wizard-container dark-mode">
      {/* System Header - Same as App.js */}
      <header className="system-header">
        <div className="header-left">
          <div className="system-logo">
            <img src="/BJMPRO-CAR.png" alt="BJMP CAR Logo" className="system-logo-img" />
            <div className="system-title">
              <h1>BJMP Management System</h1>
              <p>Bureau of Jail Management and Penology</p>
            </div>
          </div>
        </div>
        <div className="header-right">
          <div className="system-info">
            <div className="system-time">{currentTime.toLocaleTimeString()}</div>
            <div className="system-user">Administrator</div>
          </div>
          <div className="profile-section">
            <div className="profile-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="currentColor"/>
                <path d="M12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16 14 12 14Z" fill="currentColor"/>
              </svg>
            </div>
          </div>
        </div>
      </header>

      {/* Auto-save indicator */}
      {!isEditMode && showAutoSaveIndicator && (
        <div className="auto-save-indicator">
          <span className="auto-save-icon">💾</span>
          <span className="auto-save-text">Auto-saved</span>
        </div>
      )}
      
      {/* JBR Content Wrapper */}
      <div className="jbr-content-wrapper">
        <div className="jbr-info-sidebar jbr-sidebar">
          <div className="jbr-sidebar-inner">
            <button
              className="tab-button home-tab-button"
              onClick={() => navigate('/')}
              title="Home"
            >
              Home
            </button>
            {formSteps.map((stepObj, idx) => (
              <button
                key={stepObj.key}
                className={`tab-button${step === idx ? ' active' : ''} ${idx !== formSteps.length - 1 ? 'jbr-step-button' : ''}`}
                onClick={() => setStep(idx)}
              >
                {stepObj.label}
              </button>
            ))}
          </div>
        </div>
        <div className="jbr-main-content">
          <div className="form-container">
            {/* Only render the form fields, not any internal Back button */}
            <CurrentForm
            data={formState[currentKey]}
          onChange={handleFormChange}
          initialData={formState[currentKey]}
          isEditMode={isEditMode}
          isDarkMode={true}
        />
          <div className="jbrwizard-nav-btns jbr-nav-buttons">
            {!isEditMode && (
              <button 
                onClick={clearFormData} 
                className="clear-form-button"
                title="Clear all form data"
              >
                Clear Form
              </button>
            )}
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0' }}>
              {/* Back Button - Only show when not on first step, positioned right beside next button */}
              {step > 0 && (
                <button 
                  onClick={handleBack} 
                  className="back-button"
                  title="Go to previous step"
                  style={{ 
                    borderTopRightRadius: 0, 
                    borderBottomRightRadius: 0,
                    marginRight: 0
                  }}
                >
                  <span style={{ marginRight: 6, fontSize: 16 }}>←</span>
                  Back
                </button>
              )}
              
              {/* Next/Submit Button */}
              {step < formSteps.length - 1 ? (
                <button 
                  onClick={handleNext} 
                  className="next-button"
                  style={{ 
                    borderTopLeftRadius: step > 0 ? 0 : 14, 
                    borderBottomLeftRadius: step > 0 ? 0 : 14,
                    marginLeft: 0
                  }}
                >
                  Next
                  <span style={{ marginLeft: 6, fontSize: 16 }}>→</span>
                </button>
              ) : (
                <button 
                  onClick={handleFinalSubmit} 
                  className="submit-button"
                  disabled={isSubmitting}
                  style={{ 
                    borderTopLeftRadius: step > 0 ? 0 : 14, 
                    borderBottomLeftRadius: step > 0 ? 0 : 14,
                    marginLeft: 0
                  }}
                >
                  {isSubmitting ? 'Submitting...' : (isEditMode ? 'Update Record' : 'Submit All')}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      {/* End of jbr-content-wrapper */}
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
              <h3>{isEditMode ? 'Updating JBR Record...' : 'Submitting JBR Record...'}</h3>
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

export default JBRWizard;
