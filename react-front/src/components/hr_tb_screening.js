import React from 'react';
import '../css/hr_tb_screening.css';


function TBScreening({ values = {}, onChange }) {
  // Destructure or default the values for each section
  const checklist = values.checklist || {
    A: null,
    B: null,
    B_known: null,
    C_blood: null,
    C_weight: null,
    C_fever: null,
    D: null,
    E: null,
    F: null,
  };
  const remarks = values.remarks || {
    presumptiveTB: false,
    presumptiveDRTB: false,
    notTB: false,
    ongoing: false,
    other: false,
    otherText: ''
  };
  const finalResult = values.finalResult || {
    newCase: false,
    retreatment: false,
    negative: false,
    bc: false,
    cd: false
  };
  const tbOutcome = values.tbOutcome || '';
  const tbExposure = values.tbExposure || '';

  // Handlers update the parent wizard state
  const handleChecklist = (key, value) => {
    onChange && onChange({
      ...values,
      checklist: { ...checklist, [key]: value }
    });
  };
  const handleRemarks = (key, value) => {
    onChange && onChange({
      ...values,
      remarks: { ...remarks, [key]: value }
    });
  };
  // handleFinalResult removed (was unused)
  const handleTbOutcome = (val) => {
    onChange && onChange({
      ...values,
      tbOutcome: val
    });
  };
  const handleTbExposure = (val) => {
    onChange && onChange({
      ...values,
      tbExposure: val
    });
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    // Let wizard handle submit
  };

  return (
    <div className="form-container">
      <form onSubmit={handleSubmit} autoComplete="off">
          <div className="tb-checklist">
            {/* Checklist Header */}
            <div className="tb-row tb-header-row">
              <div className="tb-label"></div>
              <div className="tb-radio tb-radio-header">Yes</div>
              <div className="tb-radio tb-radio-header">No</div>
            </div>
            {/* Checklist Items */}
            <div className="tb-row">
              <div className="tb-label">A. Unexplained cough, any duration</div>
              <div className="tb-radio"><input type="radio" name="A" checked={checklist.A === true} onChange={() => handleChecklist('A', true)} /></div>
              <div className="tb-radio"><input type="radio" name="A" checked={checklist.A === false} onChange={() => handleChecklist('A', false)} /></div>
            </div>
            <div className="tb-row">
              <div className="tb-label">B. BMI {'<'} 18.5</div>
              <div className="tb-radio"><input type="radio" name="B" checked={checklist.B === true} onChange={() => handleChecklist('B', true)} /></div>
              <div className="tb-radio"><input type="radio" name="B" checked={checklist.B === false} onChange={() => handleChecklist('B', false)} /></div>
            </div>
            <div className="tb-row">
              <div className="tb-label">Known medical conditions<br /><span className="tb-note">(Clinical High-risk Groups: HIV/AIDS, diabetes, end-stage renal disease, cancer, connective tissue diseases, autoimmune diseases, silicosis, gastrectomy, solid organ transplantation, prolonged systemic steroids)</span></div>
              <div className="tb-radio"><input type="radio" name="B_known" checked={checklist.B_known === true} onChange={() => handleChecklist('B_known', true)} /></div>
              <div className="tb-radio"><input type="radio" name="B_known" checked={checklist.B_known === false} onChange={() => handleChecklist('B_known', false)} /></div>
            </div>
            {/* C. Section - Three checklist items */}
            <div className="tb-row">
              <div className="tb-label">C. Blood-streaked sputum</div>
              <div className="tb-radio"><input type="radio" name="C_blood" checked={checklist.C_blood === true} onChange={() => handleChecklist('C_blood', true)} /></div>
              <div className="tb-radio"><input type="radio" name="C_blood" checked={checklist.C_blood === false} onChange={() => handleChecklist('C_blood', false)} /></div>
            </div>
            <div className="tb-row">
              <div className="tb-label">Weight loss or BMI {'<'} 18.5</div>
              <div className="tb-radio"><input type="radio" name="C_weight" checked={checklist.C_weight === true} onChange={() => handleChecklist('C_weight', true)} /></div>
              <div className="tb-radio"><input type="radio" name="C_weight" checked={checklist.C_weight === false} onChange={() => handleChecklist('C_weight', false)} /></div>
            </div>
            <div className="tb-row">
              <div className="tb-label">Persistent fever</div>
              <div className="tb-radio"><input type="radio" name="C_fever" checked={checklist.C_fever === true} onChange={() => handleChecklist('C_fever', true)} /></div>
              <div className="tb-radio"><input type="radio" name="C_fever" checked={checklist.C_fever === false} onChange={() => handleChecklist('C_fever', false)} /></div>
            </div>
            <div className="tb-row">
              <div className="tb-label">D. Chest x-ray suggestive of TB</div>
              <div className="tb-radio"><input type="radio" name="D" checked={checklist.D === true} onChange={() => handleChecklist('D', true)} /></div>
              <div className="tb-radio"><input type="radio" name="D" checked={checklist.D === false} onChange={() => handleChecklist('D', false)} /></div>
            </div>
            <div className="tb-row">
              <div className="tb-label">E. History of previous TB treatment<br />
                <input
                  type="text"
                  className="tb-input"
                  placeholder="If outcome known, specify"
                  value={checklist.E === true ? tbOutcome : ''}
                  onChange={e => handleTbOutcome(e.target.value)}
                  disabled={checklist.E !== true}
                />
              </div>
              <div className="tb-radio"><input type="radio" name="E" checked={checklist.E === true} onChange={() => handleChecklist('E', true)} /></div>
              <div className="tb-radio"><input type="radio" name="E" checked={checklist.E === false} onChange={() => handleChecklist('E', false)} /></div>
            </div>
            <div className="tb-row">
              <div className="tb-label">F. Exposure to TB case<br />
                <input
                  type="text"
                  className="tb-input"
                  placeholder="If known, specify"
                  value={checklist.F === true ? tbExposure : ''}
                  onChange={e => handleTbExposure(e.target.value)}
                  disabled={checklist.F !== true}
                />
              </div>
              <div className="tb-radio"><input type="radio" name="F" checked={checklist.F === true} onChange={() => handleChecklist('F', true)} /></div>
              <div className="tb-radio"><input type="radio" name="F" checked={checklist.F === false} onChange={() => handleChecklist('F', false)} /></div>
            </div>
          </div>

          {/* Remarks and Results */}
          <div className="tb-remarks-results">
            <div className="tb-remarks">
              <label>Remarks:</label>
              <div className="tb-checkbox-row">
                <label><input type="radio" name="remarks" checked={remarks.presumptiveTB} onChange={() => onChange({ ...values, remarks: { presumptiveTB: true, presumptiveDRTB: false, notTB: false, ongoing: false, other: false, otherText: '' } })} /> Presumptive TB</label>
                <label><input type="radio" name="remarks" checked={remarks.presumptiveDRTB} onChange={() => onChange({ ...values, remarks: { presumptiveTB: false, presumptiveDRTB: true, notTB: false, ongoing: false, other: false, otherText: '' } })} /> Presumptive DR-TB</label>
                <label><input type="radio" name="remarks" checked={remarks.notTB} onChange={() => onChange({ ...values, remarks: { presumptiveTB: false, presumptiveDRTB: false, notTB: true, ongoing: false, other: false, otherText: '' } })} /> Not TB</label>
                <label><input type="radio" name="remarks" checked={remarks.ongoing} onChange={() => onChange({ ...values, remarks: { presumptiveTB: false, presumptiveDRTB: false, notTB: false, ongoing: true, other: false, otherText: '' } })} /> On-going TB treatment <span className="tb-note">(Ask for NTP Referral Form)</span></label>
                <label><input type="radio" name="remarks" checked={remarks.other} onChange={() => onChange({ ...values, remarks: { presumptiveTB: false, presumptiveDRTB: false, notTB: false, ongoing: false, other: true, otherText: remarks.otherText } })} /> Other follow-up, specify: <input type="text" className="tb-input" value={remarks.otherText} onChange={e => handleRemarks('otherText', e.target.value)} disabled={!remarks.other} /></label>
              </div>
            </div>
            <div className="tb-final-result">
              <label>Final Result:</label>
              <div className="tb-checkbox-row">
                <label><input type="radio" name="finalResult" checked={finalResult.newCase} onChange={() => onChange({ ...values, finalResult: { newCase: true, retreatment: false, negative: false, bc: false, cd: false } })} /> New Case</label>
                <label><input type="radio" name="finalResult" checked={finalResult.retreatment} onChange={() => onChange({ ...values, finalResult: { newCase: false, retreatment: true, negative: false, bc: false, cd: false } })} /> Retreatment</label>
                <label><input type="radio" name="finalResult" checked={finalResult.negative} onChange={() => onChange({ ...values, finalResult: { newCase: false, retreatment: false, negative: true, bc: false, cd: false } })} /> Negative</label>
                <label><input type="radio" name="finalResult" checked={finalResult.bc} onChange={() => onChange({ ...values, finalResult: { newCase: false, retreatment: false, negative: false, bc: true, cd: false } })} /> BC</label>
                <label><input type="radio" name="finalResult" checked={finalResult.cd} onChange={() => onChange({ ...values, finalResult: { newCase: false, retreatment: false, negative: false, bc: false, cd: true } })} /> CD</label>
              </div>
            </div>
          </div>

          {/* Presumptive TB/DR-TB Info */}
          <div className="tb-info-box">
            <strong>Presumptive TB if:</strong>
            <ul>
              <li>Unexplained cough of any duration (A) with/without other signs/symptoms (C) or risk factors (B).</li>
              <li>X-ray suggestive of TB (D)</li>
              <li>If with any other signs/symptoms (C) or risk factors (B), refer to physician.</li>
              <li>In absence of physician, you may consider presumptive TB.</li>
            </ul>
            <strong>Presumptive DR-TB if:</strong>
            <ul>
              <li>Presumptive TB with previous treatment (E)</li>
              <li>Presumptive TB with exposure to known active DR-TB case (F)</li>
            </ul>
          </div>


    </form>
  </div>
  );
}

export default TBScreening; 