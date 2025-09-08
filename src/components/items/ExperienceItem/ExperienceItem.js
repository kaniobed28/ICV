import React from 'react';
import styles from './ExperienceItem.module.css';

const ExperienceItem = ({ data, index, onChange, onRemove }) => {
  const handleInputChange = (field, value) => {
    const updatedData = { ...data, [field]: value };
    onChange(index, updatedData);
  };

  const handleRemove = () => {
    onRemove(index);
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={`grid md:grid-cols-2 gap-4 ${styles.headerGrid}`}>
          <div>
            <label className="form-label">Title / Company</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., Software Engineer – Tech Company"
              value={data.titleCompany}
              onChange={(e) => handleInputChange('titleCompany', e.target.value)}
            />
          </div>
          <div>
            <label className="form-label">Location & Dates</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g., New York, USA | Jan 2023 – Present"
              value={data.locationDates}
              onChange={(e) => handleInputChange('locationDates', e.target.value)}
            />
          </div>
        </div>
        <div className={styles.descriptionField}>
          <label className="form-label">Description / Responsibilities (one per line)</label>
          <textarea
            rows="3"
            className="form-textarea"
            placeholder="- Developed and maintained web applications using React and Node.js&#10;- Collaborated with cross-functional teams to deliver high-quality software&#10;- Implemented automated testing strategies to improve code quality"
            value={data.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
          />
        </div>
      </div>
      <button
        type="button"
        className={`btn btn-remove ${styles.removeBtn}`}
        onClick={handleRemove}
      >
        Remove
      </button>
    </div>
  );
};

export default ExperienceItem;