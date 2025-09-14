
import React from 'react';
import '../css/jbr_info.css';
import '../css/jbr_offenses.css';

function JBROffenses({ data = {}, onChange, initialData = {}, isDarkMode = false }) {
  const rows = data?.rows && data.rows.length > 0 ? data.rows : [{ caseNo: '', offense: '' }];
  const courtOfOrigin = data?.courtOfOrigin || '';

  const handleRowChange = (idx, field, value) => {
    const updated = rows.map((row, i) => i === idx ? { ...row, [field]: value } : row);
    if (onChange) onChange({ rows: updated, courtOfOrigin });
  };

  const addRow = () => {
    if (onChange) onChange({ rows: [...rows, { caseNo: '', offense: '' }], courtOfOrigin });
  };

  const deleteRow = (idx) => {
    if (rows.length === 1) return;
    const updated = rows.filter((_, i) => i !== idx);
    if (onChange) onChange({ rows: updated, courtOfOrigin });
  };

  const handleCourtChange = (e) => {
    if (onChange) onChange({ rows, courtOfOrigin: e.target.value });
  };

  return (
    <div className="jail-booking-container">
      <div className="content-wrapper">
        {/* Criminal Cases Section */}
        <div className="form-section">
          <div className="section-header">
            <div className="section-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 6.5a5 5 0 1 1 0 0 5 5 0 0 1 0 0z" stroke="currentColor" strokeWidth="2"/>
                <path d="M12 6.5a5 5 0 1 1 0 0 5 5 0 0 1 0 0z" stroke="currentColor" strokeWidth="2"/>
                <path d="M17 20.5H7A4 4 0 0 1 7 12.5h10a4 4 0 0 1 0 8z" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <h2 className="section-title">Criminal Cases & Offenses</h2>
          </div>

          <div className="offenses-grid">
            {rows.map((row, idx) => (
              <div key={idx} className="offense-card">
                <div className="offense-card-header">
                  <div className="offense-number">
                    <span className="case-label">Case {String.fromCharCode(65 + idx)}</span>
                    {rows.length > 1 && (
                      <button
                        type="button"
                        className="delete-offense-btn"
                        onClick={() => deleteRow(idx)}
                        title="Remove this case"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
                
                <div className="offense-fields">
                  <div className="form-group">
                    <label className="form-label with-icon">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2"/>
                        <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                      Criminal Case No.
                    </label>
                    <input
                      type="text"
                      name={`crimCaseNo${String.fromCharCode(65 + idx)}`}
                      value={row.caseNo}
                      onChange={e => handleRowChange(idx, 'caseNo', e.target.value)}
                      className="form-input"
                      placeholder="Enter case number"
                      autoComplete="off"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label with-icon">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 6.5a5 5 0 1 1 0 0 5 5 0 0 1 0 0z" stroke="currentColor" strokeWidth="2"/>
                        <path d="M17 20.5H7A4 4 0 0 1 7 12.5h10a4 4 0 0 1 0 8z" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                      Offense Charged
                    </label>
                    <input
                      type="text"
                      name={`offense${String.fromCharCode(65 + idx)}`}
                      value={row.offense}
                      onChange={e => handleRowChange(idx, 'offense', e.target.value)}
                      className="form-input"
                      placeholder="Enter offense description"
                      autoComplete="off"
                    />
                  </div>
                </div>
              </div>
            ))}
            
            <div className="add-case-card">
              <button
                type="button"
                className="add-case-btn"
                onClick={addRow}
              >
                <div className="add-icon">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" strokeWidth="2"/>
                    <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </div>
                <span>Add New Case</span>
              </button>
            </div>
          </div>
        </div>

        {/* Court Information Section */}
        <div className="form-section">
          <div className="section-header">
            <div className="section-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" stroke="currentColor" strokeWidth="2"/>
                <path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <h2 className="section-title">Court Information</h2>
          </div>

          <div className="form-grid">
            <div className="form-row single-column">
              <div className="form-group">
                <label className="form-label with-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" stroke="currentColor" strokeWidth="2"/>
                    <path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  Court of Origin
                </label>
                <input 
                  type="text" 
                  name="courtOfOrigin" 
                  value={courtOfOrigin} 
                  onChange={handleCourtChange} 
                  className="form-input"
                  placeholder="Enter court name or jurisdiction"
                  autoComplete="off"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default JBROffenses;
