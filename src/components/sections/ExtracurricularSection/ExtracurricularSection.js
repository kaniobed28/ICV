import React from 'react';
import styles from './ExtracurricularSection.module.css';

const ExtracurricularSection = ({ extracurricular, onChange }) => {
  const handleChange = (e) => {
    onChange(e.target.value);
  };

  return (
    <section className={styles.container}>
      <h2 className="form-section">Extracurricular Activities</h2>
      <div>
        <label htmlFor="extracurricular" className="form-label">
          List activities, one per line.
        </label>
        <textarea
          id="extracurricular"
          rows="4"
          className="form-textarea"
          placeholder="e.g., President of the Civic Education Club – 2020"
          value={extracurricular}
          onChange={handleChange}
        />
      </div>
    </section>
  );
};

export default ExtracurricularSection;