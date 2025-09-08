import React from 'react';
import styles from './EducationItem.module.css';

const EducationItem = ({ data, index, onChange, onRemove }) => {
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
        <div className={styles.degreeField}>
          <label className="form-label">Degree / Field of Study</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g., Bachelor of Science in Computer Science"
            value={data.degree}
            onChange={(e) => handleInputChange('degree', e.target.value)}
          />
        </div>
        <div className={styles.institutionField}>
          <label className="form-label">Institution & Dates</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g., University of Technology, New York | 2019 – 2023"
            value={data.institution}
            onChange={(e) => handleInputChange('institution', e.target.value)}
          />
        </div>
        <div className={styles.modulesField}>
          <label className="form-label">Relevant Modules (comma separated)</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g., Data Structures, Algorithms, Software Engineering, Database Systems"
            value={data.modules}
            onChange={(e) => handleInputChange('modules', e.target.value)}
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

export default EducationItem;