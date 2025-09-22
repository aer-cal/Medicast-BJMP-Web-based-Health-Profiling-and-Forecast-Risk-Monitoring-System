
import React from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import styles from '../css-isolated/jbr_criminal_records.module.css';

function JBRCriminalRecords({ data = {}, onChange, initialData = {}, isDarkMode = false }) {
  // Helper to convert yyyy-mm-dd string to Date object
  const parseDate = (str) => {
    if (!str) return null;
    const [year, month, day] = str.split('-');
    if (!year || !month || !day) return null;
    return new Date(`${month}/${day}/${year}`);
  };
  // Helper to format Date object to yyyy-mm-dd string
  const formatDate = (date) => {
    if (!date) return '';
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const yyyy = date.getFullYear();
    return `${yyyy}-${mm}-${dd}`;
  };
  const records = data?.records && data.records.length > 0 ? data.records : [{ caseNo: '', offense: '', court: '', sentence: '', dateArrested: '', dateRelease: '', authority: '' }];
  const remanded = data?.remanded && data.remanded.length > 0 ? data.remanded : [{ letter: 'a', sc: '', br: '' }];

  // Add/delete logic for records
  const addRecordRow = () => {
    if (onChange) onChange({ records: [...records, { caseNo: '', offense: '', court: '', sentence: '', dateArrested: '', dateRelease: '', authority: '' }], remanded });
  };
  const deleteRecordRow = (idx) => {
    if (records.length === 1) return;
    const updated = records.filter((_, i) => i !== idx);
    if (onChange) onChange({ records: updated, remanded });
  };

  // Add/delete logic for remanded
  const addRemandedRow = () => {
    const nextLetter = String.fromCharCode(97 + remanded.length);
    if (onChange) onChange({ records, remanded: [...remanded, { letter: nextLetter, sc: '', br: '' }] });
  };
  const deleteRemandedRow = (idx) => {
    if (remanded.length === 1) return;
    const updated = remanded.filter((_, i) => i !== idx);
    // Reassign letters sequentially after deletion
    const reassigned = updated.map((row, i) => ({
      ...row,
      letter: String.fromCharCode(97 + i) // 'a', 'b', 'c', etc.
    }));
    if (onChange) onChange({ records, remanded: reassigned });
  };


  const handleRecordChange = (idx, e) => {
    const { name, value } = e.target;
    const updated = records.map((rec, i) => i === idx ? { ...rec, [name]: value } : rec);
    if (onChange) onChange({ records: updated, remanded });
  };

  const handleRemandedChange = (idx, e) => {
    const { name, value } = e.target;
    const updated = remanded.map((row, i) => i === idx ? { ...row, [name]: value } : row);
    if (onChange) onChange({ records, remanded: updated });
  };

  return (
    <>
      {/* Previous Criminal Records Section */}
      <div className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className={styles.sectionTitle}>Previous Criminal Records</h2>
          </div>
          
          <div className={styles.jbrCriminalTableContainer}>
        <table className={styles.jbrCriminalTable}>
          <thead>
            <tr>
              <th>Criminal Case No/s</th>
              <th>Offense/s</th>
              <th>Court</th>
              <th>Sentence</th>
              <th>Date Arrested</th>
              <th>Date Release</th>
              <th>Authority for Release</th>
              <th style={{ width: '60px' }}></th>
            </tr>
          </thead>
          <tbody>
            {records.map((rec, idx) => (
              <tr key={idx}>
                <td><input type="text" name="caseNo" value={rec.caseNo} onChange={e => handleRecordChange(idx, e)} className={styles.formInput} autoComplete="off" /></td>
                <td><input type="text" name="offense" value={rec.offense} onChange={e => handleRecordChange(idx, e)} className={styles.formInput} autoComplete="off" /></td>
                <td><input type="text" name="court" value={rec.court} onChange={e => handleRecordChange(idx, e)} className={styles.formInput} autoComplete="off" /></td>
                <td><input type="text" name="sentence" value={rec.sentence} onChange={e => handleRecordChange(idx, e)} className={styles.formInput} autoComplete="off" /></td>
                <td>
                  <div className={styles.modernDatepickerWrapper}>
                    <DatePicker
                      selected={parseDate(rec.dateArrested)}
                      onChange={date => {
                        const updated = records.map((r, i) => i === idx ? { ...r, dateArrested: formatDate(date) } : r);
                        if (onChange) onChange({ records: updated, remanded });
                      }}
                      dateFormat="MM/dd/yyyy"
                      placeholderText="MM/DD/YYYY"
                      className={styles.modernDatepicker}
                      wrapperClassName={styles.criminalRecordsDatepickerWrapper}
                      popperClassName={styles.criminalRecordsDatepickerPopper}
                      showMonthDropdown
                      showYearDropdown
                      dropdownMode="select"
                      popperPlacement="top"
                      portalId={`arrest-date-portal-${idx}`}
                      autoComplete="off"
                    />
                    <div className={styles.datepickerIcon}>
                      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  </div>
                </td>
                <td>
                  <div className={styles.modernDatepickerWrapper}>
                    <DatePicker
                      selected={parseDate(rec.dateRelease)}
                      onChange={date => {
                        const updated = records.map((r, i) => i === idx ? { ...r, dateRelease: formatDate(date) } : r);
                        if (onChange) onChange({ records: updated, remanded });
                      }}
                      dateFormat="MM/dd/yyyy"
                      placeholderText="MM/DD/YYYY"
                      className={styles.modernDatepicker}
                      wrapperClassName={styles.criminalRecordsDatepickerWrapper}
                      popperClassName={styles.criminalRecordsDatepickerPopper}
                      showMonthDropdown
                      showYearDropdown
                      dropdownMode="select"
                      popperPlacement="top"
                      portalId={`release-date-portal-${idx}`}
                      autoComplete="off"
                    />
                    <div className={styles.datepickerIcon}>
                      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  </div>
                </td>
                <td><input type="text" name="authority" value={rec.authority} onChange={e => handleRecordChange(idx, e)} className={styles.formInput} autoComplete="off" /></td>
                <td>
                  {records.length > 1 && (
                    <button
                      type="button"
                      className={styles.jbrCriminalDeleteBtn}
                      onClick={() => deleteRecordRow(idx)}
                      title="Delete this record"
                    >
                      <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
            </table>
            <button
              type="button"
              className={styles.jbrCriminalAddBtn}
              onClick={addRecordRow}
            >
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ marginRight: '8px' }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Previous Criminal Record
            </button>
          </div>
        </div>

      {/* Remanded to RTC Section */}
      <div className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z" />
              </svg>
            </div>
            <h2 className={styles.sectionTitle}>Remanded to RTC</h2>
          </div>
          
          <div className={styles.jbrCriminalTableContainer}>
        <table className={styles.jbrCriminalTable}>
          <thead>
            <tr>
              <th style={{width:'40px'}}> </th>
              <th>SC-</th>
              <th>Br</th>
              <th style={{ width: '60px' }}></th>
            </tr>
          </thead>
          <tbody>
            {remanded.map((row, idx) => (
              <tr key={row.letter}>
                <td>{row.letter}</td>
                <td><input type="text" name="sc" value={row.sc} onChange={e => handleRemandedChange(idx, e)} className={styles.formInput} autoComplete="off" /></td>
                <td><input type="text" name="br" value={row.br} onChange={e => handleRemandedChange(idx, e)} className={styles.formInput} autoComplete="off" /></td>
                <td>
                  {remanded.length > 1 && (
                    <button
                      type="button"
                      className={styles.jbrCriminalDeleteBtn}
                      onClick={() => deleteRemandedRow(idx)}
                      title="Delete this entry"
                    >
                      <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
            </table>
            <button
              type="button"
              className={styles.jbrCriminalAddBtn}
              onClick={addRemandedRow}
            >
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ marginRight: '8px' }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Remanded to RTC
            </button>
          </div>
      </div>
    </>
  );
}

export default JBRCriminalRecords;
