import React from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import '../css/jbr_info.css';
function formatDate(date) {
  if (!date) return '';
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${mm}/${dd}/${yyyy}`;
}

function JBRArrestInfo({ data = {}, onChange, initialData = {}, isDarkMode = false }) {
  const formData = data;
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (onChange) onChange({ ...formData, [name]: value });
  };

  // Helper for react-datepicker
  const handleDateChange = (name, date) => {
    if (onChange) {
      onChange({ ...formData, [name]: date });
    }
  };

  return (
    <div className="form-container">
      <h3 className="section-title"><span className="section-accent"></span>Apprehension Data</h3>
      <div className="form-grid">
        <div>
          <label className="form-label">Place of Arrest</label>
          <input type="text" name="placeOfArrest" value={formData.placeOfArrest || ''} onChange={handleInputChange} className="form-input" />
        </div>
        <div>
          <label className="form-label">Time and Date of Arrest</label>
          <DatePicker
            selected={formData.timeDateOfArrest ? new Date(formData.timeDateOfArrest) : null}
            onChange={date => handleDateChange('timeDateOfArrest', date)}
            showTimeSelect
            dateFormat="MM/dd/yyyy h:mm aa"
            wrapperClassName="form-input-wrapper"
            placeholderText="MM/DD/YYYY HH:MM AM/PM"
            name="timeDateOfArrest"
            customInput={<input className="form-input" style={{width: '100%'}} value={formatDate(formData.timeDateOfArrest ? new Date(formData.timeDateOfArrest) : null)} readOnly />}
            showMonthDropdown
            showYearDropdown
            dropdownMode="select"
          />
        </div>
        <div>
          <label className="form-label">Arresting Officer/Unit</label>
          <input type="text" name="arrestingOfficer" value={formData.arrestingOfficer || ''} onChange={handleInputChange} className="form-input" />
        </div>
        <div>
          <label className="form-label">Circumstances Surrounding Arrest</label>
          <input type="text" name="circumstances" value={formData.circumstances || ''} onChange={handleInputChange} className="form-input" />
        </div>
        <div>
          <label className="form-label">Time and Date Received for Confinement</label>
          <DatePicker
            selected={formData.timeDateReceived ? new Date(formData.timeDateReceived) : null}
            onChange={date => handleDateChange('timeDateReceived', date)}
            showTimeSelect
            dateFormat="MM/dd/yyyy h:mm aa"
            wrapperClassName="form-input-wrapper"
            placeholderText="MM/DD/YYYY HH:MM AM/PM"
            name="timeDateReceived"
            customInput={<input className="form-input" style={{width: '100%'}} value={formatDate(formData.timeDateReceived ? new Date(formData.timeDateReceived) : null)} readOnly />}
            showMonthDropdown
            showYearDropdown
            dropdownMode="select"
            popperPlacement="top"
            portalId="confinement-datepicker-portal"
          />
        </div>
      </div>
    </div>
  );
}

export default JBRArrestInfo;