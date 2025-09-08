import React from 'react';
import styles from './PersonalInfoSection.module.css';
import { isValidUrl, isValidEmail } from '../../../utils/formHelpers';

const PersonalInfoSection = ({ personalInfo, onChange }) => {
  const handleInputChange = (field, value) => {
    onChange(field, value);
  };

  const isEmailValid = isValidEmail(personalInfo.email);
  const isPortfolioValid = isValidUrl(personalInfo.portfolio);
  const isLinkedInValid = isValidUrl(personalInfo.linkedin);
  const isGitHubValid = isValidUrl(personalInfo.github);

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
            <span className={styles.errorText}>Please enter a valid URL</span>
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
            <span className={styles.errorText}>Please enter a valid URL</span>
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
            <span className={styles.errorText}>Please enter a valid URL</span>
          )}
        </div>
      </div>
    </section>
  );
};

export default PersonalInfoSection;