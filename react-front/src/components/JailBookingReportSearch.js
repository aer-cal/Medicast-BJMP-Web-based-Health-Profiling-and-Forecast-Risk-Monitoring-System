import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import searchStyles from '../css-isolated/jbr_search.module.css';
import modalStyles from '../css-isolated/JailBookingReportModal.module.css';

function JailBookingReportSearch() {
  const navigate = useNavigate();
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isModalLoading, setIsModalLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [recordToDelete, setRecordToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchData, setSearchData] = useState({
    lastName: '',
    firstName: '',
    middleName: '',
    akaNickname: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Update time every second
  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleLogout = () => {
    console.log('Logout clicked');
    navigate('/');
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDropdownOpen && !event.target.closest('.profile-section')) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  // Prevent body scroll when modal is open
  React.useEffect(() => {
    if (showViewModal || showDeleteModal) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
      document.documentElement.style.overflow = 'unset';
    }

    // Cleanup function to restore scroll when component unmounts
    return () => {
      document.body.style.overflow = 'unset';
      document.documentElement.style.overflow = 'unset';
    };
  }, [showViewModal, showDeleteModal]);

  const handleSearch = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const queryParams = new URLSearchParams(searchData).toString();
      const response = await fetch(`/api/jbr/search?${queryParams}`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      setSearchResults(data);
    } catch (error) {
      console.error('Error fetching search results:', error);
      // You might want to set an error state here to show in the UI
    } finally {
      setIsLoading(false);
    }
  };

  const handleView = async (record) => {
    setShowViewModal(true);
    setIsModalLoading(true);
    try {
      const response = await fetch(`/api/jbr-info/${record.id}`);
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      setSelectedRecord(data);
    } catch (error) {
      console.error('Error fetching record details:', error);
      // Optionally handle error in UI
    } finally {
      setIsModalLoading(false);
    }
  };

  const closeModal = () => {
    setShowViewModal(false);
    setSelectedRecord(null);
  };

  const handleUpdate = async (record) => {
    setIsModalLoading(true);
    try {
      // Fetch complete record data including all related information
      const response = await fetch(`http://localhost:8000/api/jbr-info/${record.id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch record data');
      }
      const fullRecord = await response.json();
      console.log('Full record data for editing:', fullRecord);
      
      // Navigate to JBR wizard with the record data and edit mode
      navigate('/jbr-wizard', { 
        state: { 
          mode: 'edit', 
          recordId: record.id,
          initialData: fullRecord 
        } 
      });
    } catch (error) {
      console.error('Error fetching record for update:', error);
      alert('Failed to load record data for editing. Please try again.');
    } finally {
      setIsModalLoading(false);
    }
  };

  const handleDelete = (record) => {
    setRecordToDelete(record);
    setShowDeleteModal(true);
    setDeleteError('');
    setDeleteSuccess(false);
  };

  const confirmDelete = async () => {
    if (!recordToDelete) return;
    
    setIsDeleting(true);
    setDeleteError('');
    
    try {
      const response = await fetch(`/api/jbr-info/${recordToDelete.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete the record.');
      }

      // Remove the deleted record from the state
      setSearchResults(prevResults => prevResults.filter(r => r.id !== recordToDelete.id));
      setDeleteSuccess(true);
      
      // Auto-close modal after success
      setTimeout(() => {
        setShowDeleteModal(false);
        setRecordToDelete(null);
        setDeleteSuccess(false);
      }, 1500);

    } catch (error) {
      console.error('Error deleting record:', error);
      setDeleteError('Failed to delete the record. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setRecordToDelete(null);
    setDeleteError('');
    setDeleteSuccess(false);
  };

  const handleExportToPDF = async () => {
    try {
      const modalBody = document.querySelector('.jbr-modal-body');
      if (!modalBody) return;

      // Create a temporary container with better styling for PDF
      const printContainer = document.createElement('div');
      printContainer.style.position = 'absolute';
      printContainer.style.top = '-9999px';
      printContainer.style.left = '-9999px';
      printContainer.style.width = '210mm'; // A4 width
      printContainer.style.backgroundColor = 'white';
      printContainer.style.color = 'black';
      printContainer.style.fontFamily = 'Arial, sans-serif';
      printContainer.style.fontSize = '12px';
      printContainer.style.lineHeight = '1.4';
      printContainer.style.padding = '20px';

      // Clone the modal content
      const clone = modalBody.cloneNode(true);
      
      // Style adjustments for PDF
      const sections = clone.querySelectorAll('.jbr-section');
      sections.forEach(section => {
        section.style.backgroundColor = 'white';
        section.style.border = '1px solid #333';
        section.style.borderRadius = '4px';
        section.style.marginBottom = '15px';
        section.style.padding = '15px';
      });

      const fieldValues = clone.querySelectorAll('.jbr-field-value');
      fieldValues.forEach(field => {
        field.style.backgroundColor = '#f8f9fa';
        field.style.border = '1px solid #ddd';
        field.style.color = 'black';
        field.style.padding = '8px';
        field.style.borderRadius = '3px';
      });

      const labels = clone.querySelectorAll('label');
      labels.forEach(label => {
        label.style.color = 'black';
        label.style.fontWeight = 'bold';
        label.style.marginBottom = '5px';
      });

      const titles = clone.querySelectorAll('.jbr-section-title, .jbr-form-title');
      titles.forEach(title => {
        title.style.color = 'black';
        title.style.borderBottom = '2px solid #333';
        title.style.paddingBottom = '5px';
      });

      printContainer.appendChild(clone);
      document.body.appendChild(printContainer);

      // Generate canvas
      const canvas = await html2canvas(printContainer, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: 'white'
      });

      // Remove temporary container
      document.body.removeChild(printContainer);

      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 10;

      // If content is too long, split into multiple pages
      const maxHeight = pdfHeight - 20; // Leave some margin
      const scaledImgHeight = imgHeight * ratio;

      if (scaledImgHeight <= maxHeight) {
        // Single page
        pdf.addImage(imgData, 'PNG', imgX, imgY, imgWidth * ratio, scaledImgHeight);
      } else {
        // Multiple pages
        let yPosition = 0;
        const pageHeight = imgHeight * (maxHeight / scaledImgHeight);

        while (yPosition < imgHeight) {
          const canvasPage = document.createElement('canvas');
          const ctxPage = canvasPage.getContext('2d');
          canvasPage.width = imgWidth;
          canvasPage.height = Math.min(pageHeight, imgHeight - yPosition);

          ctxPage.drawImage(canvas, 0, yPosition, imgWidth, canvasPage.height, 0, 0, imgWidth, canvasPage.height);
          
          const pageData = canvasPage.toDataURL('image/png');
          
          if (yPosition > 0) pdf.addPage();
          
          pdf.addImage(pageData, 'PNG', imgX, imgY, imgWidth * ratio, (canvasPage.height * ratio));
          yPosition += pageHeight;
        }
      }

      // Generate filename with record name and date
      const recordName = selectedRecord ? 
        `${selectedRecord.last_name || 'Unknown'}_${selectedRecord.first_name || ''}`.replace(/[^a-zA-Z0-9]/g, '_') : 
        'JailBookingReport';
      const currentDate = new Date().toISOString().split('T')[0];
      const filename = `${recordName}_JailBookingReport_${currentDate}.pdf`;

      pdf.save(filename);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  return (
    <div className={searchStyles.systemApp}>
      {/* System Header */}
      <header className={searchStyles.systemHeader}>
        <div className={searchStyles.headerLeft}>
          <div className={searchStyles.systemLogo}>
            <img src="/BJMPRO-CAR.png" alt="BJMP CAR Logo" className={searchStyles.systemLogoImg} />
            <div className={searchStyles.systemTitle}>
              <h1>BJMP Management System</h1>
              <p>Bureau of Jail Management and Penology</p>
            </div>
          </div>
        </div>
        <div className={searchStyles.headerRight}>
          <div className={searchStyles.systemInfo}>
            <div className={searchStyles.systemTime}>{currentTime.toLocaleTimeString()}</div>
            <div className={searchStyles.systemUser}>Administrator</div>
          </div>
          <div className={searchStyles.profileSection}>
            <div className={searchStyles.profileIcon} onClick={toggleDropdown}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="currentColor"/>
                <path d="M12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16 14 12 14Z" fill="currentColor"/>
              </svg>
            </div>
            {isDropdownOpen && (
              <div className={searchStyles.profileDropdown}>
                <div className={searchStyles.dropdownHeader}>
                  <div className={searchStyles.userInfo}>
                    <div className={searchStyles.userName}>Administrator</div>
                    <div className={searchStyles.userRole}>System Admin</div>
                  </div>
                </div>
                <div className={searchStyles.dropdownDivider}></div>
                <button className={searchStyles.dropdownItem} onClick={handleLogout}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline points="16,17 21,12 16,7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className={searchStyles.jbrSearchPage}>
        {/* Header with home button */}
        <div className={searchStyles.jbrHeader}>
          <button onClick={() => navigate('/')} className={searchStyles.jbrBackBtn}>← Back to Home</button>
          <h1 className={searchStyles.jbrTitle}>Search Jail Booking Reports</h1>
        </div>

      {/* Search Form */}
      <div className={searchStyles.searchCard}>
        <div className={searchStyles.searchHeader}>
          <div className={searchStyles.searchHeaderIcon}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className={searchStyles.searchHeaderText}>
            <h2>Search Jail Booking Reports</h2>
            <p>Enter inmate information to find booking records</p>
          </div>
        </div>
          
        
        <form onSubmit={handleSearch} className={searchStyles.searchForm}>
          <div className={searchStyles.searchFormGrid}>
            <div className={searchStyles.inputGroup}>
              <div className={searchStyles.inputIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className={searchStyles.inputWrapper}>
                <label className={searchStyles.inputLabel}>Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={searchData.lastName}
                  onChange={handleInputChange}
                  className={searchStyles.searchInput}
                  placeholder="Enter last name"
                  autoComplete="off"
                />
              </div>
            </div>

            <div className={searchStyles.inputGroup}>
              <div className={searchStyles.inputIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className={searchStyles.inputWrapper}>
                <label className={searchStyles.inputLabel}>First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={searchData.firstName}
                  onChange={handleInputChange}
                  className={searchStyles.searchInput}
                  placeholder="Enter first name"
                  autoComplete="off"
                />
              </div>
            </div>

            <div className={searchStyles.inputGroup}>
              <div className={searchStyles.inputIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className={searchStyles.inputWrapper}>
                <label className={searchStyles.inputLabel}>Middle Name</label>
                <input
                  type="text"
                  name="middleName"
                  value={searchData.middleName}
                  onChange={handleInputChange}
                  className={searchStyles.searchInput}
                  placeholder="Enter middle name"
                  autoComplete="off"
                />
              </div>
            </div>

            <div className={searchStyles.inputGroup}>
              <div className={searchStyles.inputIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 14C8.13401 14 5 17.134 5 21H19C19 17.134 15.866 14 12 14Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className={searchStyles.inputWrapper}>
                <label className={searchStyles.inputLabel}>AKA/Nickname</label>
                <input
                  type="text"
                  name="akaNickname"
                  value={searchData.akaNickname}
                  onChange={handleInputChange}
                  className={searchStyles.searchInput}
                  placeholder="Enter AKA/nickname"
                  autoComplete="off"
                />
              </div>
            </div>
          </div>

          <div className={searchStyles.searchActions}>
            <button type="submit" className={searchStyles.searchButton} disabled={isLoading}>
              {isLoading ? (
                <>
                  <span className={searchStyles.searchSpinner}></span>
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span>Search Records</span>
                </>
              )}
            </button>
            
            <button 
              type="button" 
              className={searchStyles.clearButton}
              onClick={() => setSearchData({ lastName: '', firstName: '', middleName: '', akaNickname: '' })}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span>Clear</span>
            </button>
          </div>
        </form>
      </div>

      {/* Search Results */}
      <div className={searchStyles.resultsSection}>
        <div className={searchStyles.resultsHeader}>
          <div className={searchStyles.resultsHeaderIcon}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 12L11 14L15 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className={searchStyles.resultsHeaderText}>
            <h3>Search Results</h3>
            <p>{searchResults.length > 0 ? `Found ${searchResults.length} record${searchResults.length !== 1 ? 's' : ''}` : 'No records found'}</p>
          </div>
        </div>
        
        <div className={searchStyles.resultsContainer}>
          {isLoading ? (
            <div className={searchStyles.loadingState}>
              <div className={searchStyles.loadingSpinner}></div>
              <p>Searching booking records...</p>
            </div>
          ) : searchResults.length > 0 ? (
            <div className={searchStyles.resultsTableContainer}>
              <table className={searchStyles.resultsTable}>
            <thead>
              <tr>
                <th className={searchStyles.tableHeader}>Patient</th>
                <th className={searchStyles.tableHeader}>Last Name</th>
                <th className={searchStyles.tableHeader}>First Name</th>
                <th className={searchStyles.tableHeader}>Middle Name</th>
                <th className={searchStyles.tableHeader}>AKA/Nickname</th>
                <th className={searchStyles.tableHeader}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {searchResults.map((record) => (
                <tr key={record.id} className={searchStyles.tableRow}>
                  <td className={searchStyles.tableCell}>
                    <div className={searchStyles.patientCell}>
                      <div className={searchStyles.patientAvatar}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                    </div>
                  </td>
                  <td className={searchStyles.tableCell}>
                    <span className={searchStyles.cellText}>{record.last_name || 'N/A'}</span>
                  </td>
                  <td className={searchStyles.tableCell}>
                    <span className={searchStyles.cellText}>{record.first_name || 'N/A'}</span>
                  </td>
                  <td className={searchStyles.tableCell}>
                    <span className={searchStyles.cellText}>{record.middle_name || 'N/A'}</span>
                  </td>
                  <td className={searchStyles.tableCell}>
                    <span className={searchStyles.cellText}>{record.alias_nickname || 'N/A'}</span>
                  </td>
                  <td className={searchStyles.tableCell}>
                    <div className={searchStyles.actionButtons}>
                      <button 
                        onClick={() => handleView(record)} 
                        className={`${searchStyles.actionButton} ${searchStyles.viewButton}`}
                        title="View Record"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M1 12S5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span>View</span>
                      </button>
                      
                      <button 
                        onClick={() => handleUpdate(record)} 
                        className={`${searchStyles.actionButton} ${searchStyles.updateButton}`}
                        title="Update Record"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V20C2 20.5304 2.21071 21.0391 2.58579 21.4142C2.96086 21.7893 3.46957 22 4 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M18.5 2.50023C18.8978 2.1024 19.4374 1.87891 20 1.87891C20.5626 1.87891 21.1022 2.1024 21.5 2.50023C21.8978 2.89805 22.1213 3.43762 22.1213 4.00023C22.1213 4.56284 21.8978 5.1024 21.5 5.50023L12 15.0002L8 16.0002L9 12.0002L18.5 2.50023Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span>Update</span>
                      </button>
                      
                      <button 
                        onClick={() => handleDelete(record)} 
                        className={`${searchStyles.actionButton} ${searchStyles.deleteButton}`}
                        title="Delete Record"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <polyline points="3,6 5,6 21,6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span>Delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
              </table>
            </div>
          ) : (
            <div className={searchStyles.emptyState}>
              <div className={searchStyles.emptyStateIcon}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h4>No Booking Records Found</h4>
              <p>Try adjusting your search criteria or check if the inmate information is correct.</p>
            </div>
          )}
        </div>
      </div>
      {/* View Modal */}
      {showViewModal && (
        <div className={modalStyles.jbrModalOverlay} onClick={closeModal}>
          <div className={modalStyles.jbrModalContent} onClick={(e) => e.stopPropagation()}>
            <div className={modalStyles.jbrModalHeader}>
              <div className={modalStyles.jbrHeaderLeft}>
                <div className={modalStyles.jbrLogo}>🏛️</div>
                <div className={modalStyles.jbrHeaderText}>
                  <h4 className={modalStyles.jbrGradientText}>Republic of the Philippines</h4>
                  <h5 className={modalStyles.jbrGradientText}>BUREAU OF JAIL MANAGEMENT AND PENOLOGY</h5>
                </div>
              </div>
              <div className={modalStyles.jbrHeaderActions}>
                <button className={modalStyles.jbrPdfBtn} onClick={handleExportToPDF} title="Save as PDF">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <polyline points="10,9 9,9 8,9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  PDF
                </button>
                <button className={modalStyles.jbrCloseBtn} onClick={closeModal}>×</button>
              </div>
            </div>

            <div className={modalStyles.jbrModalBody}>
              {isModalLoading ? (
                <div className={modalStyles.jbrLoadingContainer}>
                  <div className={modalStyles.jbrLoadingSpinner}></div>
                  <span className={modalStyles.jbrGradientText}>Loading...</span>
                </div>
              ) : selectedRecord && (
                <>
                  <h2 className={modalStyles.jbrFormTitle}>
                    <span className={modalStyles.jbrInteractiveIcon}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9 11H15M9 15H15M17 21H7C5.89543 21 5 20.1046 5 19V5C5 3.89543 5.89543 3 7 3H12.5858C12.851 3 13.1054 3.10536 13.2929 3.29289L19.7071 9.70711C19.8946 9.89464 20 10.149 20 10.4142V19C20 20.1046 19.1046 21 18 21H17ZM17 21V10L13 6H7V19H17Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                    Jail Booking Report
                  </h2>

                  {/* Personal Information Section */}
                  <div className={`${modalStyles.jbrSection} ${modalStyles.jbrHoverLift}`}>
                    <h3 className={modalStyles.jbrSectionTitle}>
                      <span className={modalStyles.jbrInteractiveIcon}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                      Personal Information
                    </h3>
                    <div className={modalStyles.jbrGrid}>
                      <div className={modalStyles.jbrFieldGroup} style={{ gridColumn: '1 / -1' }}>
                        <label>Name (Last, First, Middle)</label>
                        <div className={modalStyles.jbrFieldValue}>{`${selectedRecord.last_name || ''}, ${selectedRecord.first_name || ''}, ${selectedRecord.middle_name || ''}`}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Alias/Nickname</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.alias_nickname || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Date of Birth</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.date_of_birth || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Age</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.age || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Sex</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.sex || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup} style={{ gridColumn: '1 / -1' }}>
                        <label>Place of Birth</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.place_of_birth || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup} style={{ gridColumn: '1 / -1' }}>
                        <label>Present Address</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.present_address || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup} style={{ gridColumn: '1 / -1' }}>
                        <label>City/Provincial Address</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.city_prov_address || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Telephone No/s</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.telephone_no || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Civil Status</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.civil_status || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Citizenship</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.citizenship || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Religion</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.religion || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Occupation</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.occupation || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Highest Educational Attainment</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.highest_educ_attain || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Skill/s</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.skills || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>No. of Children</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.no_of_children || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup} style={{ gridColumn: '1 / -1' }}>
                        <label>GSIS/SSS/PAG-IBIG/TAN/TIN/CTC No</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.gsis_sss_pagibig_tan_tin_ctc_no || ''}</div>
                      </div>
                    </div>
                  </div>

                  {/* Physical Characteristics Section */}
                  <div className={`${modalStyles.jbrSection} ${modalStyles.jbrHoverLift}`}>
                    <h3 className={modalStyles.jbrSectionTitle}>
                      <span className={modalStyles.jbrInteractiveIcon}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M12 2L12 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                          <path d="M17 5H9.5C8.11929 5 7 6.11929 7 7.5C7 8.88071 8.11929 10 9.5 10H14.5C15.8807 10 17 11.1193 17 12.5C17 13.8807 15.8807 15 14.5 15H7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M8 19L16 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                      </span>
                      Physical Characteristics
                    </h3>
                    <div className={modalStyles.jbrGrid}>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Height</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.height || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Weight</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.weight || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Race</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.race || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Complexion</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.complexion || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Hair</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.hair || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Eyes</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.eyes || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Build</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.build || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Blood Type</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.blood_type || ''}</div>
                      </div>
                       <div className={modalStyles.jbrFieldGroup}>
                        <label>Gang Affiliation</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.gang_affiliation || ''}</div>
                      </div>
                    </div>
                  </div>

                  {/* Spouse Information Section */}
                  <div className={`${modalStyles.jbrSection} ${modalStyles.jbrHoverLift}`}>
                    <h3 className={modalStyles.jbrSectionTitle}>
                      <span className={modalStyles.jbrInteractiveIcon}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M20.84 4.61C19.32 3.09 17.16 3.09 15.64 4.61L12 8.25L8.36 4.61C6.84 3.09 4.68 3.09 3.16 4.61C1.64 6.13 1.64 8.29 3.16 9.81L12 18.65L20.84 9.81C22.36 8.29 22.36 6.13 20.84 4.61Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                      Spouse Information
                    </h3>
                    <div className={modalStyles.jbrGrid}>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Husband/Wife</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.husband_wife || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Occupation</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.occupation_spouse || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup} style={{ gridColumn: '1 / -1' }}>
                        <label>Address</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.address_spouse || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup} style={{ gridColumn: '1 / -1' }}>
                        <label>Place of Birth</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.place_of_birth_spouse || ''}</div>
                      </div>
                    </div>
                  </div>

                  {/* Parent Information Section */}
                  <div className={`${modalStyles.jbrSection} ${modalStyles.jbrHoverLift}`}>
                    <h3 className={modalStyles.jbrSectionTitle}>
                      <span className={modalStyles.jbrInteractiveIcon}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M16 21V19C16 17.9391 15.5786 16.9217 14.8284 16.1716C14.0783 15.4214 13.0609 15 12 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <circle cx="8.5" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                      Parent Information
                    </h3>
                    <div className={modalStyles.jbrGrid} style={{ gridTemplateColumns: '1fr 1fr' }}>
                      <div>
                        <div className={modalStyles.jbrFieldGroup}>
                          <label>Father's Name</label>
                          <div className={modalStyles.jbrFieldValue}>{selectedRecord.parent_info?.father_name || ''}</div>
                        </div>
                        <div className={modalStyles.jbrFieldGroup}>
                          <label>Father's Place of Birth</label>
                          <div className={modalStyles.jbrFieldValue}>{selectedRecord.parent_info?.father_place_of_birth || ''}</div>
                        </div>
                        <div className={modalStyles.jbrFieldGroup}>
                          <label>Father's Occupation</label>
                          <div className={modalStyles.jbrFieldValue}>{selectedRecord.parent_info?.father_occupation || ''}</div>
                        </div>
                        <div className={modalStyles.jbrFieldGroup}>
                          <label>Father's Address</label>
                          <div className={modalStyles.jbrFieldValue}>{selectedRecord.parent_info?.father_address || ''}</div>
                        </div>
                      </div>
                      <div>
                        <div className={modalStyles.jbrFieldGroup}>
                          <label>Mother's Name</label>
                          <div className={modalStyles.jbrFieldValue}>{selectedRecord.parent_info?.mother_name || ''}</div>
                        </div>
                        <div className={modalStyles.jbrFieldGroup}>
                          <label>Mother's Place of Birth</label>
                          <div className={modalStyles.jbrFieldValue}>{selectedRecord.parent_info?.mother_place_of_birth || ''}</div>
                        </div>
                        <div className={modalStyles.jbrFieldGroup}>
                          <label>Mother's Occupation</label>
                          <div className={modalStyles.jbrFieldValue}>{selectedRecord.parent_info?.mother_occupation || ''}</div>
                        </div>
                        <div className={modalStyles.jbrFieldGroup}>
                          <label>Mother's Address</label>
                          <div className={modalStyles.jbrFieldValue}>{selectedRecord.parent_info?.mother_address || ''}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Case Information Section */}
                  <div className={`${modalStyles.jbrSection} ${modalStyles.jbrHoverLift}`}>
                    <h3 className={modalStyles.jbrSectionTitle}>
                      <span className={modalStyles.jbrInteractiveIcon}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M12 3V21M9 12L15 12M9 16L15 16M9 8L15 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M5 21H19C20.1046 21 21 20.1046 21 19V5C21 3.89543 20.1046 3 19 3H5C3.89543 3 3 3.89543 3 5V19C3 20.1046 3.89543 21 5 21Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                      Case Information
                    </h3>
                    <div className={modalStyles.jbrGrid}>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Crim. Case No.</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.offenses?.map(o => o.case_no).join(', ') || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Offense Charged</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.offenses?.map(o => o.offense_charged).join(', ') || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Court of Origin</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.offenses?.map(o => o.court_origin).join(', ') || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Prison No</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.prison_no || ''}</div>
                      </div>
                    </div>
                  </div>

                  {/* Apprehension Data Section */}
                  <div className={`${modalStyles.jbrSection} ${modalStyles.jbrHoverLift}`}>
                    <h3 className={modalStyles.jbrSectionTitle}>
                      <span className={modalStyles.jbrInteractiveIcon}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M13.73 21C13.5542 21.3031 13.3019 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                      Apprehension Data
                    </h3>
                    <div className={modalStyles.jbrGrid}>
                      <div className={modalStyles.jbrFieldGroup} style={{ gridColumn: '1 / -1' }}>
                        <label>Place of Arrest</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.arrest_info?.place_of_arrest || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Time and Date of Arrest</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.arrest_info?.arrest_datetime || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup}>
                        <label>Arresting Officer/Unit</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.arrest_info?.arresting_officer || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup} style={{ gridColumn: '1 / -1' }}>
                        <label>Circumstances Surrounding Arrest</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.arrest_info?.circumstances || ''}</div>
                      </div>
                      <div className={modalStyles.jbrFieldGroup} style={{ gridColumn: '1 / -1' }}>
                        <label>Time and Date Received for Confinement</label>
                        <div className={modalStyles.jbrFieldValue}>{selectedRecord.arrest_info?.received_datetime || ''}</div>
                      </div>
                    </div>
                  </div>

                  {/* Previous Criminal Records Section */}
                  <div className={`${modalStyles.jbrSection} ${modalStyles.jbrHoverLift}`}>
                    <h3 className={modalStyles.jbrSectionTitle}>
                      <span className={modalStyles.jbrInteractiveIcon}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <polyline points="14,2 14,8 20,8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                      Previous Criminal Records
                    </h3>
                    <div style={{ overflowX: 'auto' }}>
                      <table className={modalStyles.jbrTable}>
                        <thead>
                          <tr>
                            <th>Criminal Case No/s</th>
                            <th>Offense/s</th>
                            <th>Court</th>
                            <th>Sentence</th>
                            <th>Date Arrested</th>
                            <th>Date Released</th>
                            <th>Authority for Release</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedRecord.criminal_records && selectedRecord.criminal_records.length > 0 ? (
                            selectedRecord.criminal_records.map((rec, index) => (
                              <tr key={index}>
                                <td>{rec.case_no || ''}</td>
                                <td>{rec.offense || ''}</td>
                                <td>{rec.court || ''}</td>
                                <td>{rec.sentence || ''}</td>
                                <td>{rec.date_arrested || ''}</td>
                                <td>{rec.date_released || ''}</td>
                                <td>{rec.authority_release || ''}</td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan="7" style={{ textAlign: 'center' }}>No criminal records found.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Remanded to RTC Section */}
                  <div className={`${modalStyles.jbrSection} ${modalStyles.jbrHoverLift}`}>
                    <h3 className={modalStyles.jbrSectionTitle}>
                      <span className={modalStyles.jbrInteractiveIcon}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M3 21L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M5 21V7L12 2L19 7V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M9 9V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M15 9V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                      Remanded to RTC
                    </h3>
                    <div style={{ overflowX: 'auto' }}>
                      <table className={modalStyles.jbrTable}>
                        <thead>
                          <tr>
                            <th style={{ width: '100px' }}>Letter</th>
                            <th>SC</th>
                            <th>BR</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedRecord.rtc_records && selectedRecord.rtc_records.length > 0 ? (
                            selectedRecord.rtc_records.map((rtc, index) => (
                              <tr key={index}>
                                <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{rtc.letter || ''}</td>
                                <td>{rtc.sc || ''}</td>
                                <td>{rtc.br || ''}</td>
                              </tr>
                            ))
                          ) : (
                            <>
                              <tr>
                                <td style={{ textAlign: 'center', fontWeight: 'bold' }}>a</td>
                                <td>SC-</td>
                                <td>Br</td>
                              </tr>
                              <tr>
                                <td style={{ textAlign: 'center', fontWeight: 'bold' }}>b</td>
                                <td>SC-</td>
                                <td>Br</td>
                              </tr>
                              <tr>
                                <td style={{ textAlign: 'center', fontWeight: 'bold' }}>c</td>
                                <td>SC-</td>
                                <td>Br</td>
                              </tr>
                            </>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="jbr-modal-overlay">
          <div className="delete-modal-content">
            <div className="delete-modal-header">
              <h3>Confirm Deletion</h3>
            </div>
            
            <div className="delete-modal-body">
              {deleteSuccess ? (
                <div className="delete-success">
                  <div className="success-icon">✓</div>
                  <p>Record deleted successfully!</p>
                </div>
              ) : (
                <>
                  <div className="delete-warning">
                    <div className="warning-icon">⚠️</div>
                    <p>Are you sure you want to delete this record?</p>
                  </div>
                  
                  {recordToDelete && (
                    <div className="record-details">
                      <strong>{recordToDelete.first_name} {recordToDelete.last_name}</strong>
                      <br />
                      <small>This action cannot be undone.</small>
                    </div>
                  )}
                  
                  {deleteError && (
                    <div className="delete-error">
                      <p>{deleteError}</p>
                    </div>
                  )}
                </>
              )}
            </div>
            
            {!deleteSuccess && (
              <div className="delete-modal-actions">
                <button 
                  onClick={cancelDelete} 
                  className="btn-cancel"
                  disabled={isDeleting}
                >
                  Cancel
                </button>
                <button 
                  onClick={confirmDelete} 
                  className="btn-confirm-delete"
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <>
                      <span className="loading-spinner"></span>
                      Deleting...
                    </>
                  ) : (
                    'Delete Record'
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export default JailBookingReportSearch;
