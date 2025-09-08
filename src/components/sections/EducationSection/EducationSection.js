import React from 'react';
import styles from './EducationSection.module.css';
import EducationItem from '../../items/EducationItem/EducationItem';

const EducationSection = ({ education, onEducationChange, onAddEducation }) => {
  const handleEducationChange = (index, updatedEducation) => {
    const newEducation = education.map((edu, i) => i === index ? updatedEducation : edu);
    onEducationChange(newEducation);
  };

  const handleRemoveEducation = (index) => {
    const newEducation = education.filter((_, i) => i !== index);
    onEducationChange(newEducation);
  };

  return (
    <section className={styles.container}>
      <h2 className="form-section">Education</h2>
      <div className={styles.itemsContainer}>
        {education.map((edu, index) => (
          <EducationItem
            key={index}
            data={edu}
            index={index}
            onChange={handleEducationChange}
            onRemove={handleRemoveEducation}
          />
        ))}
      </div>
      <button
        type="button"
        className="btn btn-add"
        onClick={onAddEducation}
      >
        Add Education
      </button>
    </section>
  );
};

export default EducationSection;