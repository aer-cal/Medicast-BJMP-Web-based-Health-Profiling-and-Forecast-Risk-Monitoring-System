import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import styles from '../css-isolated/register.module.css';

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    first_name: '',
    middle_name: '',
    last_name: '',
    email: '',
    password: '',
    confirm_password: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // First name validation
    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First name is required';
    }

    // Last name validation
    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Last name is required';
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters long';
    }

    // Confirm password validation
    if (!formData.confirm_password) {
      newErrors.confirm_password = 'Please confirm your password';
    } else if (formData.password !== formData.confirm_password) {
      newErrors.confirm_password = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch('http://localhost:8000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          first_name: formData.first_name,
          middle_name: formData.middle_name,
          last_name: formData.last_name,
          email: formData.email,
          password: formData.password,
          password_confirmation: formData.confirm_password
        })
      });

      const data = await response.json();

      if (response.ok) {
        // On successful registration, redirect to login
        navigate('/login', { 
          state: { 
            message: 'Registration successful! Please log in with your credentials.' 
          } 
        });
      } else {
        // Handle validation errors from Laravel
        if (data.errors) {
          const backendErrors = {};
          Object.keys(data.errors).forEach(key => {
            backendErrors[key] = data.errors[key][0]; // Take first error message
          });
          setErrors(backendErrors);
        } else {
          setErrors({ 
            general: data.message || 'Registration failed. Please try again.' 
          });
        }
      }
      
    } catch (error) {
      console.error('Registration error:', error);
      setErrors({ 
        general: 'Registration failed. Please check your connection and try again.' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.registerContainer}>
      <div className={styles.registerBackground}>
        <div className={styles.animatedBg}>
          <div className={`${styles.floatingElement} ${styles.element1}`}></div>
          <div className={`${styles.floatingElement} ${styles.element2}`}></div>
          <div className={`${styles.floatingElement} ${styles.element3}`}></div>
          <div className={`${styles.floatingElement} ${styles.element4}`}></div>
          <div className={`${styles.floatingElement} ${styles.element5}`}></div>
        </div>
      </div>

      <div className={styles.registerContent}>
        <div className={styles.registerHeader}>
          <div className={styles.logoSection}>
            <img src="/BJMPRO-CAR.png" alt="BJMP Logo" className={styles.registerLogo} />
            <div className={styles.registerTitle}>
              <h1>BJMP Management System</h1>
              <p>Bureau of Jail Management and Penology</p>
            </div>
          </div>
        </div>

        <div className={styles.registerFormContainer}>
          <div className={styles.registerCard}>
            <div className={styles.registerHeaderText}>
              <h2>Create Account</h2>
              <p>Join the BJMP Management System</p>
            </div>

            {errors.general && (
              <div className={`${styles.errorMessage} ${styles.generalError}`}>
                {errors.general}
              </div>
            )}

            <form className={styles.registerForm} onSubmit={handleSubmit}>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="first_name">First Name *</label>
                  <input
                    type="text"
                    id="first_name"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleInputChange}
                    className={errors.first_name ? styles.error : ''}
                    placeholder="Enter your first name"
                  />
                  {errors.first_name && (
                    <span className={styles.errorMessage}>{errors.first_name}</span>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="middle_name">Middle Name</label>
                  <input
                    type="text"
                    id="middle_name"
                    name="middle_name"
                    value={formData.middle_name}
                    onChange={handleInputChange}
                    placeholder="Enter your middle name (optional)"
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="last_name">Last Name *</label>
                <input
                  type="text"
                  id="last_name"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleInputChange}
                  className={errors.last_name ? styles.error : ''}
                  placeholder="Enter your last name"
                />
                {errors.last_name && (
                  <span className={styles.errorMessage}>{errors.last_name}</span>
                )}
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="email">Email Address *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={errors.email ? styles.error : ''}
                  placeholder="Enter your email address"
                />
                {errors.email && (
                  <span className={styles.errorMessage}>{errors.email}</span>
                )}
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label htmlFor="password">Password *</label>
                  <div className={styles.passwordInputContainer}>
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className={errors.password ? styles.error : ''}
                      placeholder="Create a password"
                    />
                    <button
                      type="button"
                      className={styles.passwordToggle}
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M9.88 9.88C10.1546 9.58525 10.4859 9.34884 10.8538 9.18488C11.2218 9.02091 11.6191 8.93274 12.0219 8.92563C12.4247 8.91853 12.8248 8.99262 13.1984 9.14351C13.5719 9.29439 13.9113 9.51897 14.1962 9.80385C14.4811 10.0887 14.7056 10.4281 14.8565 10.8016C15.0074 11.1752 15.0815 11.5753 15.0744 11.9781C15.0673 12.3809 14.9791 12.7782 14.8151 13.1462C14.6512 13.5141 14.4148 13.8454 14.12 14.12M9.88 9.88L14.12 14.12M9.88 9.88L3 3M14.12 14.12L21 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M9.9 4.24C10.5883 4.0789 11.2931 3.99836 12 4C19 4 23 12 23 12C22.393 13.1356 21.6691 14.2048 20.84 15.19L17.94 17.94C16.2306 19.243 14.1491 19.9649 12 20C5 20 1 12 1 12C2.24389 9.68192 4.23086 7.65663 6.69 6.31L9.9 4.24Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5"/>
                        </svg>
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <span className={styles.errorMessage}>{errors.password}</span>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="confirm_password">Confirm Password *</label>
                  <div className={styles.passwordInputContainer}>
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      id="confirm_password"
                      name="confirm_password"
                      value={formData.confirm_password}
                      onChange={handleInputChange}
                      className={errors.confirm_password ? styles.error : ''}
                      placeholder="Confirm your password"
                    />
                    <button
                      type="button"
                      className={styles.passwordToggle}
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    >
                      {showConfirmPassword ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M9.88 9.88C10.1546 9.58525 10.4859 9.34884 10.8538 9.18488C11.2218 9.02091 11.6191 8.93274 12.0219 8.92563C12.4247 8.91853 12.8248 8.99262 13.1984 9.14351C13.5719 9.29439 13.9113 9.51897 14.1962 9.80385C14.4811 10.0887 14.7056 10.4281 14.8565 10.8016C15.0074 11.1752 15.0815 11.5753 15.0744 11.9781C15.0673 12.3809 14.9791 12.7782 14.8151 13.1462C14.6512 13.5141 14.4148 13.8454 14.12 14.12M9.88 9.88L14.12 14.12M9.88 9.88L3 3M14.12 14.12L21 21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M9.9 4.24C10.5883 4.0789 11.2931 3.99836 12 4C19 4 23 12 23 12C22.393 13.1356 21.6691 14.2048 20.84 15.19L17.94 17.94C16.2306 19.243 14.1491 19.9649 12 20C5 20 1 12 1 12C2.24389 9.68192 4.23086 7.65663 6.69 6.31L9.9 4.24Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5"/>
                        </svg>
                      )}
                    </button>
                  </div>
                  {errors.confirm_password && (
                    <span className={styles.errorMessage}>{errors.confirm_password}</span>
                  )}
                </div>
              </div>

              <button 
                type="submit" 
                className={`${styles.registerBtn} ${isLoading ? styles.loading : ''}`}
                disabled={isLoading}
              >
                <span className={styles.buttonText}>Create Account</span>
                {isLoading && (
                  <div className={styles.loadingSpinner}>
                    <div className={styles.spinner}></div>
                  </div>
                )}
              </button>
            </form>

            <div className={styles.registerFooter}>
              <p>
                Already have an account? 
                <Link to="/login" className={styles.loginLink}>Sign In</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
