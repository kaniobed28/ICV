import React from 'react';
import styles from './LanguagesInterestsSection.module.css';

const LanguagesInterestsSection = ({ languages, interests, onLanguagesChange, onInterestsChange }) => {
  const handleLanguagesChange = (e) => {
    onLanguagesChange(e.target.value);
  };

  const handleInterestsChange = (e) => {
    onInterestsChange(e.target.value);
  };

  return (
    <section className={styles.container}>
      <div className={`grid sm:grid-cols-2 gap-8 ${styles.grid}`}>
        <div>
          <h2 className="form-section">Languages</h2>
          <label htmlFor="languages" className="form-label">
            List languages, one per line.
          </label>
          <textarea
            id="languages"
            rows="3"
            className="form-textarea"
            placeholder="e.g., English: Native Proficiency"
            value={languages}
            onChange={handleLanguagesChange}
          />
        </div>
        
        <div>
          <h2 className="form-section">Interests</h2>
          <label htmlFor="interests" className="form-label">
            List interests, one per line.
          </label>
          <textarea
            id="interests"
            rows="3"
            className="form-textarea"
            placeholder="e.g., Problem-solving and inventing"
            value={interests}
            onChange={handleInterestsChange}
          />
        </div>
      </div>
    </section>
  );
};

export default LanguagesInterestsSection;