import React, { useState, useEffect } from 'react';
import styles from '../css-isolated/sa_resetuserpassword.module.css';

function SaResetUserPassword() {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isResetting, setIsResetting] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [errors, setErrors] = useState({});

  // Fetch all users from the database
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8000/api/users', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const data = await response.json();
      
      if (response.ok && data.success) {
        setUsers(data.data);
      } else {
        setErrors({ general: data.message || 'Failed to fetch users.' });
      }
    } catch (error) {
      console.error('Fetch users error:', error);
      setErrors({ general: 'Network error. Please check your connection.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (userId, userEmail) => {
    const confirmed = window.confirm(
      `Are you sure you want to reset the password for ${userEmail}?\n\nThis will set their password to a default value and mark their account for password reset.`
    );

    if (!confirmed) return;

    setIsResetting(prev => ({ ...prev, [userId]: true }));
    setErrors({});

    try {
      const response = await fetch(`http://localhost:8000/api/users/${userId}/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const data = await response.json();

      if (response.ok && data.success) {
        alert(`Password reset successfully!\n\nUser: ${userEmail}\nNew Password: ${data.new_password}\n\nPlease share this temporary password with the user securely.`);
        // Refresh the users list to update the status
        fetchUsers();
      } else {
        setErrors({ 
          general: data.message || 'Failed to reset password. Please try again.' 
        });
      }
    } catch (error) {
      console.error('Reset password error:', error);
      setErrors({ 
        general: 'Network error. Please check your connection and try again.' 
      });
    } finally {
      setIsResetting(prev => ({ ...prev, [userId]: false }));
    }
  };

  // Filter users based on search term
  const filteredUsers = users.filter(user => 
    user.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.middle_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={styles.contentWrapper}>
      {/* Main Form Section */}
      <div className={styles.formSection}>
        
        {/* Section Header with Icon */}
        <div className={styles.sectionHeader}>
          <div className={styles.sectionIcon}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M15 12C15 13.6569 13.6569 15 12 15C10.3431 15 9 13.6569 9 12C9 10.3431 10.3431 9 12 9C13.6569 9 15 10.3431 15 12Z" stroke="currentColor" strokeWidth="2"/>
              <path d="M21 12C21 12 18 18 12 18C6 18 3 12 3 12C3 12 6 6 12 6C18 6 21 12 21 12Z" stroke="currentColor" strokeWidth="2"/>
              <path d="M9 9L15 15" stroke="currentColor" strokeWidth="2"/>
            </svg>
          </div>
          <div>
            <h3 className={styles.sectionTitle}>User Password Management</h3>
            <div className={styles.sectionAccent}></div>
          </div>
        </div>

        {/* Error Alert */}
        {errors.general && (
          <div className={styles.errorAlert}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2"/>
            </svg>
            {errors.general}
          </div>
        )}

        {/* Search and Controls */}
        <div className={styles.controlsSection}>
          <div className={styles.searchContainer}>
            <div className={styles.searchInputContainer}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2"/>
              </svg>
              <input
                type="text"
                placeholder="Search users by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
            </div>
          </div>
          
          <button
            onClick={fetchUsers}
            className={styles.refreshButton}
            disabled={isLoading}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 12C3 12 3 4.5 10.5 4.5C18 4.5 21 12 21 12" stroke="currentColor" strokeWidth="2"/>
              <path d="M21 12C21 12 21 19.5 13.5 19.5C6 19.5 3 12 3 12" stroke="currentColor" strokeWidth="2"/>
              <path d="M7 8L3 12L7 16" stroke="currentColor" strokeWidth="2"/>
              <path d="M17 16L21 12L17 8" stroke="currentColor" strokeWidth="2"/>
            </svg>
            {isLoading ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        {/* Users Table */}
        <div className={styles.tableContainer}>
          {isLoading ? (
            <div className={styles.loadingState}>
              <svg width="40" height="40" className={styles.loadingSpinner} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2V6M12 18V22M4.93 4.93L7.76 7.76M16.24 16.24L19.07 19.07M2 12H6M18 12H22M4.93 19.07L7.76 16.24M16.24 7.76L19.07 4.93" stroke="currentColor" strokeWidth="2"/>
              </svg>
              <p>Loading users...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className={styles.emptyState}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 7C16 9.20914 14.2091 11 12 11C9.79086 11 8 9.20914 8 7C8 4.79086 9.79086 3 12 3C14.2091 3 16 4.79086 16 7Z" stroke="currentColor" strokeWidth="2"/>
                <path d="M12 14C8.13401 14 5 17.134 5 21H19C19 17.134 15.866 14 12 14Z" stroke="currentColor" strokeWidth="2"/>
              </svg>
              <p>No users found</p>
              {searchTerm && <p>Try adjusting your search criteria</p>}
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.usersTable}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Password Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(user => (
                    <tr key={user.id} className={styles.tableRow}>
                      <td className={styles.idCell}>{user.id}</td>
                      <td className={styles.nameCell}>
                        <div className={styles.userInfo}>
                          <div className={styles.userName}>
                            {user.first_name} {user.middle_name} {user.last_name}
                          </div>
                          {user.middle_name && (
                            <div className={styles.userNameParts}>
                              {user.first_name} • {user.middle_name} • {user.last_name}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className={styles.emailCell}>{user.email}</td>
                      <td className={styles.statusCell}>
                        <span className={`${styles.statusBadge} ${
                          user.is_forgetpassword === 1 ? styles.statusNeedsReset : styles.statusNormal
                        }`}>
                          {user.is_forgetpassword === 1 ? 'Needs Reset' : 'Normal'}
                        </span>
                      </td>
                      <td className={styles.actionCell}>
                        <button
                          onClick={() => handleResetPassword(user.id, user.email)}
                          disabled={isResetting[user.id]}
                          className={`${styles.resetButton} ${isResetting[user.id] ? styles.resetting : ''}`}
                        >
                          {isResetting[user.id] ? (
                            <>
                              <svg width="14" height="14" className={styles.buttonSpinner} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M12 2V6M12 18V22M4.93 4.93L7.76 7.76M16.24 16.24L19.07 19.07M2 12H6M18 12H22M4.93 19.07L7.76 16.24M16.24 7.76L19.07 4.93" stroke="currentColor" strokeWidth="2"/>
                              </svg>
                              Resetting...
                            </>
                          ) : (
                            <>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                                <circle cx="12" cy="16" r="1" fill="currentColor"/>
                                <path d="M7 11V7C7 5.67392 7.52678 4.40215 8.46447 3.46447C9.40215 2.52678 10.6739 2 12 2C13.3261 2 14.5979 2.52678 15.5355 3.46447C16.4732 4.40215 17 5.67392 17 7V11" stroke="currentColor" strokeWidth="2"/>
                              </svg>
                              Reset Password
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Summary Info */}
        {!isLoading && filteredUsers.length > 0 && (
          <div className={styles.summarySection}>
            <div className={styles.summaryStats}>
              <div className={styles.statItem}>
                <span className={styles.statNumber}>{filteredUsers.length}</span>
                <span className={styles.statLabel}>Total Users</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statNumber}>
                  {filteredUsers.filter(user => user.is_forgetpassword === 1).length}
                </span>
                <span className={styles.statLabel}>Need Password Reset</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statNumber}>
                  {filteredUsers.filter(user => user.is_forgetpassword === 0).length}
                </span>
                <span className={styles.statLabel}>Normal Status</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SaResetUserPassword;