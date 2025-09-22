import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import JailBookingInfo from './jbr_info';
import JBROffenses from './jbr_offenses';
import JBRParentInfo from './jbr_parent';
import JBRArrestInfo from './jbr_arrest_info';
import JBRCriminalRecords from './jbr_criminal_records';
import styles from '../css-isolated/jbr_wizard.module.css';
  // Map arrest info fields to backend keys
  const mapArrestToApi = (arrest) => {
    // Helper function to format datetime for MySQL
    const formatDateTimeForMySQL = (dateValue) => {
      if (!dateValue) return null;
      
      let date;
      if (dateValue instanceof Date) {
        date = dateValue;
      } else if (typeof dateValue === 'string') {
        date = new Date(dateValue);
      } else {
        return null;
      }
      
      // Check if date is valid
      if (isNaN(date.getTime())) return null;
      
      // Format as MySQL datetime: YYYY-MM-DD HH:MM:SS
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    };

    return {
      place_of_arrest: arrest.placeOfArrest,
      arrest_datetime: formatDateTimeForMySQL(arrest.timeDateOfArrest),
      arresting_officer: arrest.arrestingOfficer,
      circumstances: arrest.circumstances,
      received_datetime: formatDateTimeForMySQL(arrest.timeDateReceived),
    };
  };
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
  
  // Validation modal state
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [missingFields, setMissingFields] = useState([]);
  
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
  
  // Removed console.log statements to prevent layout shifts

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
  const mapCriminalRecordsToApi = (criminal) => {
    // Helper function to format date for MySQL (DATE format)
    const formatDateForMySQL = (dateValue) => {
      if (!dateValue) return null;
      
      let date;
      if (dateValue instanceof Date) {
        date = dateValue;
      } else if (typeof dateValue === 'string') {
        date = new Date(dateValue);
      } else {
        return null;
      }
      
      // Check if date is valid
      if (isNaN(date.getTime())) return null;
      
      // Format as MySQL date: YYYY-MM-DD
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      
      return `${year}-${month}-${day}`;
    };

    return (criminal.records || []).map(row => ({
      case_no: row.caseNo,
      offense: row.offense,
      court: row.court,
      sentence: row.sentence,
      date_arrested: formatDateForMySQL(row.dateArrested),
      date_released: formatDateForMySQL(row.dateRelease),
      authority_release: row.authority,
    }));
  };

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
      // Setting form state with converted data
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

  // Removed debug useEffect to prevent layout shifts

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
    console.log('Submit button clicked!'); // Debug log
    console.log('Current form state:', formState); // Debug log
    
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
        console.log('Validation failed - missing info fields:', missingInfoFields);
        showValidationError(missingInfoFields.map(field => ({
          field: field,
          section: 'Jail Booking Report'
        })));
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
        showValidationError(missingOffenseFields.map(field => ({
          field: field,
          section: 'Offenses'
        })));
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
        showValidationError(missingParentFields.map(field => ({
          field: field,
          section: 'Parent Information'
        })));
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
        showValidationError(missingArrestFields.map(field => ({
          field: field,
          section: 'Apprehension Data'
        })));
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
        showValidationError(missingCriminalFields.map(field => ({
          field: field,
          section: 'Criminal Records'
        })));
        setIsSubmitting(false);
        return;
      }

      // 6. Validate RTC Records (Remarked to RTC) - at least one row with all fields filled
      const rtcRows = formState.criminal && formState.criminal.remanded ? formState.criminal.remanded : [];
      const missingRtcFields = [];
      
      if (rtcRows.length === 0) {
        missingRtcFields.push('At least one RTC record (Remarked to RTC)');
      } else if (rtcRows.some(row => {
        return !row.letter || !row.sc || !row.br || 
               row.letter.toString().trim() === '' || row.sc.toString().trim() === '' || row.br.toString().trim() === '';
      })) {
        missingRtcFields.push('Complete all fields in RTC records (Letter, SC, BR)');
      }
      
      if (missingRtcFields.length > 0) {
        showValidationError(missingRtcFields.map(field => ({
          field: field,
          section: 'Criminal Records'
        })));
        setIsSubmitting(false);
        return;
      }

      // If all validations pass, proceed to submit
      const arrestData = mapArrestToApi(formState.arrest || {});
      const criminalRecords = mapCriminalRecordsToApi(formState.criminal);
      const rtcRecords = mapRtcToApi(formState.criminal);

      // Debug: Log formatted data
      console.log('Formatted arrest data:', arrestData);
      console.log('Formatted criminal records:', criminalRecords);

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

  const showValidationError = (missing) => {
    setMissingFields(missing);
    setShowValidationModal(true);
  };

  const goToSection = (sectionName) => {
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
    setShowValidationModal(false);
  };
  
  // Close success popup
  const closeSuccessPopup = () => {
    setSuccessPopup({ show: false, title: '', message: '' });
    
    // Navigate to appropriate page after closing success popup
    if (successPopup.title.includes('Successfully') && !successPopup.isError) {
      navigate(isEditMode ? '/jail-booking-report-search' : '/');
    }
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
    <div className={`${styles.jbrWizardContainer} ${styles.darkMode}`}>
      {/* System Header - Same as HR Wizard */}
      <header className={styles.systemHeader}>
        <div className={styles.headerLeft}>
          <div className={styles.systemLogo}>
            <img src="/BJMPRO-CAR.png" alt="BJMP CAR Logo" className={styles.systemLogoImg} />
            <div className={styles.systemTitle}>
              <h1>BJMP Management System</h1>
              <p>Bureau of Jail Management and Penology</p>
            </div>
          </div>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.systemInfo}>
            <div className={styles.systemTime}>{currentTime.toLocaleTimeString()}</div>
            <div className={styles.systemUser}>Administrator</div>
          </div>
          <div className={styles.profileSection}>
            <div className={styles.profileIcon}>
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
        <div className={styles.autoSaveIndicator}>
          <span className={styles.autoSaveIcon}>💾</span>
          <span className={styles.autoSaveText}>Auto-saved</span>
        </div>
      )}
      
      {/* JBR Content Wrapper - Match HR wizard layout */}
      <div className={styles.hrContentWrapper}>
        {/* Sidebar Navigation - Match HR wizard structure */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarSection}>
            <div className={styles.sidebarTitle}>Navigation</div>
            <ul className={styles.sidebarMenu}>
              <li className={styles.sidebarItem}>
                <button
                  type="button"
                  className={styles.sidebarLink}
                  onClick={() => navigate('/')}
                  title="Home"
                >
                  <svg className={styles.sidebarIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 12L5 10M5 10L12 3L19 10M5 10V20C5 20.5523 5.44772 21 6 21H9M19 10L21 12M19 10V20C19 20.5523 18.5523 21 18 21H15M9 21C9.55228 21 10 20.5523 10 20V16C10 15.4477 10.4477 15 11 15H13C13.5523 15 14 15.4477 14 16V20C14 20.5523 14.4477 21 15 21M9 21H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Home
                </button>
              </li>
            </ul>
          </div>
          
          <div className={styles.sidebarSection}>
            <div className={styles.sidebarTitle}>Booking Steps</div>
            <ul className={styles.sidebarMenu}>
              {formSteps.map((stepObj, idx) => (
                <li key={stepObj.key} className={styles.sidebarItem}>
                  <button
                    type="button"
                    className={`${styles.sidebarLink}${step === idx ? ` ${styles.active}` : ''}`}
                    onClick={() => setStep(idx)}
                  >
                    <svg className={styles.sidebarIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      {idx === 0 && (
                        <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12ZM12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16.4183 14 12 14Z" stroke="currentColor" strokeWidth="2"/>
                      )}
                      {idx === 1 && (
                        <path d="M14 13L10 17L8 15M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      )}
                      {idx === 2 && (
                        <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21M23 21V19C23 18.1645 22.7155 17.3541 22.2094 16.7007C21.7033 16.0473 20.9941 15.5899 20.2 15.4M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 18.9972 6.11683 18.9972 7.005C18.9972 7.89317 18.7122 8.75608 18.1676 9.45768C17.623 10.1593 16.8604 10.6597 16 10.88" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      )}
                      {idx === 3 && (
                        <path d="M12 22S8 18 8 12V7L12 5L16 7V12C16 18 12 22 12 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      )}
                      {idx === 4 && (
                        <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2ZM14 2L14 8L20 8M16 13L8 13M16 17L8 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      )}
                    </svg>
                    {stepObj.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Main Content Area - Match HR wizard */}
        <main className={styles.mainContent}>
          <div className={styles.contentHeader}>
            <div className={styles.headerContent}>
              <div className={styles.headerText}>
                <h1 className={styles.pageTitle}>Jail Booking Report - {formSteps[step].label}</h1>
                <p className={styles.pageSubtitle}>Complete the booking information step by step</p>
              </div>
            </div>
          </div>

          <div className={styles.formContainer}>
            {/* Only render the form fields, not any internal Back button */}
            <CurrentForm
              data={formState[currentKey]}
              onChange={handleFormChange}
              initialData={formState[currentKey]}
              isEditMode={isEditMode}
              isDarkMode={true}
            />
            
            <div className={`${styles.hrwizardNavBtns} ${styles.jbrNavButtons}`}>
              {!isEditMode && (
                <button 
                  onClick={clearFormData} 
                  className={styles.clearFormButton}
                  title="Clear all form data"
                >
                  Clear Form
                </button>
              )}
              <div className={styles.jbrNavBtnGroup}>
                {step > 0 && (
                  <button 
                    onClick={handleBack} 
                    className={styles.jbrNavBtn}
                    title="Go to previous step"
                    style={{ marginRight: '16px' }}
                  >
                    <span className={`${styles.navArrow} ${styles.navArrowLeft}`}>&#8592;</span>
                    Back
                  </button>
                )}
                {step < formSteps.length - 1 ? (
                  <button 
                    onClick={handleNext} 
                    className={`${styles.jbrNavBtn} ${styles.jbrNavBtnBlue}`}
                  >
                    Next
                    <span className={`${styles.navArrow} ${styles.navArrowRight}`}>&#8594;</span>
                  </button>
                ) : (
                  <button 
                    onClick={(e) => {
                      console.log('Submit button clicked - event:', e);
                      handleFinalSubmit();
                    }} 
                    className={`${styles.jbrNavBtn} ${styles.jbrNavBtnBlue}`}
                    disabled={isSubmitting}
                    type="button"
                  >
                    {isSubmitting ? 'Submitting...' : (isEditMode ? 'Update Record' : 'Submit All')}
                  </button>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Validation Modal */}
      {showValidationModal && (
        <div className={styles.validationModalOverlay}>
          <div className={styles.validationModalContent}>
            <div className={styles.validationModalHeader}>
              <div className={styles.validationWarningIcon}>⚠️</div>
              <h3>Required Fields Missing</h3>
            </div>
            <div className={styles.validationModalBody}>
              <div className={styles.validationMessage}>
                Please fill in the following required fields:
              </div>
              <div className={styles.validationSectionInfo}>
                <span className={styles.sectionLabel}>Section:</span>
                <span className={styles.sectionName}>{missingFields[0]?.section}</span>
              </div>
              <div className={styles.missingFieldsContainer}>
                <ul className={styles.missingFieldsList}>
                  {missingFields.map((field, index) => (
                    <li key={index} className={styles.missingFieldItem}>
                      <span className={styles.fieldBullet}>•</span>
                      <span className={styles.fieldName}>{field.field}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className={styles.validationModalActions}>
              <button 
                onClick={() => goToSection(missingFields[0]?.section)}
                className={styles.btnGoToSection}
              >
                Go to {missingFields[0]?.section}
              </button>
              <button 
                onClick={() => setShowValidationModal(false)}
                className={styles.btnCloseValidation}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isSubmitting && (
        <div className={styles.loadingOverlay}>
          <div className={styles.loadingContainer}>
            <div className={styles.loadingSpinnerLarge}></div>
            <div className={styles.loadingText}>
              <h3>{isEditMode ? 'Updating JBR Record...' : 'Submitting JBR Record...'}</h3>
              <p>Please wait while we process your data</p>
              <div className={styles.loadingProgress}>
                <div className={styles.progressBar}>
                  <div className={styles.progressFill}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Success Popup Modal */}
      {successPopup.show && (
        <div className={styles.successModalOverlay}>
          <div className={styles.successModalContent}>
            <div className={`${styles.successModalHeader} ${successPopup.isError ? styles.error : styles.success}`}>
              <div className={styles.successIcon}>
                {successPopup.isError ? '❌' : '✅'}
              </div>
              <h3>{successPopup.title}</h3>
            </div>
            <div className={styles.successModalBody}>
              <p className={styles.successMessage}>{successPopup.message}</p>
            </div>
            <div className={styles.successModalActions}>
              <button 
                className={styles.btnSuccessOk}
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
        <div className={styles.clearFormModalOverlay}>
          <div className={styles.clearFormModalContent}>
            <div className={styles.clearFormModalHeader}>
              <div className={styles.clearFormWarningIcon}>⚠️</div>
              <h3>Clear All Form Data</h3>
            </div>
            <div className={styles.clearFormModalBody}>
              <p className={styles.clearFormMessage}>
                Are you sure you want to clear all form data? This action cannot be undone.
              </p>
              <div className={styles.clearFormWarning}>
                <span className={styles.warningBullet}>•</span>
                <span>All entered information will be permanently lost</span>
              </div>
              <div className={styles.clearFormWarning}>
                <span className={styles.warningBullet}>•</span>
                <span>You will need to start over from the beginning</span>
              </div>
            </div>
            <div className={styles.clearFormModalActions}>
              <button 
                className={styles.btnCancelClear}
                onClick={cancelClearFormData}
              >
                Cancel
              </button>
              <button 
                className={styles.btnConfirmClear}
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
