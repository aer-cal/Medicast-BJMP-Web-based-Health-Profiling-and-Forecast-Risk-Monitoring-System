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
          
          const medicalHistoryResponse = await submitData('hr-a-medical-history', mappedMedicalData);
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
        await submitData('hr-a-psychiatric-history', mappedPsychiatricData);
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
        await submitData('hr-a-drugs-history', mappedDrugsData);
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
        await submitData('hr-b-physical-examination', mappedPhysicalData);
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
        await submitData('hr-c-tb-screening', mappedTbData);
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
        await submitData('hr-c-tb-conclusion', mappedTbConclusionData);
      }

      alert('All Health Record data submitted!');
      navigate('/');
    } catch (err) {
      alert('Error submitting Health Record: ' + err.message);
    }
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
              <button onClick={handleFinalSubmit} className="submit-button">Submit All</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HRWizard;