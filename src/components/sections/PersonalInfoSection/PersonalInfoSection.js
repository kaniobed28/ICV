import React from 'react';
import styles from './PersonalInfoSection.module.css';
import { isValidUrl, isValidEmail } from '../../../utils/formHelpers';
import useAiUrlCorrection from '../../../hooks/useAiUrlCorrection';

const PersonalInfoSection = ({ personalInfo, onChange }) => {
  const handleInputChange = (field, value) => {
    onChange(field, value);
  };

  const isEmailValid = isValidEmail(personalInfo.email);
  const isPortfolioValid = isValidUrl(personalInfo.portfolio);
  const isLinkedInValid = isValidUrl(personalInfo.linkedin);
  const isGitHubValid = isValidUrl(personalInfo.github);

  // Use the AI URL correction hook for each URL field
  const portfolioCorrection = useAiUrlCorrection();
  const linkedInCorrection = useAiUrlCorrection();
  const githubCorrection = useAiUrlCorrection();

  // Handle AI correction for each URL field
  const handleAiUrlCorrection = async (field, correctionHook, context) => {
    const url = personalInfo[field];
    const isFieldValid = field === 'portfolio' ? isPortfolioValid : 
                         field === 'linkedin' ? isLinkedInValid : 
                         field === 'github' ? isGitHubValid : true;
    
    if (isFieldValid || !url) return;
    
    const corrected = await correctionHook.correctInvalidUrl(url, context);
    if (corrected) {
      handleInputChange(field, corrected);
      correctionHook.resetCorrection();
    }
  };

  return (
    <section className={styles.container}>
      <h2 className="form-section">Personal Information</h2>
      <div className={`grid md:grid-cols-2 gap-4 ${styles.grid}`}>
        <div>
          <label htmlFor="fullName" className="form-label">Full Name</label>
          <input
            type="text"
            id="fullName"
            className="form-input"
            placeholder="e.g., John Doe"
            value={personalInfo.fullName}
            onChange={(e) => handleInputChange('fullName', e.target.value)}
          />
        </div>
        
        <div>
          <label htmlFor="location" className="form-label">Location</label>
          <input
            type="text"
            id="location"
            className="form-input"
            placeholder="e.g., New York, USA"
            value={personalInfo.location}
            onChange={(e) => handleInputChange('location', e.target.value)}
          />
        </div>
        
        <div>
          <label htmlFor="phone" className="form-label">Phone</label>
          <input
            type="tel"
            id="phone"
            className="form-input"
            placeholder="e.g., +1 (555) 123-4567"
            value={personalInfo.phone}
            onChange={(e) => handleInputChange('phone', e.target.value)}
          />
        </div>
        
        <div>
          <label htmlFor="email" className="form-label">Email</label>
          <input
            type="email"
            id="email"
            className={`form-input ${!isEmailValid ? styles.invalidInput : ''}`}
            placeholder="e.g., john.doe@email.com"
            value={personalInfo.email}
            onChange={(e) => handleInputChange('email', e.target.value)}
          />
          {!isEmailValid && personalInfo.email && (
            <span className={styles.errorText}>Please enter a valid email address</span>
          )}
        </div>
        
        <div>
          <label htmlFor="portfolio" className="form-label">Portfolio URL</label>
          <input
            type="url"
            id="portfolio"
            className={`form-input ${!isPortfolioValid ? styles.invalidInput : ''}`}
            placeholder="https://..."
            value={personalInfo.portfolio}
            onChange={(e) => handleInputChange('portfolio', e.target.value)}
          />
          {!isPortfolioValid && personalInfo.portfolio && (
            <div className={styles.errorContainer}>
              <span className={styles.errorText}>Please enter a valid URL</span>
              <button
                type="button"
                className={styles.aiCorrectButton}
                onClick={() => handleAiUrlCorrection('portfolio', portfolioCorrection, 'Portfolio website')}
                disabled={portfolioCorrection.isCorrecting}
              >
                {portfolioCorrection.isCorrecting ? 'Correcting...' : 'AI Correct'}
              </button>
              {portfolioCorrection.correctionError && (
                <span className={styles.correctionError}>{portfolioCorrection.correctionError}</span>
              )}
            </div>
          )}
        </div>
        
        <div>
          <label htmlFor="linkedin" className="form-label">LinkedIn URL</label>
          <input
            type="url"
            id="linkedin"
            className={`form-input ${!isLinkedInValid ? styles.invalidInput : ''}`}
            placeholder="https://linkedin.com/in/..."
            value={personalInfo.linkedin}
            onChange={(e) => handleInputChange('linkedin', e.target.value)}
          />
          {!isLinkedInValid && personalInfo.linkedin && (
            <div className={styles.errorContainer}>
              <span className={styles.errorText}>Please enter a valid URL</span>
              <button
                type="button"
                className={styles.aiCorrectButton}
                onClick={() => handleAiUrlCorrection('linkedin', linkedInCorrection, 'LinkedIn profile')}
                disabled={linkedInCorrection.isCorrecting}
              >
                {linkedInCorrection.isCorrecting ? 'Correcting...' : 'AI Correct'}
              </button>
              {linkedInCorrection.correctionError && (
                <span className={styles.correctionError}>{linkedInCorrection.correctionError}</span>
              )}
            </div>
          )}
        </div>
        
        <div className={styles.githubField}>
          <label htmlFor="github" className="form-label">GitHub URL</label>
          <input
            type="url"
            id="github"
            className={`form-input ${!isGitHubValid ? styles.invalidInput : ''}`}
            placeholder="https://github.com/..."
            value={personalInfo.github}
            onChange={(e) => handleInputChange('github', e.target.value)}
          />
          {!isGitHubValid && personalInfo.github && (
            <div className={styles.errorContainer}>
              <span className={styles.errorText}>Please enter a valid URL</span>
              <button
                type="button"
                className={styles.aiCorrectButton}
                onClick={() => handleAiUrlCorrection('github', githubCorrection, 'GitHub profile')}
                disabled={githubCorrection.isCorrecting}
              >
                {githubCorrection.isCorrecting ? 'Correcting...' : 'AI Correct'}
              </button>
              {githubCorrection.correctionError && (
                <span className={styles.correctionError}>{githubCorrection.correctionError}</span>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default PersonalInfoSection;