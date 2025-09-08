import React from 'react';
import styles from './SummarySection.module.css';

const SummarySection = ({ summary, onChange }) => {
  const handleChange = (e) => {
    onChange(e.target.value);
  };

  return (
    <section className={styles.container}>
      <h2 className="form-section">Summary</h2>
      <div>
        <label htmlFor="summary" className="form-label">Professional Summary</label>
        <textarea
          id="summary"
          rows="4"
          className="form-textarea"
          placeholder="Write a brief summary about your professional background..."
          value={summary}
          onChange={handleChange}
        />
      </div>
    </section>
  );
};

export default SummarySection;