import React from 'react';
import styles from './ExperienceSection.module.css';
import ExperienceItem from '../../items/ExperienceItem/ExperienceItem';

const ExperienceSection = ({ experience, onExperienceChange, onAddExperience }) => {
  const handleExperienceChange = (index, updatedExperience) => {
    const newExperience = experience.map((exp, i) => i === index ? updatedExperience : exp);
    onExperienceChange(newExperience);
  };

  const handleRemoveExperience = (index) => {
    const newExperience = experience.filter((_, i) => i !== index);
    onExperienceChange(newExperience);
  };

  return (
    <section className={styles.container}>
      <h2 className="form-section">Experience</h2>
      <div className={styles.itemsContainer}>
        {experience.map((exp, index) => (
          <ExperienceItem
            key={index}
            data={exp}
            index={index}
            onChange={handleExperienceChange}
            onRemove={handleRemoveExperience}
          />
        ))}
      </div>
      <button
        type="button"
        className="btn btn-add"
        onClick={onAddExperience}
      >
        Add Experience
      </button>
    </section>
  );
};

export default ExperienceSection;