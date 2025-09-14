 
 import React from 'react';
import '../css/hr_info.css';

// Stateless, wizard-compatible HR Info step
function HRInfo({ values = {}, onChange, onSubmit, isDarkMode = false }) {
  // Handler to update wizard state for all fields
  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    if (name === 'finalRemarks') {
      onChange && onChange({
        ...values,
        finalRemarks: value
      });
    } else {
      onChange && onChange({
        ...values,
        [name]: type === 'checkbox' ? checked : value
      });
    }
  };

  // Image upload state and handler
  const [photoPreview, setPhotoPreview] = React.useState(values.photoUrl || null);

  // Update photo preview when values.photoUrl changes (for edit mode and clear form)
  React.useEffect(() => {
    if (values.photoUrl) {
      setPhotoPreview(values.photoUrl);
    } else {
      // Reset photo preview when photoUrl is cleared (e.g., form clear)
      setPhotoPreview(null);
    }
  }, [values.photoUrl]);

  const handlePhotoChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
        onChange && onChange({
          ...values,
          photoUrl: reader.result,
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
          photoFile: file
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };
  return (
    <div className="form-container">
      <form onSubmit={onSubmit} autoComplete="off">
        {/* Final Remarks & Confidential Section */}
        <div className="final-remarks-section">
          <div className="final-remarks-flex">
            <h3 className="final-remarks-title">
              <span className="final-remarks-accent"></span>
              Final Remarks
            </h3>
            <div className="final-remarks-options">
              {['release', 'transfer', 'death'].map(remark => (
                <label key={remark} className="remark-option">
                  <input
                    type="radio"
                    name="finalRemarks"
                    value={remark}
                    checked={values.finalRemarks === remark}
                    onChange={handleChange}
                    className="remark-radio"
                  />
                  <span className="remark-label">{remark}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="confidential-notice">
            CONFIDENTIAL - Authorized Health Personnel only
          </div>
        </div>

        {/* Personal Information Section */}
        <div className="personal-info-section">
          <h3 className="section-title">
            <div className="section-accent"></div>
            Personal Information
          </h3>
          <div className="form-grid">
            {/* Name Fields */}
            <div className="name-grid">
              <div>
                <label className="form-label">Surname</label>
                <input type="text" name="surname" value={values.surname || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
              </div>
              <div>
                <label className="form-label">First Name</label>
                <input type="text" name="firstName" value={values.firstName || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
              </div>
              <div>
                <label className="form-label">Middle Name</label>
                <input type="text" name="middleName" value={values.middleName || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
              </div>
              <div>
                <label className="form-label">AKA</label>
                <input type="text" name="aka" value={values.aka || ''} onChange={handleChange} className="form-input" placeholder="Also Known As" autoComplete="new-password" />
              </div>
            </div>
            {/* Sex and Age */}
            <div>
              <label className="form-label">Sex</label>
              <div className="radio-group">
                {['M', 'F'].map(sex => (
                  <label key={sex} className="radio-option">
                    <input
                      type="radio"
                      name="sex"
                      value={sex}
                      checked={values.sex === sex}
                      onChange={handleChange}
                      className="radio-input"
                    />
                    <span>{sex}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="form-label">Age</label>
              <input type="number" name="age" value={values.age || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
            </div>
            {/* Civil Status and Education */}
            <div>
              <label className="form-label">
                Civil Status <span className="form-label-hint">(single/married/widow/others, specify)</span>
              </label>
              <input type="text" name="civilStatus" value={values.civilStatus || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
            </div>
            <div>
              <label className="form-label">
                Educational Attainment <span className="form-label-hint">(grade/year/degree)</span>
              </label>
              <input type="text" name="educationalAttainment" value={values.educationalAttainment || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
            </div>
            {/* Date of Birth */}
            <div>
              <label className="form-label">Date of Birth</label>
              <input type="date" name="dateOfBirth" value={values.dateOfBirth || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
            </div>
            {/* Place of Birth */}
            <div className="place-of-birth-grid">
              <div>
                <label className="form-label">Municipality/City</label>
                <input type="text" name="municipality" value={values.municipality || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
              </div>
              <div>
                <label className="form-label">Province</label>
                <input type="text" name="province" value={values.province || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
              </div>
              <div>
                <label className="form-label">Region</label>
                <input type="text" name="region" value={values.region || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
              </div>
              <div>
                <label className="form-label">Country</label>
                <input type="text" name="country" value={values.country || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
              </div>
            </div>
          </div>
        </div>

        {/* Commitment Information Section */}
        <div className="commitment-info-section">
          <h3 className="section-title">
            <div className="section-accent"></div>
            Commitment Information
          </h3>
          <div className="form-grid">
            <div>
              <label className="form-label">Date of Commitment</label>
              <input type="date" name="dateOfCommitment" value={values.dateOfCommitment || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
            </div>
            <div>
              <label className="form-label">Name of Jail</label>
              <input type="text" name="nameOfJail" value={values.nameOfJail || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
            </div>
            <div>
              <label className="form-label">Origin Lock-up</label>
              <input type="text" name="originLockup" value={values.originLockup || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
            </div>
            <div>
              <label className="form-label">PhilHealth No.</label>
              <input type="text" name="philHealthNo" value={values.philHealthNo || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
            </div>
          </div>
        </div>

        {/* Case and Contact Information Section */}
        <div className="case-contact-info-section">
          <h3 className="section-title">
            <div className="section-accent"></div>
            Case and Contact Information
          </h3>
          <div className="form-grid">
            <div>
              <label className="form-label">Case</label>
              <input type="text" name="case" value={values.case || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
            </div>
            <div>
              <label className="form-label">Case No.</label>
              <input type="text" name="caseNo" value={values.caseNo || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
            </div>
            <div>
              <label className="form-label">Name of Contact Person</label>
              <input type="text" name="contactPerson" value={values.contactPerson || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
            </div>
            <div>
              <label className="form-label">Relationship</label>
              <input type="text" name="relationship" value={values.relationship || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
            </div>
            <div className="contact-address-full">
              <label className="form-label">Address of Contact Person</label>
              <input type="text" name="contactAddress" value={values.contactAddress || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
            </div>
            <div>
              <label className="form-label">Phone / Email</label>
              <input type="text" name="contactPhone" value={values.contactPhone || ''} onChange={handleChange} className="form-input" autoComplete="new-password" />
            </div>
          </div>
        </div>


        {/* Photo Section */}
        <div className="photo-section">
          <h3 className="section-title">
            <div className="section-accent"></div>
            Photo of PDL
          </h3>
          <div
            className="photo-upload-area photo-upload-relative"
            tabIndex={0}
            onClick={() => document.getElementById('photo-upload-input').click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            {photoPreview ? (
              <img
                src={photoPreview}
                alt="PDL Preview"
                className="photo-preview-img"
              />
            ) : (
              <div className="photo-content">
                <div className="photo-icon">📷</div>
                <div className="photo-text">Click to upload photo</div>
                <div className="photo-subtext">or drag and drop</div>
              </div>
            )}
            <input
              id="photo-upload-input"
              type="file"
              accept="image/*"
              className="photo-upload-input"
              onChange={handlePhotoChange}
            />
            <div className="photo-upload-overlay"></div>
          </div>
        </div>

  {/* Submit Button removed as requested */}
      </form>
    </div>
  );
}

export default HRInfo;