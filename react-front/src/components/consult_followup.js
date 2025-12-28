import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API_BASE_URL from '../config';
import styles from '../css-isolated/consult_followup.module.css';

function ConsultFollowup({ hideSystemHeader = false, selectedPDL }) {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [followUpConsultations, setFollowUpConsultations] = useState([]);
  const [selectedDateConsultations, setSelectedDateConsultations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedPDLForConfirm, setSelectedPDLForConfirm] = useState(null);
  const [showSelectionSuccessModal, setShowSelectionSuccessModal] = useState(false);
  const [selectionSuccessData, setSelectionSuccessData] = useState({ name: '', message: '' });

  // Fetch follow-up consultations
  useEffect(() => {
    fetchFollowUpConsultations();
  }, []);

  const fetchFollowUpConsultations = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/followup-consult`);
      if (response.ok) {
        const data = await response.json();
        setFollowUpConsultations(data);
      }
    } catch (error) {
      console.error('Error fetching follow-up consultations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Get consultations count for a specific date
  const getConsultationsForDate = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    return followUpConsultations.filter(consult => {
      const consultDate = new Date(consult.date).toISOString().split('T')[0];
      return consultDate === dateStr;
    });
  };

  // Get count of consultations for a date
  const getConsultationCount = (date) => {
    return getConsultationsForDate(date).length;
  };

  // Get month name and year
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  
  const currentMonth = monthNames[currentDate.getMonth()];
  const currentYear = currentDate.getFullYear();

  // Get the first day of the month
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  
  // Get the day of week for the first day (0 = Sunday, 1 = Monday, etc.)
  const firstDayWeekday = firstDayOfMonth.getDay();
  
  // Get total days in month
  const daysInMonth = lastDayOfMonth.getDate();
  
  // Get days from previous month to fill the first week
  const prevMonthLastDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0).getDate();
  const prevMonthDays = firstDayWeekday;
  
  // Calculate total cells needed (always show 6 weeks for consistency)
  const totalCells = 42;
  
  // Generate calendar days
  const calendarDays = [];
  
  // Previous month days
  for (let i = prevMonthDays - 1; i >= 0; i--) {
    calendarDays.push({
      day: prevMonthLastDay - i,
      isCurrentMonth: false,
      isPrevMonth: true,
      date: new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, prevMonthLastDay - i)
    });
  }
  
  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push({
      day: i,
      isCurrentMonth: true,
      isPrevMonth: false,
      isNextMonth: false,
      date: new Date(currentDate.getFullYear(), currentDate.getMonth(), i)
    });
  }
  
  // Next month days to fill remaining cells
  const remainingCells = totalCells - calendarDays.length;
  for (let i = 1; i <= remainingCells; i++) {
    calendarDays.push({
      day: i,
      isCurrentMonth: false,
      isNextMonth: true,
      date: new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, i)
    });
  }

  // Check if a date is today
  const isToday = (date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  };

  // Check if a date is selected
  const isSelected = (date) => {
    if (!selectedDate) return false;
    return date.getDate() === selectedDate.getDate() &&
           date.getMonth() === selectedDate.getMonth() &&
           date.getFullYear() === selectedDate.getFullYear();
  };

  // Navigate to previous month
  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  // Navigate to next month
  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  // Handle date selection
  const handleDateClick = (dayObj) => {
    setSelectedDate(dayObj.date);
    const consultations = getConsultationsForDate(dayObj.date);
    setSelectedDateConsultations(consultations);
  };

  // Go to today
  const handleToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  // Handle selecting a PDL from consultation
  const handleSelectPDL = (consultation) => {
    if (consultation.hr_info) {
      setSelectedPDLForConfirm(consultation.hr_info);
      // Store the entire consultation object to access the ID later
      setSelectedPDLForConfirm({...consultation.hr_info, followUpConsultationId: consultation.id});
      setShowConfirmModal(true);
    }
  };

  // Calculate age from date of birth
  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return 'N/A';
    
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  // Confirm PDL selection
  const confirmSelection = () => {
    if (selectedPDLForConfirm) {
      const pdlData = {
        id: selectedPDLForConfirm.id,
        lastName: selectedPDLForConfirm.last_name,
        firstName: selectedPDLForConfirm.first_name,
        middleName: selectedPDLForConfirm.middle_name,
        aka: selectedPDLForConfirm.alias_nickname || selectedPDLForConfirm.aka,
        fullName: `${selectedPDLForConfirm.last_name || ''}, ${selectedPDLForConfirm.first_name || ''} ${selectedPDLForConfirm.middle_name || ''}`.trim(),
        alsoKnownAs: selectedPDLForConfirm.alias_nickname || selectedPDLForConfirm.aka || 'N/A',
        sex: selectedPDLForConfirm.sex,
        age: calculateAge(selectedPDLForConfirm.date_of_birth),
        civilStatus: selectedPDLForConfirm.civil_status,
        currentCell: selectedPDLForConfirm.cell ? selectedPDLForConfirm.cell.cell_no : 'Unassigned',
        cell: selectedPDLForConfirm.cell ? {
          id: selectedPDLForConfirm.cell.id,
          cell_no: selectedPDLForConfirm.cell.cell_no
        } : null,
        photo: selectedPDLForConfirm.photo_of_pdl,
        followUpConsultationId: selectedPDLForConfirm.followUpConsultationId // Add the follow-up consultation ID
      };
      
      localStorage.setItem('selectedPDL', JSON.stringify(pdlData));
      
      setShowConfirmModal(false);
      setSelectionSuccessData({
        name: `${selectedPDLForConfirm.last_name}, ${selectedPDLForConfirm.first_name}`,
        message: 'PDL has been selected successfully. You can now proceed with the consultation.'
      });
      setShowSelectionSuccessModal(true);
    }
  };

  // Cancel selection
  const cancelSelection = () => {
    setShowConfirmModal(false);
    setSelectedPDLForConfirm(null);
  };

  // Handle success modal close and navigation
  const handleSuccessModalClose = () => {
    setShowSelectionSuccessModal(false);
    // Navigate to health consultation wizard with flag to show symptoms tab
    navigate('/health-consultation', { state: { autoShowSymptoms: true } });
  };

  return (
    <div className={styles.followupContainer}>
      {/* Form Container */}
      <div className={styles.formContainer}>
        <div className={styles.formSection}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
                <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <h2 className={styles.sectionTitle}>Follow-up Consultation Calendar</h2>
          </div>

          {isLoading ? (
            <div className={styles.loadingContainer}>
              <div className={styles.loadingSpinner}></div>
              <p>Loading consultations...</p>
            </div>
          ) : (
            <>
          {/* Calendar Container */}
          <div className={styles.calendarContainer}>
            <div className={styles.calendarWrapper}>
              <div className={styles.calendarMainSection}>
                {/* Calendar Header */}
                <div className={styles.calendarHeader}>
          <div className={styles.calendarHeaderLeft}>
            <h3 className={styles.calendarTitle}>
              {currentMonth} {currentYear}
            </h3>
          </div>
          
          <div className={styles.calendarHeaderRight}>
            <button className={styles.btnToday} onClick={handleToday}>
              Today
            </button>
            
            <div className={styles.navButtons}>
              <button 
                className={styles.btnNav}
                onClick={handlePrevMonth}
                title="Previous month"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              <button 
                className={styles.btnNav}
                onClick={handleNextMonth}
                title="Next month"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className={styles.calendarGrid}>
          {/* Day headers */}
          <div className={styles.dayHeaders}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className={styles.dayHeader}>
                {day}
              </div>
            ))}
          </div>

          {/* Calendar days */}
          <div className={styles.daysGrid}>
            {calendarDays.map((dayObj, index) => {
              const consultCount = getConsultationCount(dayObj.date);
              return (
                <div
                  key={index}
                  className={`${styles.dayCell} ${
                    !dayObj.isCurrentMonth ? styles.otherMonth : ''
                  } ${
                    isToday(dayObj.date) ? styles.today : ''
                  } ${
                    isSelected(dayObj.date) ? styles.selected : ''
                  } ${
                    consultCount > 0 ? styles.hasConsultations : ''
                  }`}
                  onClick={() => handleDateClick(dayObj)}
                >
                  <span className={styles.dayNumber}>{dayObj.day}</span>
                  {consultCount > 0 && (
                    <span className={styles.consultBadge}>
                      {consultCount}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
              </div>

              {/* Selected Date Info - Side Panel */}
              <div className={styles.selectedDateInfo}>
                {/* Consultations List */}
                {selectedDate ? (
                  <div className={styles.consultationsList}>
                    <div className={styles.consultationsHeader}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <span>Scheduled Consultations ({selectedDateConsultations.length})</span>
                    </div>
                    
                    <div className={styles.consultationsScroll}>
                      {selectedDateConsultations.length === 0 ? (
                        <div className={styles.noConsultations}>
                          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                          <p>No consultations scheduled</p>
                          <span>This date has no scheduled follow-up consultations.</span>
                        </div>
                      ) : (
                        selectedDateConsultations.map((consultation, index) => (
                          <div key={index} className={styles.consultationItem}>
                            <div className={styles.consultationIcon}>
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            </div>
                            <div className={styles.consultationDetails}>
                              <div className={styles.consultationPatient}>
                                {consultation.hr_info ? 
                                  `${consultation.hr_info.last_name}, ${consultation.hr_info.first_name}` :
                                  `PDL ID: ${consultation.hr_info_id}`
                                }
                              </div>
                              <div className={styles.consultationTime}>
                                {consultation.hr_info?.alias_nickname && (
                                  <span className={styles.consultationAlias}>AKA: {consultation.hr_info.alias_nickname}</span>
                                )}
                              </div>
                              {consultation.hr_info?.cell && (
                                <div className={styles.consultationCell}>
                                  Cell: {consultation.hr_info.cell.cell_no}
                                </div>
                              )}
                            </div>
                            <button 
                              className={styles.btnSelectPDL}
                              onClick={() => handleSelectPDL(consultation)}
                              disabled={!consultation.hr_info}
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                              Select
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ) : (
                  <div className={styles.noSelectionMessage}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
                      <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                    <p>No date selected</p>
                    <span>Click on a date in the calendar to view scheduled consultations.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
            </>
          )}
        </div>
      </div>

      {/* PDL Selection Confirmation Modal */}
      {showConfirmModal && selectedPDLForConfirm && (
        <div className={styles.modalOverlay}>
          <div className={styles.confirmModalContent}>
            <div className={styles.modalHeader}>
              <h3>Confirm PDL Selection</h3>
              <button onClick={cancelSelection} className={styles.closeButton}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
            
            <div className={styles.modalBody}>
              <div className={styles.confirmMessage}>
                <p>Are you sure you want to select this PDL for consultation?</p>
              </div>
              
              <div className={styles.pdlDetailsCard}>
                <div className={styles.pdlPhotoSection}>
                  {selectedPDLForConfirm.photo_of_pdl ? (
                    <img 
                      src={`/api/storage/${selectedPDLForConfirm.photo_of_pdl}`} 
                      alt="PDL"
                      className={styles.pdlPhoto}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className={styles.pdlPhotoPlaceholder} style={{display: selectedPDLForConfirm.photo_of_pdl ? 'none' : 'flex'}}>
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                      <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                    <span>No Photo</span>
                  </div>
                </div>

                <div className={styles.pdlDetailsGrid}>
                  <div className={styles.pdlDetailItem}>
                    <label>Full Name:</label>
                    <span>
                      {selectedPDLForConfirm.last_name}, {selectedPDLForConfirm.first_name} 
                      {selectedPDLForConfirm.middle_name && ` ${selectedPDLForConfirm.middle_name}`}
                    </span>
                  </div>

                  <div className={styles.pdlDetailItem}>
                    <label>AKA / Alias:</label>
                    <span>{selectedPDLForConfirm.alias_nickname || selectedPDLForConfirm.aka || 'N/A'}</span>
                  </div>

                  <div className={styles.pdlDetailItem}>
                    <label>Sex:</label>
                    <span>{selectedPDLForConfirm.sex || 'N/A'}</span>
                  </div>

                  <div className={styles.pdlDetailItem}>
                    <label>Age:</label>
                    <span>{calculateAge(selectedPDLForConfirm.date_of_birth)} years old</span>
                  </div>

                  <div className={styles.pdlDetailItem}>
                    <label>Civil Status:</label>
                    <span>{selectedPDLForConfirm.civil_status || 'N/A'}</span>
                  </div>

                  <div className={styles.pdlDetailItem}>
                    <label>Current Cell:</label>
                    <span>
                      {selectedPDLForConfirm.cell?.cell_no || 'Unassigned'}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className={styles.confirmActions}>
                <button 
                  onClick={cancelSelection} 
                  className={styles.cancelConfirmButton}
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmSelection} 
                  className={styles.confirmSelectButton}
                >
                  Confirm Selection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Selection Success Modal */}
      {showSelectionSuccessModal && (
        <div className={styles.selectionSuccessModalOverlay}>
          <div className={styles.selectionSuccessModalContent}>
            <div className={styles.selectionSuccessModalHeader}>
              <div className={styles.selectionSuccessIcon}>✅</div>
              <h3>PDL Selected Successfully</h3>
            </div>
            <div className={styles.selectionSuccessModalBody}>
              <div className={styles.selectionSuccessMessage}>
                <strong>Selected PDL:</strong> {selectionSuccessData.name}
              </div>
              <div className={styles.selectionSuccessDetails}>
                {selectionSuccessData.message}
              </div>
            </div>
            <div className={styles.selectionSuccessModalActions}>
              <button 
                onClick={handleSuccessModalClose}
                className={styles.btnCloseSelectionSuccess}
              >
                Continue to Consultation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ConsultFollowup;
