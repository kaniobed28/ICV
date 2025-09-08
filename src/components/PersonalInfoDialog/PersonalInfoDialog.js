import React, { useState } from 'react';
import styles from './PersonalInfoDialog.module.css';

const PersonalInfoDialog = ({ 
  isOpen, 
  onSubmit, 
  onCancel, 
  initialData = {} 
}) => {
  const [personalInfo, setPersonalInfo] = useState({
    fullName: initialData.fullName || '',
    email: initialData.email || '',
    phone: initialData.phone || '',
    location: initialData.location || '',
    portfolio: initialData.portfolio || '',
    linkedin: initialData.linkedin || '',
    github: initialData.github || ''
  });

  const [errors, setErrors] = useState({});

  const updateField = (field, value) => {
    setPersonalInfo(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!personalInfo.fullName.trim() && !personalInfo.email.trim()) {
      newErrors.general = 'Please provide at least your name or email address';
    }
    
    if (personalInfo.email && !isValidEmail(personalInfo.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    if (personalInfo.portfolio && !isValidUrl(personalInfo.portfolio)) {
      newErrors.portfolio = 'Please enter a valid URL';
    }
    
    if (personalInfo.linkedin && !isValidUrl(personalInfo.linkedin)) {
      newErrors.linkedin = 'Please enter a valid LinkedIn URL';
    }
    
    if (personalInfo.github && !isValidUrl(personalInfo.github)) {
      newErrors.github = 'Please enter a valid GitHub URL';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isValidUrl = (url) => {
    try {
      new URL(url.startsWith('http') ? url : `https://${url}`);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onSubmit(personalInfo);
    }
  };

  const handleCancel = () => {
    setPersonalInfo({
      fullName: '',
      email: '',
      phone: '',
      location: '',
      portfolio: '',
      linkedin: '',
      github: ''
    });
    setErrors({});
    onCancel();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSubmit();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={handleCancel}>
      <div className={styles.dialog} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>Personal Information</h2>
          <button 
            className={styles.closeButton}
            onClick={handleCancel}
            aria-label="Close dialog"
          >
            ×
          </button>
        </div>

        <div className={styles.content}>
          <p className={styles.description}>
            To generate a CV from the job description, please provide some basic personal information. 
            This will be used to create a personalized CV template that you can customize.
          </p>

          {errors.general && (
            <div className={styles.generalError}>
              {errors.general}
            </div>
          )}

          <div className={styles.form}>
            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="fullName" className={styles.label}>
                  Full Name *
                </label>
                <input
                  id="fullName"
                  type="text"
                  className={`${styles.input} ${errors.fullName ? styles.inputError : ''}`}
                  value={personalInfo.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Your full name"
                  autoFocus
                />
                {errors.fullName && (
                  <div className={styles.fieldError}>{errors.fullName}</div>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor="email" className={styles.label}>
                  Email Address *
                </label>
                <input
                  id="email"
                  type="email"
                  className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                  value={personalInfo.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="your.email@example.com"
                />
                {errors.email && (
                  <div className={styles.fieldError}>{errors.email}</div>
                )}
              </div>
            </div>

            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="phone" className={styles.label}>
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  className={styles.input}
                  value={personalInfo.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Your phone number"
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="location" className={styles.label}>
                  Location
                </label>
                <input
                  id="location"
                  type="text"
                  className={styles.input}
                  value={personalInfo.location}
                  onChange={(e) => updateField('location', e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="City, Country"
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="portfolio" className={styles.label}>
                Portfolio Website
              </label>
              <input
                id="portfolio"
                type="url"
                className={`${styles.input} ${errors.portfolio ? styles.inputError : ''}`}
                value={personalInfo.portfolio}
                onChange={(e) => updateField('portfolio', e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="https://yourportfolio.com"
              />
              {errors.portfolio && (
                <div className={styles.fieldError}>{errors.portfolio}</div>
              )}
            </div>

            <div className={styles.row}>
              <div className={styles.field}>
                <label htmlFor="linkedin" className={styles.label}>
                  LinkedIn Profile
                </label>
                <input
                  id="linkedin"
                  type="url"
                  className={`${styles.input} ${errors.linkedin ? styles.inputError : ''}`}
                  value={personalInfo.linkedin}
                  onChange={(e) => updateField('linkedin', e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="https://linkedin.com/in/yourprofile"
                />
                {errors.linkedin && (
                  <div className={styles.fieldError}>{errors.linkedin}</div>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor="github" className={styles.label}>
                  GitHub Profile
                </label>
                <input
                  id="github"
                  type="url"
                  className={`${styles.input} ${errors.github ? styles.inputError : ''}`}
                  value={personalInfo.github}
                  onChange={(e) => updateField('github', e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="https://github.com/yourusername"
                />
                {errors.github && (
                  <div className={styles.fieldError}>{errors.github}</div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <div className={styles.hint}>
            Press Ctrl+Enter to generate CV, or Esc to cancel
          </div>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={handleCancel}
            >
              Cancel
            </button>
            <button
              type="button"
              className={styles.submitButton}
              onClick={handleSubmit}
            >
              Generate CV Template
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonalInfoDialog;