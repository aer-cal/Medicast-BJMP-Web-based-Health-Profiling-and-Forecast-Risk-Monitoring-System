import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API_BASE_URL from '../config';
import styles from '../css-isolated/filter_pdl.module.css';

function FilterPdl() {
  const navigate = useNavigate();
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [userData, setUserData] = useState(null);
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filterType, setFilterType] = useState('healthCondition');
  
  const [searchData, setSearchData] = useState({
    value: ''
  });

  // Helper function to calculate age from date of birth
  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return 'N/A';
    
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    
    if (isNaN(birthDate.getTime())) return 'N/A';
    
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age >= 0 ? age : 'N/A';
  };

  // Sorting logic
  const sortedResults = React.useMemo(() => {
    if (!sortColumn) return searchResults;

    const sorted = [...searchResults].sort((a, b) => {
      let aValue, bValue;

      switch (sortColumn) {
        case 'cell':
          aValue = a.cell?.cell_no || '';
          bValue = b.cell?.cell_no || '';
          break;
        case 'lastName':
          aValue = a.last_name || '';
          bValue = b.last_name || '';
          break;
        case 'firstName':
          aValue = a.first_name || '';
          bValue = b.first_name || '';
          break;
        case 'middleName':
          aValue = a.middle_name || '';
          bValue = b.middle_name || '';
          break;
        case 'aka':
          aValue = a.alias_nickname || '';
          bValue = b.alias_nickname || '';
          break;
        case 'age':
          aValue = calculateAge(a.date_of_birth);
          bValue = calculateAge(b.date_of_birth);
          // Handle 'N/A' values - treat as very high number so they appear at the end
          aValue = aValue === 'N/A' ? 999999 : Number(aValue);
          bValue = bValue === 'N/A' ? 999999 : Number(bValue);
          // Direct numeric comparison for age
          return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
        default:
          return 0;
      }

      // String comparison
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [searchResults, sortColumn, sortDirection]);

  // Handle column header click for sorting
  const handleSort = (column) => {
    if (sortColumn === column) {
      // Toggle sort direction if same column
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // Set new column and default to ascending
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  // Get tooltip text for column sorting
  const getSortTooltip = (column) => {
    if (sortColumn === column && sortDirection === 'asc') {
      return 'Sort Z to A';
    }
    return 'Sort A to Z';
  };

  // Render sort indicator
  const renderSortIndicator = (column) => {
    if (sortColumn !== column) {
      return (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.3, marginLeft: '4px' }}>
          <path d="M7 10L12 5L17 10M7 14L12 19L17 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      );
    }
    return sortDirection === 'asc' ? (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginLeft: '4px' }}>
        <path d="M7 14L12 9L17 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ) : (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginLeft: '4px' }}>
        <path d="M7 10L12 15L17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    );
  };

  const handleInputChange = (e) => {
    const { value } = e.target;
    setSearchData({ value });
  };

  const handleFilterTypeSelect = (type) => {
    setFilterType(type);
    setSearchData({ value: '' });
    setShowFilterModal(false);
  };

  // Update time every second
  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Load user data from localStorage
  React.useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUserData(JSON.parse(storedUser));
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
  }, []);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate('/login');
  };

  const formatDate = (date) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (isDropdownOpen && !event.target.closest(`.${styles.profileSection}`)) {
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

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!searchData.value) {
      alert('Please enter a search value');
      return;
    }
    
    setIsLoading(true);
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/hr-info/search-by-health?healthCondition=${encodeURIComponent(searchData.value)}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Search failed');
      }

      const data = await response.json();
      setSearchResults(data);
    } catch (error) {
      console.error('Search error:', error);
      alert('Failed to search records. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.systemApp}>
      {/* System Header */}
      <header className={styles.systemHeader}>
        <div className={styles.headerLeft}>
          <div className={styles.systemLogo}>
            <img src="/BJMPRO-CAR.png" alt="BJMP CAR Logo" className={styles.systemLogoImg} />
            <div className={styles.systemTitle}>
              <h1>MediCast: BJMP Health Monitoring System</h1>
              <p>Bureau of Jail Management and Penology</p>
            </div>
          </div>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.systemInfo}>
            <div className={styles.systemTime}>{currentTime.toLocaleTimeString()}</div>
            <div className={styles.systemUser}>{formatDate(currentTime)}</div>
          </div>
          <div className={styles.profileSection}>
            <div className={styles.profileIcon} onClick={toggleDropdown}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="currentColor"/>
                <path d="M12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16 14 12 14Z" fill="currentColor"/>
              </svg>
            </div>
            {isDropdownOpen && (
              <div className={styles.profileDropdown}>
                <div className={styles.dropdownHeader}>
                  <div className={styles.userInfo}>
                    <div className={styles.userRole}>
                      {userData?.user_type === 'unit_nurse' ? 'Unit Nurse' : 
                       userData?.user_type === 'chief_nurse' ? 'Chief Nurse' : 'User'}
                    </div>
                    <div className={styles.userName}>
                      {userData ? 
                        `${userData.last_name || ''}, ${userData.first_name || ''} ${userData.middle_name || ''}`.trim() 
                        : 'User Name'}
                    </div>
                  </div>
                </div>
                <div className={styles.dropdownDivider}></div>
                <button className={styles.dropdownItem} onClick={handleLogout}>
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

      <div className={styles.jbrSearchPage}>
        {/* Header with home button */}
        <div className={styles.jbrHeader}>
          <button onClick={() => navigate('/')} className={styles.jbrBackBtn}>← Back to Dashboard</button>
          <h1 className={styles.jbrTitle}>Filter by Health Condition</h1>
        </div>

        {/* Search Form */}
        <div className={styles.searchCard}>
          <div className={styles.searchHeader}>
            <div className={styles.searchHeaderIcon}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className={styles.searchHeaderText}>
              <h2>Search PDL Records</h2>
              <p>Select health condition to filter PDL records</p>
            </div>
          </div>
          
          <form onSubmit={handleSearch} className={styles.searchForm}>
            <div className={styles.searchFormGrid}>
              <div className={styles.inputGroup}>
                <div className={styles.inputIcon}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4.5 12.75L6 11.25M6 11.25L7.5 9.75M6 11.25L4.5 9.75M6 11.25L7.5 12.75M10.5 3.75H18.5C19.0304 3.75 19.5391 3.96071 19.9142 4.33579C20.2893 4.71086 20.5 5.21957 20.5 5.75V18.25C20.5 18.7804 20.2893 19.2891 19.9142 19.6642C19.5391 20.0393 19.0304 20.25 18.5 20.25H10.5C9.96957 20.25 9.46086 20.0393 9.08579 19.6642C8.71071 19.2891 8.5 18.7804 8.5 18.25V5.75C8.5 5.21957 8.71071 4.71086 9.08579 4.33579C9.46086 3.96071 9.96957 3.75 10.5 3.75Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <div className={styles.inputWrapper}>
                  <label className={styles.inputLabel}>
                    {filterType === 'healthCondition' && 'Health Condition'}
                    {filterType === 'bmi' && 'BMI Range'}
                    {filterType === 'age' && 'Age Range'}
                    {filterType === 'bloodPressure' && 'Blood Pressure'}
                    {filterType === 'drugHistory' && 'Drug History'}
                    {filterType === 'smokingHistory' && 'Smoking History'}
                    {filterType === 'alcoholHistory' && 'Alcohol History'}
                    {filterType === 'sex' && 'Sex'}
                    {filterType === 'civilStatus' && 'Civil Status'}
                    {filterType === 'education' && 'Educational Attainment'}
                    {filterType === 'address' && 'Address'}
                    {filterType === 'dateOfCommitment' && 'Date of Commitment'}
                    {filterType === 'case' && 'Case'}
                    {filterType === 'bloodType' && 'Blood Type'}
                    {filterType === 'bodyMark' && 'Body Mark Type'}
                  </label>
                  
                  {filterType === 'healthCondition' && (
                    <select
                      name="value"
                      value={searchData.value}
                      onChange={handleInputChange}
                      className={styles.searchInput}
                    >
                      <option value="">Select Health Condition</option>
                      <option value="Healthy">Healthy</option>
                      <option value="Asthma">Asthma</option>
                      <option value="Cancer">Cancer</option>
                      <option value="Dengue">Dengue</option>
                      <option value="Diabetes">Diabetes</option>
                      <option value="Epilepsy">Epilepsy</option>
                      <option value="Heart Disease">Heart Disease</option>
                      <option value="Hepatitis A">Hepatitis A</option>
                      <option value="Hepatitis B">Hepatitis B</option>
                      <option value="Hepatitis C">Hepatitis C</option>
                      <option value="HIV/AIDS">HIV/AIDS</option>
                      <option value="Hypertension">Hypertension</option>
                      <option value="Kidney Disease">Kidney Disease</option>
                      <option value="Liver Disease">Liver Disease</option>
                      <option value="Pneumonia">Pneumonia</option>
                      <option value="Sexually Transmitted Infections">Sexually Transmitted Infections</option>
                      <option value="Tuberculosis">Tuberculosis</option>
                      <option value="Typhoid Fever">Typhoid Fever</option>
                      <option value="Other">Other</option>
                    </select>
                  )}

                  {(filterType === 'bmi' || filterType === 'age') && (
                    <div className={styles.rangeInputs}>
                      <input
                        type="number"
                        name="min"
                        placeholder="Min"
                        className={styles.searchInput}
                        style={{ flex: 1 }}
                      />
                      <span style={{ color: '#94a3b8', fontSize: '0.875rem' }}>to</span>
                      <input
                        type="number"
                        name="max"
                        placeholder="Max"
                        className={styles.searchInput}
                        style={{ flex: 1 }}
                      />
                    </div>
                  )}

                  {(filterType === 'drugHistory' || filterType === 'smokingHistory' || filterType === 'alcoholHistory') && (
                    <select
                      name="value"
                      value={searchData.value}
                      onChange={handleInputChange}
                      className={styles.searchInput}
                    >
                      <option value="">Select</option>
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  )}

                  {filterType === 'sex' && (
                    <select
                      name="value"
                      value={searchData.value}
                      onChange={handleInputChange}
                      className={styles.searchInput}
                    >
                      <option value="">Select Sex</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  )}

                  {filterType === 'civilStatus' && (
                    <select
                      name="value"
                      value={searchData.value}
                      onChange={handleInputChange}
                      className={styles.searchInput}
                    >
                      <option value="">Select Civil Status</option>
                      <option value="Single">Single</option>
                      <option value="Married">Married</option>
                      <option value="Widowed">Widowed</option>
                      <option value="Separated">Separated</option>
                    </select>
                  )}

                  {filterType === 'education' && (
                    <select
                      name="value"
                      value={searchData.value}
                      onChange={handleInputChange}
                      className={styles.searchInput}
                    >
                      <option value="">Select Educational Attainment</option>
                      <option value="Elementary">Elementary</option>
                      <option value="High School">High School</option>
                      <option value="College">College</option>
                      <option value="Vocational">Vocational</option>
                    </select>
                  )}

                  {filterType === 'bloodType' && (
                    <select
                      name="value"
                      value={searchData.value}
                      onChange={handleInputChange}
                      className={styles.searchInput}
                    >
                      <option value="">Select Blood Type</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  )}

                  {filterType === 'bodyMark' && (
                    <select
                      name="value"
                      value={searchData.value}
                      onChange={handleInputChange}
                      className={styles.searchInput}
                    >
                      <option value="">Select Body Mark Type</option>
                      <option value="Tattoo">Tattoo</option>
                      <option value="Scar">Scar</option>
                      <option value="Birthmark">Birthmark</option>
                      <option value="Other">Other</option>
                    </select>
                  )}

                  {(filterType === 'address' || filterType === 'case' || filterType === 'bloodPressure') && (
                    <input
                      type="text"
                      name="value"
                      value={searchData.value}
                      onChange={handleInputChange}
                      className={styles.searchInput}
                      placeholder={`Enter ${filterType === 'address' ? 'address' : filterType === 'case' ? 'case' : 'blood pressure (e.g., 120/80)'}`}
                      autoComplete="off"
                    />
                  )}

                  {filterType === 'dateOfCommitment' && (
                    <div className={styles.rangeInputs}>
                      <input
                        type="date"
                        name="dateFrom"
                        className={styles.searchInput}
                        style={{ flex: 1 }}
                      />
                      <span style={{ color: '#94a3b8', fontSize: '0.875rem' }}>to</span>
                      <input
                        type="date"
                        name="dateTo"
                        className={styles.searchInput}
                        style={{ flex: 1 }}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className={styles.searchActions}>
              <button 
                type="button" 
                className={styles.filterButton}
                onClick={() => setShowFilterModal(true)}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3 4.5H21V6.5L14 14V20L10 22V14L3 6.5V4.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Advanced Filters
              </button>
              <button type="submit" className={styles.searchButton} disabled={isLoading}>
                {isLoading ? (
                  <>
                    <div className={styles.searchSpinner}></div>
                    Searching...
                  </>
                ) : (
                  <>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Search Records
                  </>
                )}
              </button>
              
              <button 
                type="button" 
                className={styles.clearButton}
                onClick={() => setSearchData({ value: '' })}
              >
                Clear
              </button>
            </div>
          </form>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className={styles.resultsSection}>
            <div className={styles.resultsHeader}>
              <div className={styles.resultsHeaderIcon}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 11H15M9 15H15M17 21H7C5.89543 21 5 20.1046 5 19V5C5 3.89543 5.89543 3 7 3H12.5858C12.851 3 13.1054 3.10536 13.2929 3.29289L19.7071 9.70711C19.8946 9.89464 20 10.149 20 10.4142V19C20 20.1046 19.1046 21 18 21H17Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className={styles.resultsHeaderText}>
                <h3>Searching...</h3>
                <p>Please wait while we search for PDL records</p>
              </div>
            </div>
            <div className={styles.resultsContainer}>
              <div className={styles.loadingState}>
                <div className={styles.loadingSpinner}></div>
                <p>Searching PDL records...</p>
              </div>
            </div>
          </div>
        )}

        {/* Search Results */}
        {!isLoading && searchResults.length > 0 && (
          <div className={styles.resultsSection}>
            <div className={styles.resultsHeader}>
              <div className={styles.resultsHeaderIcon}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 11H15M9 15H15M17 21H7C5.89543 21 5 20.1046 5 19V5C5 3.89543 5.89543 3 7 3H12.5858C12.851 3 13.1054 3.10536 13.2929 3.29289L19.7071 9.70711C19.8946 9.89464 20 10.149 20 10.4142V19C20 20.1046 19.1046 21 18 21H17Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className={styles.resultsHeaderText}>
                <h3>Search Results</h3>
                <p>Showing {sortedResults.length} record(s)</p>
              </div>
            </div>
            <div className={styles.resultsTableContainer}>
                <table className={styles.resultsTable}>
                  <thead>
                    <tr>
                      <th className={styles.tableHeader}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          Current Cell
                        </div>
                      </th>
                      <th className={styles.tableHeader} onClick={() => handleSort('lastName')} style={{ cursor: 'pointer', userSelect: 'none' }} title={getSortTooltip('lastName')}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          Last Name
                          {renderSortIndicator('lastName')}
                        </div>
                      </th>
                      <th className={styles.tableHeader} onClick={() => handleSort('firstName')} style={{ cursor: 'pointer', userSelect: 'none' }} title={getSortTooltip('firstName')}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          First Name
                          {renderSortIndicator('firstName')}
                        </div>
                      </th>
                      <th className={styles.tableHeader} onClick={() => handleSort('middleName')} style={{ cursor: 'pointer', userSelect: 'none' }} title={getSortTooltip('middleName')}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          Middle Name
                          {renderSortIndicator('middleName')}
                        </div>
                      </th>
                      <th className={styles.tableHeader} onClick={() => handleSort('aka')} style={{ cursor: 'pointer', userSelect: 'none' }} title={getSortTooltip('aka')}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          AKA
                          {renderSortIndicator('aka')}
                        </div>
                      </th>
                      <th className={styles.tableHeader} onClick={() => handleSort('age')} style={{ cursor: 'pointer', userSelect: 'none' }} title={getSortTooltip('age')}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          Age
                          {renderSortIndicator('age')}
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedResults.map((record, index) => (
                      <tr key={index} className={styles.tableRow}>
                        <td className={styles.tableCell}>
                          <span className={`${styles.cellBadge} ${record.cell ? styles.cellBadgeAssigned : styles.cellBadgeUnassigned}`}>
                            {record.cell?.cell_no || 'Unassigned'}
                          </span>
                        </td>
                        <td className={styles.tableCell}>
                          <span className={styles.cellText}>{record.last_name || 'N/A'}</span>
                        </td>
                        <td className={styles.tableCell}>
                          <span className={styles.cellText}>{record.first_name || 'N/A'}</span>
                        </td>
                        <td className={styles.tableCell}>
                          <span className={styles.cellText}>{record.middle_name || 'N/A'}</span>
                        </td>
                        <td className={styles.tableCell}>
                          <span className={styles.cellText}>{record.alias_nickname || 'N/A'}</span>
                        </td>
                        <td className={styles.tableCell}>
                          <span className={styles.cellText}>{calculateAge(record.date_of_birth)}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && searchResults.length === 0 && searchData.value === '' && (
          <div className={styles.emptyState}>
            <svg className={styles.emptyStateIcon} width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <h4>No Search Performed</h4>
            <p>Enter search criteria above to find PDL records</p>
          </div>
        )}

        {/* No Results */}
        {!isLoading && searchResults.length === 0 && searchData.value !== '' && (
          <div className={styles.emptyState}>
            <svg className={styles.emptyStateIcon} width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10 10L14 14M14 10L10 14M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <h4>No Results Found</h4>
            <p>No PDL records match your search criteria. Try different search terms.</p>
          </div>
        )}
      </div>

      {/* Filter Modal */}
      {showFilterModal && (
        <div className={styles.modalOverlay} onClick={() => setShowFilterModal(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3>Select Filter Type</h3>
              <button className={styles.modalCloseBtn} onClick={() => setShowFilterModal(false)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.filterButtonsGrid}>
                <button className={`${styles.filterTypeButton} ${filterType === 'healthCondition' ? styles.active : ''}`} onClick={() => handleFilterTypeSelect('healthCondition')}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4.5 12.75L6 11.25M6 11.25L7.5 9.75M6 11.25L4.5 9.75M6 11.25L7.5 12.75M10.5 3.75H18.5C19.0304 3.75 19.5391 3.96071 19.9142 4.33579C20.2893 4.71086 20.5 5.21957 20.5 5.75V18.25C20.5 18.7804 20.2893 19.2891 19.9142 19.6642C19.5391 20.0393 19.0304 20.25 18.5 20.25H10.5C9.96957 20.25 9.46086 20.0393 9.08579 19.6642C8.71071 19.2891 8.5 18.7804 8.5 18.25V5.75C8.5 5.21957 8.71071 4.71086 9.08579 4.33579C9.46086 3.96071 9.96957 3.75 10.5 3.75Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Health Condition
                </button>
                <button className={`${styles.filterTypeButton} ${filterType === 'bmi' ? styles.active : ''}`} onClick={() => handleFilterTypeSelect('bmi')}>BMI</button>
                <button className={`${styles.filterTypeButton} ${filterType === 'age' ? styles.active : ''}`} onClick={() => handleFilterTypeSelect('age')}>Age</button>
                <button className={`${styles.filterTypeButton} ${filterType === 'bloodPressure' ? styles.active : ''}`} onClick={() => handleFilterTypeSelect('bloodPressure')}>Blood Pressure</button>
                <button className={`${styles.filterTypeButton} ${filterType === 'drugHistory' ? styles.active : ''}`} onClick={() => handleFilterTypeSelect('drugHistory')}>Drug History</button>
                <button className={`${styles.filterTypeButton} ${filterType === 'smokingHistory' ? styles.active : ''}`} onClick={() => handleFilterTypeSelect('smokingHistory')}>Smoking History</button>
                <button className={`${styles.filterTypeButton} ${filterType === 'alcoholHistory' ? styles.active : ''}`} onClick={() => handleFilterTypeSelect('alcoholHistory')}>Alcohol History</button>
                <button className={`${styles.filterTypeButton} ${filterType === 'sex' ? styles.active : ''}`} onClick={() => handleFilterTypeSelect('sex')}>Sex</button>
                <button className={`${styles.filterTypeButton} ${filterType === 'civilStatus' ? styles.active : ''}`} onClick={() => handleFilterTypeSelect('civilStatus')}>Civil Status</button>
                <button className={`${styles.filterTypeButton} ${filterType === 'education' ? styles.active : ''}`} onClick={() => handleFilterTypeSelect('education')}>Educational Attainment</button>
                <button className={`${styles.filterTypeButton} ${filterType === 'address' ? styles.active : ''}`} onClick={() => handleFilterTypeSelect('address')}>Address</button>
                <button className={`${styles.filterTypeButton} ${filterType === 'dateOfCommitment' ? styles.active : ''}`} onClick={() => handleFilterTypeSelect('dateOfCommitment')}>Date of Commitment</button>
                <button className={`${styles.filterTypeButton} ${filterType === 'case' ? styles.active : ''}`} onClick={() => handleFilterTypeSelect('case')}>Case</button>
                <button className={`${styles.filterTypeButton} ${filterType === 'bloodType' ? styles.active : ''}`} onClick={() => handleFilterTypeSelect('bloodType')}>Blood Type</button>
                <button className={`${styles.filterTypeButton} ${filterType === 'bodyMark' ? styles.active : ''}`} onClick={() => handleFilterTypeSelect('bodyMark')}>Body Mark Type</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default FilterPdl;
